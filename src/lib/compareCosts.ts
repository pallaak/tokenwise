
import { modelPricing } from "./pricing";
import { calculateMonthlyCost } from "./calculateCost";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task?: string;
  quality?: string;
  cachePercentage: number;
  batchPercentage: number;
};

type ModelTier = "flagship" | "mid-tier" | "smallest";

function getAllowedTiers(
  quality?: string
): ModelTier[] {
  const normalized = (quality ?? "")
    .toLowerCase()
    .trim();

  if (
    normalized === "must stay frontier" ||
    normalized === "high" ||
    normalized === "frontier"
  ) {
    return ["flagship"];
  }

  if (
    normalized === "good enough is fine" ||
    normalized === "good"
  ) {
    return ["flagship", "mid-tier"];
  }

  // "cheapest that works", "basic", or no
  // quality preference allows every model tier.
  return ["flagship", "mid-tier", "smallest"];
}

export function compareWorkloadCosts(
  workload: Workload
) {
  // Calculate current workload cost.
  const current = calculateMonthlyCost(workload);

  if (current.error) {
    return {
      error: current.error,
      currentCost: null,
      alternatives: [],
    };
  }

  const allowedTiers = getAllowedTiers(
    workload.quality
  );

  // Compare only models that meet the selected
  // quality tier and have valid pricing.
  const alternatives = modelPricing
    .filter((item) => {
      const isDifferentModel =
        item.provider !== workload.provider ||
        item.model !== workload.model;

      const meetsQualityRequirement =
        allowedTiers.includes(item.tier);

      return (
        isDifferentModel &&
        meetsQualityRequirement
      );
    })
    .map((item) => {
      const alternative = calculateMonthlyCost({
        ...workload,
        provider: item.provider,
        model: item.model,
      });

      // Ignore models whose pricing cannot be calculated.
      if (alternative.error) {
        return null;
      }

      const monthlySavings =
        current.monthlyCost -
        alternative.monthlyCost;

      return {
        provider: item.provider,
        model: item.model,
        tier: item.tier,
        monthlyCost: alternative.monthlyCost,
        monthlySavings: Number(
          monthlySavings.toFixed(4)
        ),
        annualSavings: Number(
          (monthlySavings * 12).toFixed(4)
        ),
        savingsPercentage:
          current.monthlyCost > 0
            ? Number(
                (
                  (monthlySavings /
                    current.monthlyCost) *
                  100
                ).toFixed(2)
              )
            : 0,
        sourceUrl: item.sourceUrl,
      };
    })
    .filter(
      (
        item
      ): item is NonNullable<typeof item> =>
        item !== null &&
        item.monthlySavings > 0
    )
    .sort(
      (a, b) =>
        b.monthlySavings - a.monthlySavings
    )
    .slice(0, 3);

  return {
    error: null,
    currentCost: current.monthlyCost,
    currentModel: current.model,
    currentProvider: current.provider,
    alternatives,
  };
}
