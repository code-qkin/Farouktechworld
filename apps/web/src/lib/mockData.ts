export const MOCK_PUBLIC_SERVICES = [
  { id: 1, name: 'OLED / LCD Screen Replacement', category: 'Display', basePrice: 35000, duration: '45 mins', warranty: '30 Days', description: 'Factory-grade OLED & LCD assemblies with True Tone and touch calibration.' },
  { id: 2, name: 'High-Capacity Battery Swap', category: 'Power', basePrice: 15000, duration: '30 mins', warranty: '60 Days', description: 'Zero-cycle original batteries tested for optimal health and thermal safety.' },
  { id: 3, name: 'Charging Port Repair', category: 'Hardware', basePrice: 18000, duration: '45 mins', warranty: '30 Days', description: 'Fixes loose USB-C/Lightning ports, slow charging, and faulty charging flex cables.' },
  { id: 4, name: 'Face ID & Flex Bonding Repair', category: 'Display', basePrice: 40000, duration: '24 hrs', warranty: '14 Days', description: 'Precision display flex bonding, line removal, and Face ID restoration.' },
  { id: 5, name: 'Software Unlocking & Flashing', category: 'Software', basePrice: 12000, duration: '1 hr', warranty: '7 Days', description: 'Bootloop recovery, iOS/Android firmware restore, and carrier/MDM solutions.' },
  { id: 6, name: 'Back Glass Laser Replacement', category: 'Body', basePrice: 22000, duration: '1 hr', warranty: '30 Days', description: 'Precision laser removal with OEM-fit rear glass and waterproof seal.' },
]

export const MOCK_PUBLIC_PARTS = [
  { id: 1, name: 'iPhone 14 Pro OLED Display', category: 'Screens', price: 75000, inStock: true },
  { id: 2, name: 'iPhone 13 Original Battery', category: 'Batteries', price: 22000, inStock: true },
  { id: 3, name: 'Samsung S23 Charging Flex', category: 'Charging Ports', price: 15000, inStock: true },
  { id: 4, name: '20W USB-C Fast Charger', category: 'Accessories', price: 9500, inStock: true },
]

export const MOCK_TRACKING_TICKETS: Record<string, {
  ticketId: string
  device: string
  customer: string
  status: string
  paymentStatus: string
  totalCost: number
  amountPaid: number
  balance: number
  updatedAt: string
  steps: { label: string; status: string }[]
}> = {
  'FTW-202612-A1B2': {
    ticketId: 'FTW-202612-A1B2',
    device: 'iPhone 14 Pro',
    customer: 'Aminu B.',
    status: 'In Progress',
    paymentStatus: 'Part Payment',
    totalCost: 45000,
    amountPaid: 20000,
    balance: 25000,
    updatedAt: 'Today, 2:15 PM',
    steps: [
      { label: 'Screen Replacement', status: 'In Progress' },
      { label: 'Battery Replacement', status: 'Pending' },
    ],
  },
  'FTW-202612-C3D4': {
    ticketId: 'FTW-202612-C3D4',
    device: 'Samsung Galaxy S23',
    customer: 'Chioma O.',
    status: 'Ready for Pickup',
    paymentStatus: 'Paid',
    totalCost: 18000,
    amountPaid: 18000,
    balance: 0,
    updatedAt: 'Yesterday, 5:40 PM',
    steps: [{ label: 'Charging Port Repair', status: 'Completed' }],
  },
}
