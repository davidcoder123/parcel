import mongoose from "mongoose";

export const CONSIGNMENT_STATUSES = [
  "Shipment Information Sent",
  "Picked Up",
  "In Transit",
  "On Hold",
  "Out for Delivery",
  "Delivered",
];

const historyEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: CONSIGNMENT_STATUSES,
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: String,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const appliedExtraFeeSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const billingSchema = new mongoose.Schema(
  {
    currency: {
      code: {
        type: String,
        enum: ["USD", "EUR", "GBP"],
        default: "USD",
      },
      symbol: {
        type: String,
        enum: ["$", "€", "£"],
        default: "$",
      },
      label: {
        type: String,
        default: "US Dollar (USD)",
      },
      rate: {
        type: Number,
        min: 0,
        default: 1,
      },
    },
    baseFee: { type: Number, min: 0, default: 0 },
    weightFee: { type: Number, min: 0, default: 0 },
    lengthFee: { type: Number, min: 0, default: 0 },
    appliedExtraFees: {
      type: [appliedExtraFeeSchema],
      default: [],
    },
    extraFeesTotal: {
      type: Number,
      min: 0,
      default: 0,
    },
    subtotal: { type: Number, min: 0, default: 0 },
    taxRatePercent: { type: Number, min: 0, default: 7.5 },
    tax: { type: Number, min: 0, default: 0 },
    total: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);

const consignmentSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    sender: {
      name: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
    },
    receiver: {
      name: { type: String, trim: true, default: "" },
      email: {
        type: String,
        lowercase: true,
        trim: true,
        default: "",
        match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid recipient email"],
      },
      city: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
    },
    packageDetails: {
      description: { type: String, trim: true, default: "" },
      weight: { type: String, trim: true, default: "" },
      length: { type: String, trim: true, default: "" },
      serviceType: {
        type: String,
        enum: ["Priority Overnight", "Standard Express", "Same-Day Freight"],
        default: "Priority Overnight",
      },
    },
    billing: {
      type: billingSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: CONSIGNMENT_STATUSES,
      default: "Shipment Information Sent",
    },
    estimatedDelivery: {
      type: String,
      trim: true,
      default: "",
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Consignment", consignmentSchema);
