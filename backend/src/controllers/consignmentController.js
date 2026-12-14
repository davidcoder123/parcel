import Consignment, { CONSIGNMENT_STATUSES } from "../models/Consignment.js";
import { getOrCreatePricingConfig } from "./pricingController.js";
import { generateUniqueTrackingId } from "../utils/generateTrackingId.js";

const DEFAULT_CURRENCIES = {
  USD: { code: "USD", symbol: "$", label: "US Dollar (USD)", rate: 1 },
  EUR: { code: "EUR", symbol: "€", label: "Euro (EUR)", rate: 0.92 },
  GBP: { code: "GBP", symbol: "£", label: "British Pound (GBP)", rate: 0.79 },
};

const DEFAULT_SERVICE_BASE_USD = {
  "Priority Overnight": 25,
  "Standard Express": 15,
  "Same-Day Freight": 40,
};

const DEFAULT_TAX_RATE_PERCENT = 7.5;
const DEFAULT_PER_KG_RATE_USD = 3.5;
const DEFAULT_PER_CM_RATE_USD = 0.25;
const DEFAULT_OVERSIZE_THRESHOLD_CM = 100;
const DEFAULT_OVERSIZE_FEE_USD = 12;

function parseNumericValue(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (typeof raw === "string") {
    const match = raw.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  }
  return 0;
}

function normalizeMeasurement(raw, unit) {
  const num = parseNumericValue(raw);
  if (
    typeof raw === "string" &&
    raw.trim().toLowerCase().endsWith(unit.toLowerCase())
  ) {
    return raw.trim();
  }
  return `${num} ${unit}`;
}

function resolveCurrency(currencyCode, config) {
  const code = (currencyCode || "USD").toString().toUpperCase();
  const baseMeta = DEFAULT_CURRENCIES[code] || DEFAULT_CURRENCIES.USD;
  const configuredRate = config?.currencyRates?.[code];

  const rate =
    code === "USD"
      ? 1
      : typeof configuredRate === "number" && configuredRate > 0
        ? configuredRate
        : baseMeta.rate;

  return {
    code: baseMeta.code,
    symbol: baseMeta.symbol,
    label: baseMeta.label,
    rate,
  };
}

function calculateBilling({
  weight,
  length,
  serviceType,
  currencyCode,
  config,
}) {
  const activeConfig = config || {};
  const currency = resolveCurrency(currencyCode, activeConfig);
  const weightKg = Math.max(0, parseNumericValue(weight));
  const lengthCm = Math.max(0, parseNumericValue(length));

  const serviceBaseUsd =
    activeConfig.serviceBaseUsd?.[serviceType] ??
    DEFAULT_SERVICE_BASE_USD[serviceType] ??
    15;

  const perKgRateUsd = activeConfig.perKgRateUsd ?? DEFAULT_PER_KG_RATE_USD;
  const perCmRateUsd = activeConfig.perCmRateUsd ?? DEFAULT_PER_CM_RATE_USD;
  const oversizeThresholdCm =
    activeConfig.oversizeThresholdCm ?? DEFAULT_OVERSIZE_THRESHOLD_CM;
  const oversizeFeeUsd =
    activeConfig.oversizeFeeUsd ?? DEFAULT_OVERSIZE_FEE_USD;
  const taxRatePercent =
    activeConfig.taxRatePercent ?? DEFAULT_TAX_RATE_PERCENT;

  const weightFeeUsd = weightKg * perKgRateUsd;
  const lengthFeeUsd =
    lengthCm * perCmRateUsd +
    (lengthCm > oversizeThresholdCm ? oversizeFeeUsd : 0);

  const subtotalUsd = serviceBaseUsd + weightFeeUsd + lengthFeeUsd;
  const taxUsd = subtotalUsd * (taxRatePercent / 100);
  const totalUsd = subtotalUsd + taxUsd;

  const roundMoney = (val) => Number((val * currency.rate).toFixed(2));

  return {
    currency,
    baseFee: roundMoney(serviceBaseUsd),
    weightFee: roundMoney(weightFeeUsd),
    lengthFee: roundMoney(lengthFeeUsd),
    subtotal: roundMoney(subtotalUsd),
    taxRatePercent: Number(Number(taxRatePercent).toFixed(1)),
    tax: roundMoney(taxUsd),
    total: roundMoney(totalUsd),
  };
}

