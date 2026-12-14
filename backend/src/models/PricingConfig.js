import crypto from "crypto";
import mongoose from "mongoose";

const extraFeeSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
      default: () =>
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `fee-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    amountUsd: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
);

const pricingConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      index: true,
    },
    perKgRateUsd: {
      type: Number,
      required: true,
      min: 0,
      default: 3.5,
    },
    perCmRateUsd: {
      type: Number,
      required: true,
      min: 0,
      default: 0.25,
    },
    oversizeThresholdCm: {
      type: Number,
      required: true,
      min: 1,
      default: 100,
    },
    oversizeFeeUsd: {
      type: Number,
      required: true,
      min: 0,
      default: 12,
    },
    taxRatePercent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 7.5,
    },
    serviceBaseUsd: {
      "Priority Overnight": {
        type: Number,
        required: true,
        min: 0,
        default: 25,
      },
      "Standard Express": { type: Number, required: true, min: 0, default: 15 },
      "Same-Day Freight": { type: Number, required: true, min: 0, default: 40 },
    },
    currencyRates: {
      USD: { type: Number, required: true, min: 0.0001, default: 1 },
      EUR: { type: Number, required: true, min: 0.0001, default: 0.92 },
      GBP: { type: Number, required: true, min: 0.0001, default: 0.79 },
    },
    extraFees: {
      type: [extraFeeSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("PricingConfig", pricingConfigSchema);
