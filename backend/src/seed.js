import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Consignment from './models/Consignment.js';
import PricingConfig from './models/PricingConfig.js';

const DEFAULT_PRICING = {
  key: 'default',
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

const SAMPLE_CONSIGNMENTS = [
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
      length: '42 cm',
      serviceType: 'Priority Overnight',
    },
    billing: {
      currency: {
        code: 'USD',
        symbol: '$',
        label: 'US Dollar (USD)',
        rate: 1,
      },
      baseFee: 25,
      weightFee: 9.8,
      lengthFee: 10.5,
      subtotal: 45.3,
      taxRatePercent: 7.5,
      tax: 3.4,
      total: 48.7,
    },
    status: 'In Transit',
    estimatedDelivery: 'Mon, Dec 14, 2026 by 12:00 PM',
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
      length: '65 cm',
      serviceType: 'Standard Express',
    },
    billing: {
      currency: {
        code: 'EUR',
        symbol: '€',
        label: 'Euro (EUR)',
        rate: 0.92,
      },
      baseFee: 13.8,
      weightFee: 27.05,
      lengthFee: 14.95,
      subtotal: 55.8,
      taxRatePercent: 7.5,
      tax: 4.19,
      total: 59.99,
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
  {
    trackingId: 'FDX-672184',
    sender: {
      name: 'Zainab Bello',
      city: 'Abuja, NG',
      phone: '+234 805 555 8899',
    },
    receiver: {
      name: 'Tunde Bakare',
      city: 'Ibadan, NG',
      phone: '+234 802 999 1122',
    },
    packageDetails: {
      description: 'Architectural Sample & Equipment',
      weight: '6.0 kg',
      length: '115 cm',
      serviceType: 'Same-Day Freight',
    },
    billing: {
      currency: {
        code: 'GBP',
        symbol: '£',
        label: 'British Pound (GBP)',
        rate: 0.79,
      },
      baseFee: 31.6,
      weightFee: 16.59,
      lengthFee: 32.23,
      subtotal: 80.42,
      taxRatePercent: 7.5,
      tax: 6.03,
      total: 86.45,
    },
    status: 'Out for Delivery',
    estimatedDelivery: 'Sun, Dec 13, 2026 by 06:00 PM',
    history: [
      {
        status: 'Shipment Information Sent',
        location: 'Wuse Hub, Abuja',
        timestamp: 'Dec 13, 2026 • 07:30 AM',
        note: 'Same-day waybill created (oversize length applied).',
      },
      {
        status: 'Picked Up',
        location: 'Wuse II, Abuja',
        timestamp: 'Dec 13, 2026 • 08:40 AM',
        note: 'Collected by express dispatch unit.',
      },
      {
        status: 'In Transit',
        location: 'Lokoja Transit Point',
        timestamp: 'Dec 13, 2026 • 12:15 PM',
        note: 'Cleared corridor checkpoint.',
      },
      {
        status: 'Out for Delivery',
        location: 'Bodija Hub, Ibadan',
        timestamp: 'Dec 13, 2026 • 04:20 PM',
        note: 'Out with final-mile courier.',
      },
    ],
  },
];

async function runSeed() {
  const shouldReset = process.argv.includes('--reset');

  try {
    await connectDB();

    if (shouldReset) {
      await Consignment.deleteMany({});
      console.log('Cleared existing consignments.');
    }

    await PricingConfig.findOneAndUpdate(
      { key: DEFAULT_PRICING.key },
      { $set: DEFAULT_PRICING },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
    console.log('Upserted default pricing rules (key: "default").');

    for (const item of SAMPLE_CONSIGNMENTS) {
      await Consignment.findOneAndUpdate(
        { trackingId: item.trackingId },
        { $set: item },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }
    console.log(
      `Seeded ${SAMPLE_CONSIGNMENTS.length} sample consignments (${SAMPLE_CONSIGNMENTS.map(
        (c) => c.trackingId
      ).join(', ')}).`
    );
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runSeed();