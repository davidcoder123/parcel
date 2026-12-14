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
        required: true,
        default: "USD",
      },
      symbol: {
        type: String,
        enum: ["$", "€", "£"],
        required: true,
        default: "$",
      },
      label: {
        type: String,
        required: true,
        default: "US Dollar (USD)",
      },
      rate: {
        type: Number,
        required: true,
        min: 0,
        default: 1,
      },
    },
    baseFee: { type: Number, required: true, min: 0 },
    weightFee: { type: Number, required: true, min: 0 },
    lengthFee: { type: Number, required: true, min: 0 },
    appliedExtraFees: {
      type: [appliedExtraFeeSchema],
      default: [],
    },
    extraFeesTotal: {
      type: Number,
      min: 0,
      default: 0,
    },
    subtotal: { type: Number, required: true, min: 0 },
    taxRatePercent: { type: Number, required: true, min: 0, default: 7.5 },
    tax: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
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
      name: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    receiver: {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Invalid recipient email"],
      },
      city: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    packageDetails: {
      description: { type: String, required: true, trim: true },
      weight: { type: String, required: true, trim: true },
      length: { type: String, required: true, trim: true },
      serviceType: {
        type: String,
        enum: ["Priority Overnight", "Standard Express", "Same-Day Freight"],
        default: "Priority Overnight",
      },
    },
    billing: {
      type: billingSchema,
      required: true,
    },
    status: {
      type: String,
      enum: CONSIGNMENT_STATUSES,
      default: "Shipment Information Sent",
    },
    estimatedDelivery: {
      type: String,
      required: true,
      trim: true,
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Consignment", consignmentSchema);
