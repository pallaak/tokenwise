
import { getModelPrice } from "./pricing";

export type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  cachePercentage: number;
  batchPercentage: number;
};

export type CostBreakdown = {
  name: string;
  provider: string;
  model: string;
  inputCost: number;
  outputCost: number;
  cacheSavings: number;
  batchSavings: number;
  monthlyCost: number;
  error: string | null;
};

const round = (value: number) =>
  Number(value.toFixed(4));

const validNumber = (value: number) =>
  Number.isFinite(value) && value >= 0;

export function calculateMonthlyCost(
  workload: Workload
): CostBreakdown {
  const price = getModelPrice(
    workload.provider,
    workload.model
  );

  const errorResult = (
    message: string
  ): CostBreakdown => ({
    name: workload.name,
    provider: workload.provider,
    model: workload.model,
    inputCost: 0,
    outputCost: 0,
    cacheSavings: 0,
    batchSavings: 0,
    monthlyCost: 0,
    error: message,
  });

  if (!price) {
    return errorResult(
      "Pricing not available for this model."
    );
  }

  // Validate numeric workload inputs.
  const numericValues = [
    workload.requests,
    workload.inputTokens,
    workload.outputTokens,
    workload.cachePercentage,
    workload.batchPercentage,
  ];

  if (
    numericValues.some(
      (value) =>
        !validNumber(Number(value))
    )
  ) {
    return errorResult(
      "Workload values must be valid non-negative numbers."
    );
  }

  if (
    workload.cachePercentage > 100 ||
    workload.batchPercentage > 100
  ) {
    return errorResult(
      "Cache and batch percentages must be between 0 and 100."
    );
  }

  const requests = workload.requests;
  const inputTokens = workload.inputTokens;
  const outputTokens = workload.outputTokens;

  const cacheRate =
    workload.cachePercentage / 100;

  const batchRate =
    workload.batchPercentage / 100;

  // Split requests into normal and batch groups.
  const batchRequests = price.supportsBatch
    ? requests * batchRate
    : 0;

  const normalRequests =
    requests - batchRequests;

  // Calculate normal request input tokens.
  const normalInputTokens =
    normalRequests * inputTokens;

  const normalOutputTokens =
    normalRequests * outputTokens;

  // Calculate batch request tokens.
  const batchInputTokens =
    batchRequests * inputTokens;

  const batchOutputTokens =
    batchRequests * outputTokens;

  // Caching applies only when the model supports it.
  // For batch requests, caching is applied only when
  // the provider confirms that the two discounts stack.
  const normalCachedTokens =
    price.supportsCaching
      ? normalInputTokens * cacheRate
      : 0;

  const batchCachedTokens =
    price.supportsCaching &&
    price.batchCacheStacking
      ? batchInputTokens * cacheRate
      : 0;

  const normalRegularTokens =
    normalInputTokens - normalCachedTokens;

  const batchRegularTokens =
    batchInputTokens - batchCachedTokens;

  // Normal input cost.
  const normalRegularInputCost =
    (normalRegularTokens / 1_000_000) *
    price.inputPrice;

  const normalCachedInputCost =
    (normalCachedTokens / 1_000_000) *
    (
      price.cachedInputPrice ??
      price.inputPrice
    );

  // Normal output cost.
  const normalOutputCost =
    (normalOutputTokens / 1_000_000) *
    price.outputPrice;

  // Batch input cost.
  const batchRegularInputCost =
    (batchRegularTokens / 1_000_000) *
    (
      price.batchInputPrice ??
      price.inputPrice
    );

  const batchCachedInputCost =
    (batchCachedTokens / 1_000_000) *
    (
      price.batchInputPrice ??
      price.inputPrice
    );

  // Batch output cost.
  const batchOutputCost =
    (batchOutputTokens / 1_000_000) *
    (
      price.batchOutputPrice ??
      price.outputPrice
    );

  // Total input and output costs.
  const inputCost =
    normalRegularInputCost +
    normalCachedInputCost +
    batchRegularInputCost +
    batchCachedInputCost;

  const outputCost =
    normalOutputCost +
    batchOutputCost;

  // Calculate caching savings only for normal requests.
  const cacheSavings =
    (
      normalCachedTokens / 1_000_000
    ) *
    (
      price.inputPrice -
      (
        price.cachedInputPrice ??
        price.inputPrice
      )
    );

  // Batch savings apply to batch requests only.
  // This calculation does not include cache savings.
  const batchSavings =
    (
      batchInputTokens / 1_000_000
    ) *
    (
      price.inputPrice -
      (
        price.batchInputPrice ??
        price.inputPrice
      )
    ) +
    (
      batchOutputTokens / 1_000_000
    ) *
    (
      price.outputPrice -
      (
        price.batchOutputPrice ??
        price.outputPrice
      )
    );

  const monthlyCost =
    inputCost + outputCost;

  return {
    name: workload.name,
    provider: workload.provider,
    model: workload.model,
    inputCost: round(inputCost),
    outputCost: round(outputCost),
    cacheSavings: round(cacheSavings),
    batchSavings: round(batchSavings),
    monthlyCost: round(monthlyCost),
    error: null,
  };
}
