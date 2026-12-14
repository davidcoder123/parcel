export const initialShipments = [
  {
    trackingId: "FDX-849201",
    sender: {
      name: "James Carter",
      city: "Los Angeles, CA, US",
      phone: "+1 213 555 0147",
    },
    receiver: {
      name: "Emma Thompson",
      city: "New York, NY, US",
      phone: "+1 212 555 0192",
    },
    packageDetails: {
      description: "Commercial Documents & Laptop",
      weight: "2.8 kg",
      serviceType: "Priority Overnight",
    },
    status: "In Transit",
    estimatedDelivery: "Mon, Dec 15, 2026 by 12:00 PM",
    history: [
      {
        status: "Shipment Information Sent",
        location: "LAX Sort Facility, Los Angeles, CA",
        timestamp: "Dec 12, 2026 • 08:45 AM",
        note: "Waybill generated and label created.",
      },
      {
        status: "Picked Up",
        location: "Downtown Los Angeles, CA",
        timestamp: "Dec 12, 2026 • 01:30 PM",
        note: "Package collected by courier.",
      },
      {
        status: "In Transit",
        location: "JFK Central Hub, New York, NY",
        timestamp: "Dec 13, 2026 • 10:15 AM",
        note: "Arrived at destination regional hub.",
      },
    ],
  },
  {
    trackingId: "FDX-310945",
    sender: {
      name: "Oliver Bennett",
      city: "Manchester, UK",
      phone: "+44 161 555 0183",
    },
    receiver: {
      name: "Sophie Hughes",
      city: "London, UK",
      phone: "+44 20 7946 0958",
    },
    packageDetails: {
      description: "Packaged Garments",
      weight: "8.4 kg",
      serviceType: "Standard Express",
    },
    status: "Delivered",
    estimatedDelivery: "Thu, Dec 11, 2026 at 02:10 PM",
    history: [
      {
        status: "Shipment Information Sent",
        location: "Manchester Depot, UK",
        timestamp: "Dec 10, 2026 • 09:00 AM",
        note: "Consignment registered.",
      },
      {
        status: "In Transit",
        location: "London Heathrow Hub, UK",
        timestamp: "Dec 10, 2026 • 04:20 PM",
        note: "Departed origin facility.",
      },
      {
        status: "Out for Delivery",
        location: "Camden, London, UK",
        timestamp: "Dec 11, 2026 • 09:10 AM",
        note: "On vehicle for delivery.",
      },
      {
        status: "Delivered",
        location: "Camden, London, UK",
        timestamp: "Dec 11, 2026 • 02:10 PM",
        note: "Delivered and signed by S. Hughes.",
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
    "Priority Overnight": 25,
    "Standard Express": 15,
    "Same-Day Freight": 40,
  },
  currencyRates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  },
};
