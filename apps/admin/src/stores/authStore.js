import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebaseConfig'
import http, { getErrorMessage } from '../api/http'

// Only allow mock auth during local development; fail closed in production
const useMockAuth = () =>
  Boolean(import.meta.env.DEV) && import.meta.env.VITE_USE_MOCK_API === 'true'

const ALL_MODULES = [
  'dashboard', 'pos', 'orders', 'devices', 'store', 'customers', 'performance',
  'payroll', 'debt_analysis', 'roles', 'users', 'messages', 'stock_purchases',
  'service_prices', 'expenses', 'warranties', 'settings', 'payments',
  'activity_log', 'part_usage', 'service_warranty', 'spoilt_parts', 'pending_approvals',
]

function buildFullPermissions() {
  return Object.fromEntries(ALL_MODULES.map((m) => [m, { view: true, write: true, sidebar: true }]))
}

export function getHomeRoute(userObj) {
  const role = userObj?.role
  if (userObj?.default_route) return userObj.default_route
  if (role === 'secretary') return '/secretary/dashboard'
  if (['technician', 'senior', 'junior'].includes(role) && userObj?.is_technician) return '/technician/dashboard'
  if (['admin', 'ceo'].includes(role)) return '/admin/dashboard'
  return '/admin/workspace'
}

export function getAccountStatusError(profile) {
  if (!profile) return 'Account not found.'
  // CEO account can never be suspended or locked out
  if (profile.role === 'ceo') return null
  if (profile.status === 'suspended') {
    return 'You have been suspended. Please contact an administrator.'
  }
  if (profile.status !== 'active') {
    return 'Your account is pending admin approval.'
  }
  return null
}

