import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import emailjs from "@emailjs/browser";
import {
  CheckCircle2,
  Printer,
  Receipt,
  Calculator,
  ArrowRight,
  AlertCircle,
  MailCheck,
  MailWarning,
} from "lucide-react";
import { defaultPricingConfig } from "../data/mockShipments";

const CURRENCY_META = {
  USD: { code: "USD", symbol: "$", label: "US Dollar (USD)" },
  EUR: { code: "EUR", symbol: "€", label: "Euro (EUR)" },
  GBP: { code: "GBP", symbol: "£", label: "British Pound (GBP)" },
};

// Read once from env — never hardcode keys in the component
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const PUBLIC_APP_URL = (
  import.meta.env.VITE_APP_URL || window.location.origin
).replace(/\/+$/, "");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char] || char;
  });
}

function formatCurrencyAmount(amount, currencyObj = CURRENCY_META.USD) {
  const symbol = currencyObj?.symbol || "$";
  return `${symbol}${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function buildInvoiceEmailContent(consignment, currencyObj, trackingUrl) {
  const billing = consignment.billing || {};
  const money = (amount) => formatCurrencyAmount(amount, currencyObj);
  const extraFees = Array.isArray(billing.appliedExtraFees)
    ? billing.appliedExtraFees
    : [];

  const extraFeeRowsHtml = extraFees
    .map(
      (fee) => `
      <tr>
        <td style="padding: 6px 0; color: #475569; border-bottom: 1px solid #f1f5f9;">
          ${escapeHtml(fee.label)}
        </td>
        <td style="padding: 6px 0; color: #0f172a; font-family: monospace; text-align: right; border-bottom: 1px solid #f1f5f9;">
          ${escapeHtml(money(fee.amount))}
        </td>
      </tr>
    `,
    )
    .join("");

  const extraFeeLinesText = extraFees
    .map((fee) => `- ${fee.label}: ${money(fee.amount)}`)
    .join("\n");

  const invoiceHtml = `
    <div style="border: 1px solid #cbd5e1; border-radius: 6px; padding: 18px; background: #ffffff; color: #0f172a; font-size: 13px; line-height: 1.5;">
      <table style="width: 100%; border-collapse: collapse; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 14px;">
        <tr>
          <td style="vertical-align: top;">
            <strong style="color: #4D148C; font-size: 16px;">Shipora Official Waybill &amp; Invoice</strong><br />
            <span style="color: #64748b; font-size: 12px;">Est. Delivery: ${escapeHtml(consignment.estimatedDelivery || "TBD")} &bull; Currency: ${escapeHtml(currencyObj.code)}</span>
          </td>
          <td style="vertical-align: top; text-align: right;">
            <span style="color: #64748b; font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em;">Tracking Number</span><br />
            <strong style="font-family: monospace; color: #4D148C; font-size: 15px;">${escapeHtml(consignment.trackingId)}</strong>
          </td>
        </tr>
      </table>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 14px; border-bottom: 1px solid #e2e8f0;">
        <tr>
          <td style="width: 33%; vertical-align: top; padding: 0 8px 12px 0;">
            <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #94a3b8;">Shipper / Origin</div>
            <div style="font-weight: bold; color: #0f172a;">${escapeHtml(consignment.sender?.name || "")}</div>
            <div style="color: #475569; font-size: 12px;">${escapeHtml(consignment.sender?.city || "")}</div>
            <div style="color: #64748b; font-size: 12px;">${escapeHtml(consignment.sender?.phone || "")}</div>
          </td>
          <td style="width: 33%; vertical-align: top; padding: 0 8px 12px 0;">
            <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #94a3b8;">Consignee / Destination</div>
            <div style="font-weight: bold; color: #0f172a;">${escapeHtml(consignment.receiver?.name || "")}</div>
            <div style="color: #475569; font-size: 12px;">${escapeHtml(consignment.receiver?.city || "")}</div>
            <div style="color: #64748b; font-size: 12px;">${escapeHtml(consignment.receiver?.phone || "")}</div>
            ${
              consignment.receiver?.email
                ? `<div style="color: #64748b; font-size: 12px;">${escapeHtml(consignment.receiver.email)}</div>`
                : ""
            }
          </td>
          <td style="width: 34%; vertical-align: top; padding: 0 0 12px 0;">
            <div style="font-size: 10px; font-weight: bold; text-transform: uppercase; color: #94a3b8;">Parcel Specifications</div>
            <div style="font-weight: bold; color: #0f172a;">${escapeHtml(consignment.packageDetails?.serviceType || "")}</div>
            <div style="color: #475569; font-size: 12px;">${escapeHtml(consignment.packageDetails?.description || "")}</div>
            <div style="color: #475569; font-family: monospace; font-size: 12px;">Weight: ${escapeHtml(consignment.packageDetails?.weight || "")} &bull; Length: ${escapeHtml(consignment.packageDetails?.length || "")}</div>
          </td>
        </tr>
      </table>

      <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #94a3b8; margin-bottom: 6px;">
        Shipora Charges &amp; Tax Summary (${escapeHtml(currencyObj.code)})
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #475569; border-bottom: 1px solid #f1f5f9;">
            Service Base Rate (${escapeHtml(consignment.packageDetails?.serviceType || "")})
          </td>
          <td style="padding: 6px 0; font-family: monospace; text-align: right; border-bottom: 1px solid #f1f5f9;">
            ${escapeHtml(money(billing.baseFee))}
          </td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #475569; border-bottom: 1px solid #f1f5f9;">
            Weight Charge (${escapeHtml(consignment.packageDetails?.weight || "")})
          </td>
          <td style="padding: 6px 0; font-family: monospace; text-align: right; border-bottom: 1px solid #f1f5f9;">
            ${escapeHtml(money(billing.weightFee))}
          </td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #475569; border-bottom: 1px solid #f1f5f9;">
            Length / Handling Charge (${escapeHtml(consignment.packageDetails?.length || "")})
          </td>
          <td style="padding: 6px 0; font-family: monospace; text-align: right; border-bottom: 1px solid #f1f5f9;">
            ${escapeHtml(money(billing.lengthFee))}
          </td>
        </tr>
        ${extraFeeRowsHtml}
        <tr>
          <td style="padding: 8px 0 6px; font-weight: 600; border-top: 1px solid #cbd5e1;">
            Subtotal
          </td>
          <td style="padding: 8px 0 6px; font-family: monospace; font-weight: 600; text-align: right; border-top: 1px solid #cbd5e1;">
            ${escapeHtml(money(billing.subtotal))}
          </td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #475569;">
            VAT / Logistics Tax (${escapeHtml(String(billing.taxRatePercent ?? 0))}%)
          </td>
          <td style="padding: 6px 0; font-family: monospace; text-align: right;">
            ${escapeHtml(money(billing.tax))}
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 0 4px; font-weight: 800; font-size: 15px; border-top: 2px solid #0f172a;">
            Total (${escapeHtml(currencyObj.code)})
          </td>
          <td style="padding: 10px 0 4px; font-family: monospace; font-weight: 800; font-size: 16px; color: #4D148C; text-align: right; border-top: 2px solid #0f172a;">
            ${escapeHtml(money(billing.total))}
          </td>
        </tr>
      </table>

      <p style="margin: 14px 0 0; font-size: 12px; color: #475569;">
        Track your shipment: <a href="${escapeHtml(trackingUrl)}" style="color: #FF6600; font-weight: bold;">${escapeHtml(trackingUrl)}</a>
      </p>
    </div>
  `.trim();

  const invoiceText = [
    `SHIPORA OFFICIAL WAYBILL & INVOICE`,
    `Tracking Number: ${consignment.trackingId}`,
    `Est. Delivery: ${consignment.estimatedDelivery || "TBD"}`,
    `Shipper: ${consignment.sender?.name || ""} (${consignment.sender?.city || ""}) - ${consignment.sender?.phone || ""}`,
    `Consignee: ${consignment.receiver?.name || ""} (${consignment.receiver?.city || ""}) - ${consignment.receiver?.phone || ""}`,
    `Parcel: ${consignment.packageDetails?.description || ""} (${consignment.packageDetails?.serviceType || ""}, ${consignment.packageDetails?.weight || ""}, ${consignment.packageDetails?.length || ""})`,
    `--- Charges (${currencyObj.code}) ---`,
    `Service Base Rate: ${money(billing.baseFee)}`,
    `Weight Charge: ${money(billing.weightFee)}`,
    `Length / Handling Charge: ${money(billing.lengthFee)}`,
    extraFeeLinesText,
    `Subtotal: ${money(billing.subtotal)}`,
    `VAT / Logistics Tax (${billing.taxRatePercent ?? 0}%): ${money(billing.tax)}`,
    `Total (${currencyObj.code}): ${money(billing.total)}`,
    `Track Online: ${trackingUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return { invoiceHtml, invoiceText };
}

export default function ShipPage({
  onAddShipment,
  pricingConfig = defaultPricingConfig,
}) {
  const formRef = useRef(null);

  const safePricing = {
    ...defaultPricingConfig,
    ...pricingConfig,
    serviceBaseUsd: {
      ...defaultPricingConfig.serviceBaseUsd,
      ...(pricingConfig?.serviceBaseUsd || {}),
    },
    currencyRates: {
      ...defaultPricingConfig.currencyRates,
      ...(pricingConfig?.currencyRates || {}),
    },
    extraFees: Array.isArray(pricingConfig?.extraFees)
      ? pricingConfig.extraFees
      : Array.isArray(defaultPricingConfig?.extraFees)
        ? defaultPricingConfig.extraFees
        : [],
  };

  const [formData, setFormData] = useState({
    senderName: "",
    senderCity: "",
    senderPhone: "",
    receiverName: "",
    receiverEmail: "",
    receiverCity: "",
    receiverPhone: "",
    description: "",
    weight: "",
    length: "",
    serviceType: "Priority Overnight",
    currency: "USD",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [receiptData, setReceiptData] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null); // null | 'sending' | 'sent' | 'failed'

  const pricing = useMemo(() => {
    const code = CURRENCY_META[formData.currency] ? formData.currency : "USD";
    const meta = CURRENCY_META[code];
    const rate =
      code === "USD" ? 1 : Number(safePricing.currencyRates?.[code]) || 1;

    const weightNum = Math.max(0, parseFloat(formData.weight) || 0);
    const lengthNum = Math.max(0, parseFloat(formData.length) || 0);

    const baseUsd =
      Number(safePricing.serviceBaseUsd?.[formData.serviceType]) || 15;
    const weightFeeUsd = weightNum * (Number(safePricing.perKgRateUsd) || 0);
    const threshold = Number(safePricing.oversizeThresholdCm) || 100;
    const isOversize = lengthNum > threshold;
    const lengthFeeUsd =
      lengthNum * (Number(safePricing.perCmRateUsd) || 0) +
      (isOversize ? Number(safePricing.oversizeFeeUsd) || 0 : 0);

    const convert = (usdAmount) => Number((usdAmount * rate).toFixed(2));

    const activeExtraFees = safePricing.extraFees.filter(
      (fee) => fee && fee.active !== false && String(fee.label || "").trim(),
    );

    const extraFeesUsd = activeExtraFees.reduce(
      (sum, fee) => sum + Math.max(0, parseFloat(fee.amountUsd) || 0),
      0,
    );

    const appliedExtraFees = activeExtraFees.map((fee, idx) => ({
      id: fee.id || `${fee.label.trim()}-${idx}`,
      label: fee.label.trim(),
      amount: convert(Math.max(0, parseFloat(fee.amountUsd) || 0)),
    }));

    const subtotalUsd = baseUsd + weightFeeUsd + lengthFeeUsd + extraFeesUsd;
    const taxRatePercent = Number(safePricing.taxRatePercent) || 0;
    const taxUsd = subtotalUsd * (taxRatePercent / 100);
    const totalUsd = subtotalUsd + taxUsd;

    return {
      currency: { ...meta, rate },
      baseFee: convert(baseUsd),
      weightFee: convert(weightFeeUsd),
      lengthFee: convert(lengthFeeUsd),
      appliedExtraFees,
      extraFeesTotal: convert(extraFeesUsd),
      subtotal: convert(subtotalUsd),
      taxRatePercent,
      tax: convert(taxUsd),
      total: convert(totalUsd),
      isOversize,
    };
  }, [
    formData.weight,
    formData.length,
    formData.serviceType,
    formData.currency,
    safePricing,
  ]);

  const formatMoney = (amount, currencyObj = pricing.currency) =>
    formatCurrencyAmount(amount, currencyObj);

  const sendConfirmationEmail = async (savedConsignment) => {
    if (!savedConsignment?.receiver?.email) return;

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      console.warn("EmailJS env vars missing — skipping email send.");
      setEmailStatus("failed");
      return;
    }

    const encodedId = encodeURIComponent(savedConsignment.trackingId);
    const trackingUrl = `${PUBLIC_APP_URL}/track?id=${encodedId}`;
    const billingCurrency = savedConsignment.billing?.currency || {
      symbol: "$",
      code: "USD",
    };
    const formattedTotal = formatMoney(
      savedConsignment.billing?.total,
      billingCurrency,
    );

    const extraFeesSummary = Array.isArray(
      savedConsignment.billing?.appliedExtraFees,
    )
      ? savedConsignment.billing.appliedExtraFees
          .map((f) => `${f.label}: ${formatMoney(f.amount, billingCurrency)}`)
          .join(", ")
      : "";

    const { invoiceHtml, invoiceText } = buildInvoiceEmailContent(
      savedConsignment,
      billingCurrency,
      trackingUrl,
    );

    setEmailStatus("sending");
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          brand_name: "Shipora",
          to_email: savedConsignment.receiver.email,
          to_name: savedConsignment.receiver.name,
          tracking_id: savedConsignment.trackingId,
          tracking_url: trackingUrl,
          sender_name: savedConsignment.sender?.name,
          sender_city: savedConsignment.sender?.city,
          sender_phone: savedConsignment.sender?.phone,
          receiver_city: savedConsignment.receiver?.city,
          receiver_phone: savedConsignment.receiver?.phone,
          package_description: savedConsignment.packageDetails?.description,
          package_weight: savedConsignment.packageDetails?.weight,
          package_length: savedConsignment.packageDetails?.length,
          service_type: savedConsignment.packageDetails?.serviceType,
          estimated_delivery: savedConsignment.estimatedDelivery,
          base_fee: formatMoney(
            savedConsignment.billing?.baseFee,
            billingCurrency,
          ),
          weight_fee: formatMoney(
            savedConsignment.billing?.weightFee,
            billingCurrency,
          ),
          length_fee: formatMoney(
            savedConsignment.billing?.lengthFee,
            billingCurrency,
          ),
          extra_fees: extraFeesSummary,
          subtotal: formatMoney(
            savedConsignment.billing?.subtotal,
            billingCurrency,
          ),
          tax_rate: savedConsignment.billing?.taxRatePercent,
          tax_amount: formatMoney(
            savedConsignment.billing?.tax,
            billingCurrency,
          ),
          total_paid: formattedTotal,
          currency: billingCurrency.code,
          invoice_html: invoiceHtml,
          invoice_text: invoiceText,
        },
        EMAILJS_PUBLIC_KEY,
      );
      setEmailStatus("sent");
    } catch (err) {
      console.error("EmailJS send failed:", err);
      setEmailStatus("failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    setEmailStatus(null);

    const payload = {
      sender: {
        name: formData.senderName.trim(),
        city: formData.senderCity.trim(),
        phone: formData.senderPhone.trim(),
      },
      receiver: {
        name: formData.receiverName.trim(),
        email: formData.receiverEmail.trim(),
        city: formData.receiverCity.trim(),
        phone: formData.receiverPhone.trim(),
      },
      packageDetails: {
        description: formData.description.trim(),
        weight: `${formData.weight} kg`,
        length: `${formData.length} cm`,
        serviceType: formData.serviceType,
      },
      currency: formData.currency,
    };

    try {
      const savedConsignment = await onAddShipment(payload);
      setReceiptData(savedConsignment);

      await sendConfirmationEmail(savedConsignment);

      setFormData((prev) => ({
        ...prev,
        senderName: "",
        senderCity: "",
        senderPhone: "",
        receiverName: "",
        receiverEmail: "",
        receiverCity: "",
        receiverPhone: "",
        description: "",
        weight: "",
        length: "",
      }));
    } catch (err) {
      setSubmitError(err.message || "Unable to create consignment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintReceipt = () => {
    const previousTitle = document.title;
    if (receiptData?.trackingId) {
      document.title = `Shipora-Receipt-${receiptData.trackingId}`;
    }
    window.print();
    document.title = previousTitle;
  };

  const receiptExtraFees = Array.isArray(receiptData?.billing?.appliedExtraFees)
    ? receiptData.billing.appliedExtraFees
    : [];

  return (
    <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-receipt, #printable-receipt * { visibility: visible; }
          #printable-receipt {
            position: absolute; left: 0; top: 0; width: 100%;
            border: 1px solid #cbd5e1 !important; box-shadow: none !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      {receiptData && receiptData.billing && (
        <div
          id="printable-receipt"
          className="bg-white rounded-md border-2 border-[#4D148C] p-6 sm:p-8 flex flex-col gap-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight text-[#4D148C]">
                  Ship<span className="text-[#FF6600]">ora</span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Shipora Official Waybill & Receipt
                </span>
              </div>
              <span className="text-xs text-slate-500">
                Est. Delivery: {receiptData.estimatedDelivery} • Currency:{" "}
                {receiptData.billing.currency?.code}
              </span>
            </div>

            <div className="flex flex-col sm:items-end gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Tracking Number
              </span>
              <span className="font-mono font-extrabold text-xl text-[#4D148C]">
                {receiptData.trackingId}
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 pb-5 border-b border-slate-200">
            <div className="flex-1 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Shipper / Origin
              </span>
              <span className="text-sm font-bold text-slate-900">
                {receiptData.sender?.name}
              </span>
              <span className="text-xs text-slate-600">
                {receiptData.sender?.city}
              </span>
              <span className="text-xs text-slate-500">
                {receiptData.sender?.phone}
              </span>
            </div>

            <div className="flex-1 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Consignee / Destination
              </span>
              <span className="text-sm font-bold text-slate-900">
                {receiptData.receiver?.name}
              </span>
              <span className="text-xs text-slate-600">
                {receiptData.receiver?.city}
              </span>
              <span className="text-xs text-slate-500">
                {receiptData.receiver?.phone}
              </span>
              {receiptData.receiver?.email && (
                <span className="text-xs text-slate-500">
                  {receiptData.receiver.email}
                </span>
              )}
            </div>

            <div className="flex-1 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Parcel Specifications
              </span>
              <span className="text-sm font-bold text-slate-900">
                {receiptData.packageDetails?.serviceType}
              </span>
              <span className="text-xs text-slate-600">
                {receiptData.packageDetails?.description}
              </span>
              <span className="text-xs font-mono text-slate-600">
                Weight: {receiptData.packageDetails?.weight} • Length:{" "}
                {receiptData.packageDetails?.length}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Shipora Charges & Tax Summary (
              {receiptData.billing.currency?.code})
            </h3>

            <div className="flex items-center justify-between text-slate-600">
              <span>
                Service Base Rate ({receiptData.packageDetails?.serviceType})
              </span>
              <span className="font-mono">
                {formatMoney(
                  receiptData.billing.baseFee,
                  receiptData.billing.currency,
                )}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Weight Charge ({receiptData.packageDetails?.weight})</span>
              <span className="font-mono">
                {formatMoney(
                  receiptData.billing.weightFee,
                  receiptData.billing.currency,
                )}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>
                Length / Handling Charge ({receiptData.packageDetails?.length})
              </span>
              <span className="font-mono">
                {formatMoney(
                  receiptData.billing.lengthFee,
                  receiptData.billing.currency,
                )}
              </span>
            </div>

            {receiptExtraFees.map((fee, idx) => (
              <div
                key={fee.id || `${fee.label}-${idx}`}
                className="flex items-center justify-between text-slate-600"
              >
                <span>{fee.label}</span>
                <span className="font-mono">
                  {formatMoney(fee.amount, receiptData.billing.currency)}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 font-medium text-slate-800">
              <span>Subtotal</span>
              <span className="font-mono">
                {formatMoney(
                  receiptData.billing.subtotal,
                  receiptData.billing.currency,
                )}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>
                VAT / Logistics Tax ({receiptData.billing.taxRatePercent}%)
              </span>
              <span className="font-mono">
                {formatMoney(
                  receiptData.billing.tax,
                  receiptData.billing.currency,
                )}
              </span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t-2 border-slate-900 text-base font-extrabold text-slate-900">
              <span>Total ({receiptData.billing.currency?.code})</span>
              <span className="font-mono text-lg text-[#4D148C]">
                {formatMoney(
                  receiptData.billing.total,
                  receiptData.billing.currency,
                )}
              </span>
            </div>
          </div>

          <div className="no-print pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Consignment persisted to Shipora database.</span>
              </div>

              {emailStatus === "sent" && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                  <MailCheck className="w-4 h-4 shrink-0" />
                  <span>
                    Confirmation & full invoice sent to{" "}
                    {receiptData.receiver?.email}.
                  </span>
                </div>
              )}
              {emailStatus === "sending" && (
                <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                  <MailCheck className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>Sending confirmation & full invoice email…</span>
                </div>
              )}
              {emailStatus === "failed" && (
                <div className="flex items-center gap-2 text-xs text-amber-700 font-medium">
                  <MailWarning className="w-4 h-4 shrink-0" />
                  <span>
                    Consignment saved, but confirmation email could not be sent.
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePrintReceipt}
                className="bg-[#4D148C] hover:bg-[#3d0f70] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded transition cursor-pointer flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>

              <Link
                to={`/track?id=${receiptData.trackingId}`}
                className="bg-[#FF6600] hover:bg-[#e65c00] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded transition flex items-center gap-1.5"
              >
                Track Shipment <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="w-full lg:w-2/3 bg-white rounded-md border border-slate-200 p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold text-slate-900">
                Create a Consignment
              </h1>
              <p className="text-sm text-slate-500">
                Calculate shipping cost by weight and length in USD, EUR, or GBP
                and print an official Shipora receipt.
              </p>
            </div>

            <div className="flex flex-col gap-1 shrink-0">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Billing Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) =>
                  setFormData({ ...formData, currency: e.target.value })
                }
                className="px-3 py-2 rounded border border-slate-300 text-xs font-bold text-[#4D148C] bg-white focus:outline-none focus:border-[#4D148C]"
              >
                {Object.values(CURRENCY_META).map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.symbol} {curr.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {submitError && (
            <div className="p-3.5 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 flex flex-col gap-3.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
                  1. Sender Information
                </h2>
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={formData.senderName}
                  onChange={(e) =>
                    setFormData({ ...formData, senderName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <input
                  required
                  type="text"
                  placeholder="Origin City (e.g. Newyork, USA)"
                  value={formData.senderCity}
                  onChange={(e) =>
                    setFormData({ ...formData, senderCity: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.senderPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, senderPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
              </div>

              <div className="flex-1 flex flex-col gap-3.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
                  2. Recipient Information
                </h2>
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={formData.receiverName}
                  onChange={(e) =>
                    setFormData({ ...formData, receiverName: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <input
                  required
                  type="email"
                  placeholder="Recipient Email (for tracking notification)"
                  value={formData.receiverEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, receiverEmail: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <input
                  required
                  type="text"
                  placeholder="Destination City (e.g. Manchester, UK)"
                  value={formData.receiverCity}
                  onChange={(e) =>
                    setFormData({ ...formData, receiverCity: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  value={formData.receiverPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, receiverPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col gap-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
                3. Package Dimensions & Service
              </h2>

              <div className="flex flex-col sm:flex-row gap-3.5">
                <input
                  required
                  type="text"
                  placeholder="Contents Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="flex-1 px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                />
                <select
                  value={formData.serviceType}
                  onChange={(e) =>
                    setFormData({ ...formData, serviceType: e.target.value })
                  }
                  className="sm:w-52 px-3.5 py-2.5 rounded border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#4D148C]"
                >
                  <option value="Priority Overnight">Priority Overnight</option>
                  <option value="Standard Express">Standard Express</option>
                  <option value="Same-Day Freight">Same-Day Freight</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Weight (kg)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="e.g. 4.5"
                    value={formData.weight}
                    onChange={(e) =>
                      setFormData({ ...formData, weight: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                  />
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Length (cm)
                  </label>
                  <input
                    required
                    type="number"
                    step="1"
                    min="1"
                    placeholder="e.g. 45"
                    value={formData.length}
                    onChange={(e) =>
                      setFormData({ ...formData, length: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto bg-[#FF6600] hover:bg-[#e65c00] disabled:opacity-60 text-white font-bold uppercase tracking-wider text-xs px-8 py-3.5 rounded transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Receipt className="w-4 h-4" />
                {submitting
                  ? "Saving & Generating Receipt..."
                  : "Book Consignment & Generate Receipt"}
              </button>
            </div>
          </form>
        </div>

        <aside className="w-full lg:w-1/3 bg-white rounded-md border border-slate-200 p-6 flex flex-col gap-4 sticky top-20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#4D148C]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Live Rate & Tax
              </h2>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-50 text-[#4D148C]">
              {pricing.currency.code}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Service Base ({formData.serviceType})</span>
              <span className="font-mono font-medium">
                {formatMoney(pricing.baseFee)}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Weight ({formData.weight || 0} kg)</span>
              <span className="font-mono font-medium">
                {formatMoney(pricing.weightFee)}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>
                Length ({formData.length || 0} cm)
                {pricing.isOversize ? " + Oversize" : ""}
              </span>
              <span className="font-mono font-medium">
                {formatMoney(pricing.lengthFee)}
              </span>
            </div>

            {pricing.appliedExtraFees.map((fee, idx) => (
              <div
                key={fee.id || `${fee.label}-${idx}`}
                className="flex items-center justify-between text-slate-600"
              >
                <span>{fee.label}</span>
                <span className="font-mono font-medium">
                  {formatMoney(fee.amount)}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2.5 border-t border-slate-200 font-semibold text-slate-800">
              <span>Subtotal</span>
              <span className="font-mono">{formatMoney(pricing.subtotal)}</span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Tax ({pricing.taxRatePercent}%)</span>
              <span className="font-mono">{formatMoney(pricing.tax)}</span>
            </div>

            <div className="flex items-center justify-between pt-3 border-t-2 border-slate-900 text-base font-extrabold text-slate-900">
              <span>Estimated Total</span>
              <span className="font-mono text-[#4D148C]">
                {formatMoney(pricing.total)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Calculated from active admin rates for weight, length, extra fees,
            and tax in {pricing.currency.label}.
          </p>
        </aside>
      </div>
    </section>
  );
}
