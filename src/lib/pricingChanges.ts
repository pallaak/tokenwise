
import { modelPricing, type ModelPrice } from "./pricing";

const STORAGE_KEY = "tokenwise-pricing-baseline";

export type PricingChange = {
  provider: string;
  model: string;
  field: string;
  previousPrice?: number;
  currentPrice?: number;
  changeType: "increased" | "decreased" | "added" | "removed";
};

type PriceField =
  | "inputPrice"
  | "outputPrice"
  | "cachedInputPrice"
  | "batchInputPrice"
  | "batchOutputPrice";

// Save the current prices as the comparison baseline.
export function savePricingBaseline(
  prices: ModelPrice[] = modelPricing
) {
  if (typeof window === "undefined") return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
}

// Compare current prices with the previously saved baseline.
export function detectPricingChanges(
  prices: ModelPrice[] = modelPricing
): PricingChange[] {
  if (typeof window === "undefined") return [];

  const savedData = localStorage.getItem(STORAGE_KEY);

  // First run: save the initial prices as the baseline.
  if (!savedData) {
    savePricingBaseline(prices);
    return [];
  }

  let previousPrices: ModelPrice[];

  try {
    previousPrices = JSON.parse(savedData);
  } catch {
    savePricingBaseline(prices);
    return [];
  }

  const changes: PricingChange[] = [];

  const previousMap = new Map(
    previousPrices.map((item) => [
      `${item.provider}::${item.model}`,
      item,
    ])
  );

  const currentMap = new Map(
    prices.map((item) => [
      `${item.provider}::${item.model}`,
      item,
    ])
  );

  // Detect newly added models and price changes.
  prices.forEach((current) => {
    const key = `${current.provider}::${current.model}`;
    const previous = previousMap.get(key);

    if (!previous) {
      changes.push({
        provider: current.provider,
        model: current.model,
        field: "Model",
        changeType: "added",
      });
      return;
    }

    const fields: PriceField[] = [
      "inputPrice",
      "outputPrice",
      "cachedInputPrice",
      "batchInputPrice",
      "batchOutputPrice",
    ];

    fields.forEach((field) => {
      const oldPrice = previous[field];
      const newPrice = current[field];

      if (oldPrice === newPrice) return;

      // Treat an optional price becoming available as a price addition.
      if (oldPrice === undefined && newPrice !== undefined) {
        changes.push({
          provider: current.provider,
          model: current.model,
          field,
          currentPrice: newPrice,
          changeType: "added",
        });
        return;
      }

      // Treat an optional price being removed separately.
      if (oldPrice !== undefined && newPrice === undefined) {
        changes.push({
          provider: current.provider,
          model: current.model,
          field,
          previousPrice: oldPrice,
          changeType: "removed",
        });
        return;
      }

      if (oldPrice === undefined || newPrice === undefined) return;

      changes.push({
        provider: current.provider,
        model: current.model,
        field,
        previousPrice: oldPrice,
        currentPrice: newPrice,
        changeType:
          newPrice > oldPrice ? "increased" : "decreased",
      });
    });
  });

  // Detect models removed from the current pricing list.
  previousPrices.forEach((previous) => {
    const key = `${previous.provider}::${previous.model}`;

    if (!currentMap.has(key)) {
      changes.push({
        provider: previous.provider,
        model: previous.model,
        field: "Model",
        changeType: "removed",
      });
    }
  });

  return changes;
}