async function hydrateFirestoreUser(fbUser, { isGoogle = false } = {}) {
  if (!fbUser) return null
  const userRef = doc(db, 'Users', fbUser.uid)
  const snap = await getDoc(userRef)

  let profile
  if (snap.exists()) {
    profile = { id: fbUser.uid, uid: fbUser.uid, ...snap.data() }
    // Sync email verification when user verified via link or signed in with Google
    if ((fbUser.emailVerified || isGoogle) && profile.email_verified === false) {
      profile.email_verified = true
      setDoc(userRef, { email_verified: true }, { merge: true }).catch(() => {})
    }
  } else {
    // New sign-up starts strictly as pending until CEO/Admin approves & assigns a role
    profile = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Staff Member',
      email: fbUser.email || '',
      role: 'pending',
      status: 'pending',
      is_technician: false,
      email_verified: Boolean(fbUser.emailVerified || isGoogle),
      created_at: new Date().toISOString(),
    }
    await setDoc(userRef, profile)
  }

  // Normalize legacy v1 role names (e.g. 'Admin' -> 'admin', 'Worker' -> 'technician')
  const normalizedRole = String(profile.role || 'pending').toLowerCase()
  profile.role = normalizedRole === 'worker' ? 'technician' : normalizedRole

  // Load role metadata & permissions from Firestore Roles collection (matches v2 formatUserResponse)
  try {
    const roleSnap = await getDoc(doc(db, 'Roles', profile.role))
    if (roleSnap.exists()) {
      const rData = roleSnap.data()
      profile.role_name = rData.name || profile.role
      profile.has_sidebar = rData.has_sidebar !== undefined ? Boolean(rData.has_sidebar) : true
      if (rData.default_route) profile.default_route = rData.default_route
      if (!['ceo', 'admin'].includes(profile.role) && rData.permissions) {
        profile.permissions = rData.permissions
      }
    }
  } catch {
    // Fall back gracefully if Roles doc doesn't exist
  }

  if (['ceo', 'admin'].includes(profile.role)) {
    profile.permissions = buildFullPermissions()
    profile.has_sidebar = true
  } else if (!profile.permissions) {
    profile.permissions = { dashboard: { view: true, write: true, sidebar: true } }
  }

  return profile
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const role = ref(null)
  const viewRole = ref(null)
  const loading = ref(false)
  const error = ref(null)
  let authInitialized = false
  let unsubscribeUserWatcher = null

  function stopUserWatcher() {
    if (unsubscribeUserWatcher) {
      unsubscribeUserWatcher()
      unsubscribeUserWatcher = null
    }
  }

  function startUserWatcher(uid) {
    stopUserWatcher()
    if (useMockAuth() || !uid) return
    unsubscribeUserWatcher = onSnapshot(
      doc(db, 'Users', uid),
      async (snap) => {
        if (!snap.exists()) return
        const latest = { id: snap.id, uid: snap.id, ...snap.data() }
        const statusErr = getAccountStatusError(latest)
        if (statusErr) {
          stopUserWatcher()
          error.value = statusErr
          await signOut(auth).catch(() => {})
          applyUser(null)
          if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin/login')) {
            window.location.href = '/admin/login'
          }
        }
      },
      () => {
        // Ignore transient permission/network errors on watcher
      }
    )
  }

  function applyUser(data) {
    user.value = data
    role.value = data?.role || null
    viewRole.value = data?.role || null
    if (data) {
      sessionStorage.setItem('ftw_session_v', '2')
      sessionStorage.setItem('ftw_user', JSON.stringify(data))
      startUserWatcher(data.uid || data.id)
    } else {
      stopUserWatcher()
      sessionStorage.removeItem('ftw_user')
    }
  }

  async function init(force = false) {
    if (!force && user.value && user.value.permissions) return

    const cached = sessionStorage.getItem('ftw_session_v') === '2' ? sessionStorage.getItem('ftw_user') : null
    if (!force && cached) {
      try {
        const parsed = JSON.parse(cached)
        if (parsed && parsed.permissions) {
          user.value = parsed
          role.value = parsed.role
          viewRole.value = parsed.role
        }
      } catch {
        sessionStorage.removeItem('ftw_user')
      }
    }

    if (useMockAuth()) {
      loading.value = true
      try {
        const { data } = await http.get('/auth/me')
        applyUser(data)
      } catch {
        applyUser(null)
      } finally {
        loading.value = false
      }
      return
    }

    if (authInitialized && !force) return
    loading.value = true
    try {
      const fbUser = await new Promise((resolve) => {
        const unsub = onAuthStateChanged(auth, (u) => {
          unsub()
          resolve(u)
        })
      })
      authInitialized = true
      if (!fbUser) {
        applyUser(null)
        return
      }
      const profile = await hydrateFirestoreUser(fbUser)
      if (getAccountStatusError(profile)) {
        applyUser(null)
        return
      }
      applyUser(profile)
    } catch {
      applyUser(null)
    } finally {
      loading.value = false
    }
  }

  async function login(email, password) {
    loading.value = true
    error.value = null
    try {
      if (useMockAuth()) {
        const { data } = await http.post('/auth/login', { email, password })
        const statusErr = getAccountStatusError(data.user)
        if (statusErr) {
          error.value = statusErr
          return
        }
        applyUser(data.user)
        return
      }

      const cred = await signInWithEmailAndPassword(auth, email, password)
      const profile = await hydrateFirestoreUser(cred.user)

      // GATE 1: Email verification (existing active v1 staff have email_verified: true)
      const isVerified = Boolean(cred.user.emailVerified || profile.email_verified)
      if (!isVerified && profile.role !== 'ceo') {
        await signOut(auth)
        error.value = 'Please verify your email address first. Check your inbox for the verification link.'
        return
      }

      // GATE 2: Active status check (CEO cannot be suspended; Admin & all others can)
      const statusErr = getAccountStatusError(profile)
      if (statusErr) {
        await signOut(auth)
        error.value = statusErr
        return
      }
      applyUser(profile)
    } catch (err) {
      error.value = getErrorMessage(err, 'Invalid email or password.')
    } finally {
      loading.value = false
    }
  }

  async function register({ name, email, password, phone = '' }) {
    loading.value = true
    error.value = null
    try {
      if (useMockAuth()) {
        const { data } = await http.post('/auth/register', { name, email, password, phone })
        return data
      }

      const cred = await createUserWithEmailAndPassword(auth, email, password)
      if (name) await updateProfile(cred.user, { displayName: name })
      try {
        await sendEmailVerification(cred.user)
      } catch {
        // Emulator or offline may skip email sending
      }
      // Always start strictly pending until CEO/Admin accepts & assigns a role
      const profile = {
        id: cred.user.uid,
        uid: cred.user.uid,
        name: name || email.split('@')[0],
        email,
        phone,
        role: 'pending',
        status: 'pending',
        is_technician: false,
        email_verified: false,
        created_at: new Date().toISOString(),
      }
      await setDoc(doc(db, 'Users', cred.user.uid), profile)
      await signOut(auth)
      return { message: 'Account created! Please check your email for the verification link.' }
    } catch (err) {
      error.value = getErrorMessage(err, 'Registration failed.')
      throw err
    } finally {
      loading.value = false
    }
  }

  async function resendVerificationEmail(email, password = '') {
    if (useMockAuth()) {
      return { message: 'A new verification link has been sent to your email.' }
    }
    if (auth.currentUser && auth.currentUser.email?.toLowerCase() === String(email || '').trim().toLowerCase()) {
      await sendEmailVerification(auth.currentUser)
      return { message: 'A new verification link has been sent to your email.' }
    }
    if (!password) {
      const err = new Error('Password required to resend verification email.')
      err.code = 'auth/password-required-for-resend'
      throw err
    }
    const cred = await signInWithEmailAndPassword(auth, email, password)
    if (cred.user.emailVerified) {
      await signOut(auth)
      return { message: 'Your email is already verified. You can sign in now.' }
    }
    await sendEmailVerification(cred.user)
    await signOut(auth)
    return { message: 'A new verification link has been sent to your email.' }
  }

  async function loginWithGoogle(payload) {
    loading.value = true
    error.value = null
    try {
      if (useMockAuth()) {
        const { data } = await http.post('/auth/google', typeof payload === 'string' ? { credential: payload } : payload || {})
        if (data.user && !getAccountStatusError(data.user)) applyUser(data.user)
        return data
      }

      const cred = await signInWithPopup(auth, googleProvider)
      const profile = await hydrateFirestoreUser(cred.user, { isGoogle: true })
      const statusErr = getAccountStatusError(profile)
      if (!statusErr) {
        applyUser(profile)
        return { user: profile }
      }
      await signOut(auth)
      return { user: profile, message: statusErr, blocked: profile.status === 'suspended' }
    } catch (err) {
      error.value = getErrorMessage(err, 'Google authentication failed.')
      throw err
    } finally {
      loading.value = false
    }
  }

  async function resetPassword(email) {
    if (useMockAuth()) {
      return { message: 'Password reset link sent to your email.' }
    }
    await sendPasswordResetEmail(auth, email)
    return { message: 'Password reset link sent to your email.' }
  }

  async function logout() {
    try {
      if (useMockAuth()) {
        await http.post('/auth/logout')
      } else {
        await signOut(auth)
      }
    } finally {
      applyUser(null)
    }
  }

  function setViewRole(newRole) {
    viewRole.value = newRole
  }

  function can(module, action = 'view') {
    if (!user.value) return false
    const r = user.value.role
    if (['ceo', 'admin'].includes(r)) return true

    const perms = user.value.permissions
    if (!perms || typeof perms !== 'object') return false

    const normalized = String(module || '').toLowerCase().replace(/-/g, '_')
    const modPerm = perms[normalized] || perms[module]
    if (!modPerm) return false

    if (action === 'sidebar') return Boolean(modPerm.sidebar)
    if (action === 'write') return Boolean(modPerm.write)
    return Boolean(modPerm.view)
  }

  return {
    user,
    role,
    viewRole,
    loading,
    error,
    init,
    login,
    register,
    resendVerificationEmail,
    loginWithGoogle,
    resetPassword,
    logout,
    setViewRole,
    can,
  }
})