function formatCheckpointTimestamp() {
  return new Date().toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function defaultEstimatedDelivery(serviceType) {
  const daysToAdd =
    serviceType === "Same-Day Freight"
      ? 0
      : serviceType === "Priority Overnight"
        ? 1
        : 3;

  const target = new Date();
  target.setDate(target.getDate() + daysToAdd);
  return target.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export async function createConsignment(req, res, next) {
  try {
    const {
      sender,
      receiver,
      packageDetails,
      currency,
      estimatedDelivery,
      initialLocation,
    } = req.body;

    if (
      !sender?.name ||
      !sender?.city ||
      !sender?.phone ||
      !receiver?.name ||
      !receiver?.email ||
      !receiver?.city ||
      !receiver?.phone ||
      !packageDetails?.description ||
      !packageDetails?.weight ||
      !packageDetails?.length
    ) {
      return res.status(400).json({
        message:
          "Sender, receiver, and package details (description, weight, length) are required.",
      });
    }

    const weightNum = parseNumericValue(packageDetails.weight);
    const lengthNum = parseNumericValue(packageDetails.length);

    if (weightNum <= 0 || lengthNum <= 0) {
      return res.status(400).json({
        message: "Package weight and length must be greater than zero.",
      });
    }

    const pricingConfig = await getOrCreatePricingConfig();
    const trackingId = await generateUniqueTrackingId();
    const serviceType = packageDetails.serviceType || "Priority Overnight";
    const selectedCurrencyCode = (
      currency?.code ||
      currency ||
      req.body.billing?.currency?.code ||
      "USD"
    )
      .toString()
      .toUpperCase();

    const billing = calculateBilling({
      weight: weightNum,
      length: lengthNum,
      serviceType,
      currencyCode: selectedCurrencyCode,
      config: pricingConfig,
    });

    const originHub = (initialLocation || sender.city).trim();
    const timestamp = formatCheckpointTimestamp();

    const consignment = await Consignment.create({
      trackingId,
      sender,
      receiver,
      packageDetails: {
        description: packageDetails.description,
        weight: normalizeMeasurement(packageDetails.weight, "kg"),
        length: normalizeMeasurement(packageDetails.length, "cm"),
        serviceType,
      },
      billing,
      status: "Shipment Information Sent",
      estimatedDelivery:
        estimatedDelivery?.trim() || defaultEstimatedDelivery(serviceType),
      history: [
        {
          status: "Shipment Information Sent",
          location: originHub,
          timestamp,
          note: `Consignment registered (${billing.currency.symbol}${billing.total.toFixed(
            2,
          )} ${billing.currency.code}) and tracking ID generated.`,
        },
      ],
    });

    return res.status(201).json(consignment);
  } catch (err) {
    return next(err);
  }
}

export async function listConsignments(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { trackingId: regex },
        { "sender.city": regex },
        { "receiver.city": regex },
      ];
    }

    const consignments = await Consignment.find(filter).sort({ createdAt: -1 });
    return res.json(consignments);
  } catch (err) {
    return next(err);
  }
}

export async function trackConsignment(req, res, next) {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    const consignment = await Consignment.findOne({ trackingId });

    if (!consignment) {
      return res.status(404).json({
        message: `No consignment found for tracking ID "${trackingId}".`,
      });
    }

    return res.json(consignment);
  } catch (err) {
    return next(err);
  }
}

export async function getConsignmentHistory(req, res, next) {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    const consignment = await Consignment.findOne(
      { trackingId },
      {
        trackingId: 1,
        status: 1,
        history: 1,
        estimatedDelivery: 1,
        billing: 1,
      },
    );

    if (!consignment) {
      return res.status(404).json({
        message: `No consignment found for tracking ID "${trackingId}".`,
      });
    }

    return res.json({
      trackingId: consignment.trackingId,
      status: consignment.status,
      estimatedDelivery: consignment.estimatedDelivery,
      billing: consignment.billing,
      history: consignment.history,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateConsignmentStatus(req, res, next) {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    const { status, location, note, estimatedDelivery } = req.body;

    if (!status || !CONSIGNMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Invalid or missing status value.",
        allowedStatuses: CONSIGNMENT_STATUSES,
      });
    }

    if (!location || !location.trim()) {
      return res.status(400).json({
        message: "Location is required for a tracking checkpoint.",
      });
    }

    const checkpoint = {
      status,
      location: location.trim(),
      timestamp: formatCheckpointTimestamp(),
      note:
        note?.trim() || `Status updated to ${status} at ${location.trim()}.`,
    };

    const updateDoc = {
      $set: { status },
      $push: { history: checkpoint },
    };

    if (estimatedDelivery?.trim()) {
      updateDoc.$set.estimatedDelivery = estimatedDelivery.trim();
    }

    const updated = await Consignment.findOneAndUpdate(
      { trackingId },
      updateDoc,
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({
        message: `No consignment found for tracking ID "${trackingId}".`,
      });
    }

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}

//////delete function
export async function deleteConsignment(req, res, next) {
  try {
    const trackingId = req.params.trackingId.trim().toUpperCase();
    const deleted = await Consignment.findOneAndDelete({ trackingId });

    if (!deleted) {
      return res.status(404).json({
        message: `No consignment found for tracking ID "${trackingId}".`,
      });
    }

    return res.json({
      message: `Consignment ${trackingId} deleted successfully.`,
      trackingId: deleted.trackingId,
    });
  } catch (err) {
    return next(err);
  }
}
