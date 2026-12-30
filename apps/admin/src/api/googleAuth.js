/**
 * Google Identity Services (GIS) Helper — Standard Google OAuth 2.0 (No Firebase)
 */

let scriptLoaded = false
let loadPromise = null

export function loadGoogleSdk() {
  if (scriptLoaded && window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts)
  }
  if (loadPromise) return loadPromise

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('google-jssdk')
    if (existing && window.google?.accounts) {
      scriptLoaded = true
      resolve(window.google.accounts)
      return
    }

    const script = document.createElement('script')
    script.id = 'google-jssdk'
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      scriptLoaded = true
      resolve(window.google.accounts)
    }
    script.onerror = (err) => reject(new Error('Failed to load Google OAuth SDK.'))
    document.head.appendChild(script)
  })

  return loadPromise
}

/**
 * Triggers Google Sign In / Sign Up popup directly
 */
export async function promptGoogleAuth(clientId) {
  const accounts = await loadGoogleSdk()
  if (!clientId) {
    throw new Error('Google Client ID is missing. Add VITE_GOOGLE_CLIENT_ID to your frontend .env file.')
  }

  return new Promise((resolve, reject) => {
    try {
      const client = accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'email profile openid',
        callback: async (res) => {
          if (res.error) {
            reject(new Error(res.error_description || res.error || 'Google authentication was cancelled.'))
            return
          }
          if (res.access_token) {
            try {
              // Fetch user profile using access_token
              const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${res.access_token}` }
              })
              if (!r.ok) {
                throw new Error('Failed to retrieve user profile from Google.')
              }
              const user = await r.json()
              if (!user.email) {
                throw new Error('No email returned from Google account.')
              }
              resolve({ email: user.email, name: user.name || user.email.split('@')[0] })
            } catch (err) {
              reject(err)
            }
          } else {
            reject(new Error('Google authentication cancelled.'))
          }
        },
        error_callback: (err) => {
          reject(new Error(err?.message || 'Google popup failed to open.'))
        }
      })

      // Open centered Google Sign-In popup directly
      client.requestAccessToken({ prompt: 'select_account' })
    } catch (e) {
      reject(e)
    }
  })
}
