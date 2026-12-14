import PricingConfig from "../models/PricingConfig.js";

export async function getOrCreatePricingConfig() {
  let config = await PricingConfig.findOne({ key: "default" });
  if (!config) {
    config = await PricingConfig.create({ key: "default" });
  }
  return config;
}

export async function getPricingConfig(_req, res, next) {
  try {
    const config = await getOrCreatePricingConfig();
    return res.json(config);
  } catch (err) {
    return next(err);
  }
}

function normalizeExtraFees(rawExtraFees, fallbackExtraFees = []) {
  if (!Array.isArray(rawExtraFees)) {
    return fallbackExtraFees;
  }

  return rawExtraFees
    .map((fee, idx) => {
      const label = String(fee?.label || "").trim();
      const amountNum = Number(fee?.amountUsd);
      const safeAmount =
        Number.isFinite(amountNum) && amountNum >= 0 ? amountNum : 0;
      const rawId = typeof fee?.id === "string" ? fee.id.trim() : "";
      const slug = label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      return {
        id: rawId || `${slug || "fee"}-${idx + 1}`,
        label,
        amountUsd: safeAmount,
        active: fee?.active !== false,
      };
    })
    .filter((fee) => fee.label.length > 0);
}

export async function updatePricingConfig(req, res, next) {
  try {
    const {
      perKgRateUsd,
      perCmRateUsd,
      oversizeThresholdCm,
      oversizeFeeUsd,
      taxRatePercent,
      serviceBaseUsd,
      currencyRates,
      extraFees,
    } = req.body;

    const current = await getOrCreatePricingConfig();

    const nextConfig = {
      perKgRateUsd:
        perKgRateUsd !== undefined
          ? Math.max(0, Number(perKgRateUsd))
          : current.perKgRateUsd,
      perCmRateUsd:
        perCmRateUsd !== undefined
          ? Math.max(0, Number(perCmRateUsd))
          : current.perCmRateUsd,
      oversizeThresholdCm:
        oversizeThresholdCm !== undefined
          ? Math.max(1, Number(oversizeThresholdCm))
          : current.oversizeThresholdCm,
      oversizeFeeUsd:
        oversizeFeeUsd !== undefined
          ? Math.max(0, Number(oversizeFeeUsd))
          : current.oversizeFeeUsd,
      taxRatePercent:
        taxRatePercent !== undefined
          ? Math.min(100, Math.max(0, Number(taxRatePercent)))
          : current.taxRatePercent,
      serviceBaseUsd: {
        "Priority Overnight":
          serviceBaseUsd?.["Priority Overnight"] !== undefined
            ? Math.max(0, Number(serviceBaseUsd["Priority Overnight"]))
            : current.serviceBaseUsd["Priority Overnight"],
        "Standard Express":
          serviceBaseUsd?.["Standard Express"] !== undefined
            ? Math.max(0, Number(serviceBaseUsd["Standard Express"]))
            : current.serviceBaseUsd["Standard Express"],
        "Same-Day Freight":
          serviceBaseUsd?.["Same-Day Freight"] !== undefined
            ? Math.max(0, Number(serviceBaseUsd["Same-Day Freight"]))
            : current.serviceBaseUsd["Same-Day Freight"],
      },
      currencyRates: {
        USD: 1,
        EUR:
          currencyRates?.EUR !== undefined
            ? Math.max(0.0001, Number(currencyRates.EUR))
            : current.currencyRates.EUR,
        GBP:
          currencyRates?.GBP !== undefined
            ? Math.max(0.0001, Number(currencyRates.GBP))
            : current.currencyRates.GBP,
      },
      extraFees: normalizeExtraFees(extraFees, current.extraFees || []),
    };

    const updated = await PricingConfig.findOneAndUpdate(
      { key: "default" },
      { $set: nextConfig },
      { returnDocument: "after", upsert: true, runValidators: true },
    );

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
}
