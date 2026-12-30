/**
 * DATA STORE — Mock version (no Firebase)
 *
 * This store holds orders, inventory, and customers.
 * Instead of fetching from Firebase, we use hardcoded fake data.
 *
 * WHY do we use a store instead of putting data in each component?
 * Imagine the Dashboard and Orders page both need the orders list.
 * Without a store, both would fetch data separately — wasteful and they could
 * get out of sync. The store fetches once and everyone shares the same list.
 *
 * When we build the real backend, we'll replace the fake arrays below with
 * real API calls to our Laravel server. Everything else stays the same.
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
// This is realistic sample data so the UI looks and feels real.
// Each object matches the shape of a real Firestore document.

const MOCK_ORDERS = [
  {
    id: 'ord-001',
    ticketId: 'FTW-202506-A1B2',
    status: 'In Progress',
    paymentStatus: 'Part Payment',
    totalCost: 45000,
    amountPaid: 20000,
    balance: 25000,
    createdAt: { toDate: () => new Date('2026-06-25T09:00:00') },
    workerName: 'Farouk Admin',
    customer: { name: 'Aminu Bello', phone: '08031234567', email: 'aminu@gmail.com' },
    items: [
      {
        type: 'repair',
        deviceModel: 'iPhone 14 Pro',
        imei: '352809000123456',
        passcode: '1234',
        condition: 'Cracked screen, powers on',
        collected: false,
        services: [
          { service: 'Screen Replacement', cost: 35000, status: 'In Progress' },
          { service: 'Battery Replacement', cost: 10000, status: 'Pending' },
        ],
      },
    ],
    notes: 'Customer wants device back by Friday',
  },
  {
    id: 'ord-002',
    ticketId: 'FTW-202506-C3D4',
    status: 'Ready for Pickup',
    paymentStatus: 'Paid',
    totalCost: 18000,
    amountPaid: 18000,
    balance: 0,
    createdAt: { toDate: () => new Date('2026-06-24T14:30:00') },
    workerName: 'Farouk Admin',
    customer: { name: 'Chioma Okafor', phone: '07055678901', email: '' },
    items: [
      {
        type: 'repair',
        deviceModel: 'Samsung Galaxy S23',
        imei: '490154203237518',
        passcode: '0000',
        condition: 'Not charging',
        collected: false,
        services: [
          { service: 'Charging Port Repair', cost: 18000, status: 'Done' },
        ],
      },
    ],
    notes: '',
  },
  {
    id: 'ord-003',
    ticketId: 'FTW-202506-E5F6',
    status: 'Completed',
    paymentStatus: 'Paid',
    totalCost: 60000,
    amountPaid: 60000,
    balance: 0,
    createdAt: { toDate: () => new Date('2026-06-23T11:00:00') },
    workerName: 'Farouk Admin',
    customer: { name: 'Ibrahim Musa', phone: '08167890123', email: '' },
    items: [
      {
        type: 'repair',
        deviceModel: 'iPhone 13',
        imei: '356938035643809',
        passcode: '4321',
        condition: 'Water damage',
        collected: false,
        services: [
          { service: 'Water Damage Treatment', cost: 40000, status: 'Done' },
          { service: 'Speaker Repair', cost: 20000, status: 'Done' },
        ],
      },
    ],
    notes: '',
  },
  {
    id: 'ord-004',
    ticketId: 'FTW-202506-G7H8',
    status: 'Collected',
    paymentStatus: 'Paid',
    totalCost: 25000,
    amountPaid: 25000,
    balance: 0,
    createdAt: { toDate: () => new Date('2026-06-20T16:00:00') },
    workerName: 'Farouk Admin',
    customer: { name: 'Ngozi Adeyemi', phone: '09012345678', email: '' },
    items: [
      {
        type: 'repair',
        deviceModel: 'iPhone 12',
        imei: '123456789012345',
        passcode: '9876',
        condition: 'Touch not working',
        collected: true,
        services: [
          { service: 'Screen & Digitizer Replacement', cost: 25000, status: 'Done' },
        ],
      },
    ],
    notes: '',
  },
  {
    id: 'ord-005',
    ticketId: 'FTW-202506-I9J0',
    status: 'Pending',
    paymentStatus: 'Unpaid',
    totalCost: 35000,
    amountPaid: 0,
    balance: 35000,
    createdAt: { toDate: () => new Date('2026-06-25T08:00:00') },
    workerName: 'Farouk Admin',
    customer: { name: 'Yusuf Danladi', phone: '08098765432', email: '' },
    items: [
      {
        type: 'repair',
        deviceModel: 'iPad Air 4',
        imei: '987654321098765',
        passcode: '',
        condition: 'Shattered screen',
        collected: false,
        services: [
          { service: 'iPad Screen Replacement', cost: 35000, status: 'Pending' },
        ],
      },
    ],
    notes: 'Waiting for part to arrive',
  },
]

const MOCK_INVENTORY = [
  {
    id: 'inv-001',
    name: 'iPhone 14 Screen (OLED)',
    model: 'iPhone 14',
    type: 'Part',
    quantity: 3,
    costPrice: 28000,
    sellingPrice: 35000,
    lowStockThreshold: 2,
  },
  {
    id: 'inv-002',
    name: 'iPhone 13 Screen (OLED)',
    model: 'iPhone 13',
    type: 'Part',
    quantity: 5,
    costPrice: 22000,
    sellingPrice: 28000,
    lowStockThreshold: 2,
  },
  {
    id: 'inv-003',
    name: 'Samsung S23 Battery',
    model: 'Samsung Galaxy S23',
    type: 'Part',
    quantity: 0,
    costPrice: 8000,
    sellingPrice: 12000,
    lowStockThreshold: 3,
  },
  {
    id: 'inv-004',
    name: 'iPhone 12 Charging Port',
    model: 'iPhone 12',
    type: 'Part',
    quantity: 8,
    costPrice: 3500,
    sellingPrice: 6000,
    lowStockThreshold: 3,
  },
  {
    id: 'inv-005',
    name: 'Apple Watch Series 8 Screen',
    model: 'Apple Watch S8',
    type: 'Part',
    quantity: 1,
    costPrice: 45000,
    sellingPrice: 60000,
    lowStockThreshold: 2,
  },
  {
    id: 'inv-006',
    name: 'Lightning Cable (1m)',
    model: '',
    type: 'Accessory',
    quantity: 20,
    costPrice: 1500,
    sellingPrice: 3500,
    lowStockThreshold: 5,
  },
  {
    id: 'inv-007',
    name: 'iPhone 14 Pro Battery',
    model: 'iPhone 14 Pro',
    type: 'Part',
    quantity: 2,
    costPrice: 14000,
    sellingPrice: 18000,
    lowStockThreshold: 2,
  },
]

// ─── STORE DEFINITION ─────────────────────────────────────────────────────────

export const useDataStore = defineStore('data', () => {
  // ref([...]) — reactive arrays. When we push/update items,
  // all components using them automatically re-render.
  const orders = ref([...MOCK_ORDERS])
  const inventory = ref([...MOCK_INVENTORY])
  const customers = ref([])
  const loading = ref(false)

  // startListeners / stopListeners — in the real Firebase version these
  // subscribed to live database updates. Here we do nothing because mock
  // data is already loaded. We keep the same function names so AdminLayout.vue
  // doesn't need to change.
  function startListeners() {
    loading.value = false
  }

  function stopListeners() {
    // nothing to unsubscribe
  }

  return { orders, inventory, customers, loading, startListeners, stopListeners }
})
