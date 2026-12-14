export const initialShipments = [
  {
    trackingId: 'FDX-849201',
    sender: {
      name: 'Chinedu Okafor',
      city: 'Lagos, NG',
      phone: '+234 801 234 5678',
    },
    receiver: {
      name: 'Amina Yusuf',
      city: 'Abuja, NG',
      phone: '+234 809 876 5432',
    },
    packageDetails: {
      description: 'Commercial Documents & Laptop',
      weight: '2.8 kg',
      serviceType: 'Priority Overnight',
    },
    status: 'In Transit',
    estimatedDelivery: 'Mon, Dec 15, 2026 by 12:00 PM',
    history: [
      {
        status: 'Shipment Information Sent',
        location: 'Ikeja Sort Facility, Lagos',
        timestamp: 'Dec 12, 2026 • 08:45 AM',
        note: 'Waybill generated and label created.',
      },
      {
        status: 'Picked Up',
        location: 'Ikeja, Lagos',
        timestamp: 'Dec 12, 2026 • 01:30 PM',
        note: 'Package collected by courier.',
      },
      {
        status: 'In Transit',
        location: 'Abuja Central Hub, FCT',
        timestamp: 'Dec 13, 2026 • 10:15 AM',
        note: 'Arrived at destination regional hub.',
      },
    ],
  },
  {
    trackingId: 'FDX-310945',
    sender: {
      name: 'Emeka Nwosu',
      city: 'Aba, NG',
      phone: '+234 703 111 2233',
    },
    receiver: {
      name: 'Grace Adeyemi',
      city: 'Port Harcourt, NG',
      phone: '+234 812 444 5566',
    },
    packageDetails: {
      description: 'Packaged Garments',
      weight: '8.4 kg',
      serviceType: 'Standard Express',
    },
    status: 'Delivered',
    estimatedDelivery: 'Thu, Dec 11, 2026 at 02:10 PM',
    history: [
      {
        status: 'Shipment Information Sent',
        location: 'Aba Station, Abia',
        timestamp: 'Dec 10, 2026 • 09:00 AM',
        note: 'Consignment registered.',
      },
      {
        status: 'In Transit',
        location: 'Port Harcourt Hub, Rivers',
        timestamp: 'Dec 10, 2026 • 04:20 PM',
        note: 'Departed origin facility.',
      },
      {
        status: 'Out for Delivery',
        location: 'GRA Phase 2, Port Harcourt',
        timestamp: 'Dec 11, 2026 • 09:10 AM',
        note: 'On vehicle for delivery.',
      },
      {
        status: 'Delivered',
        location: 'GRA Phase 2, Port Harcourt',
        timestamp: 'Dec 11, 2026 • 02:10 PM',
        note: 'Delivered and signed by G. Adeyemi.',
      },
    ],
  },
];

export function generateTrackingId() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `FDX-${randomDigits}`;
}

export const defaultPricingConfig = {
  perKgRateUsd: 3.5,
  perCmRateUsd: 0.25,
  oversizeThresholdCm: 100,
  oversizeFeeUsd: 12,
  taxRatePercent: 7.5,
  serviceBaseUsd: {
    'Priority Overnight': 25,
    'Standard Express': 15,
    'Same-Day Freight': 40,
  },
  currencyRates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  },
};