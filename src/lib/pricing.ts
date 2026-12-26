
export type ModelTier = "flagship" | "mid-tier" | "smallest";

export type ModelPrice = {
  provider: string;
  model: string;
  providerModelId: string;
  tier: ModelTier;

  // USD per 1 million tokens.
  inputPrice: number;
  outputPrice: number;

  // Cache-read price, where supported.
  cachedInputPrice?: number;

  // Actual batch prices, not discount percentages.
  batchInputPrice?: number;
  batchOutputPrice?: number;

  sourceUrl: string;
  verifiedAt: string;

  supportsCaching: boolean;
  cacheMode?: "explicit" | "implicit";
  supportsBatch: boolean;

  // The current calculator does not stack cache and batch discounts.
  batchCacheStacking: boolean;
};

// Pricing checked against provider documentation on December 26, 2026.
//
// Important assumptions:
// - All prices are USD per million tokens.
// - DeepSeek prices use PEAK rates. Its off-peak prices are lower.
// - Cache percentages represent estimated cache-hit share, not a guarantee.
// - Cache-write costs are not included in this simplified calculator.
// - Batch and cache discounts are not stacked.
// - Model tiers are organizational categories, not benchmark guarantees.

export const modelPricing: ModelPrice[] = [
  // =====================================================
  // OPENAI
  // =====================================================

  {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    providerModelId: "gpt-6.3-astra",
    tier: "flagship",
    inputPrice: 8.00,
    outputPrice: 40.00,
    cachedInputPrice: 0.40,
    batchInputPrice: 4.00,
    batchOutputPrice: 20.00,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    providerModelId: "gpt-6.2-sol",
    tier: "mid-tier",
    inputPrice: 2.00,
    outputPrice: 10.00,
    cachedInputPrice: 0.10,
    batchInputPrice: 1.00,
    batchOutputPrice: 5.00,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "OpenAI",
    model: "GPT-6 Luna",
    providerModelId: "gpt-6-luna",
    tier: "smallest",
    inputPrice: 0.10,
    outputPrice: 0.50,
    cachedInputPrice: 0.01,
    batchInputPrice: 0.05,
    batchOutputPrice: 0.25,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },

  // =====================================================
  // ANTHROPIC
  // =====================================================

  {
    provider: "Anthropic",
    model: "Claude Opus 5.6",
    providerModelId: "claude-opus-5-6",
    tier: "flagship",
    inputPrice: 4.00,
    outputPrice: 20.00,
    cachedInputPrice: 0.20,
    batchInputPrice: 2.00,
    batchOutputPrice: 10.00,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.6",
    providerModelId: "claude-sonnet-5-6",
    tier: "mid-tier",
    inputPrice: 2.00,
    outputPrice: 10.00,
    cachedInputPrice: 0.10,
    batchInputPrice: 1.00,
    batchOutputPrice: 5.00,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    providerModelId: "claude-haiku-5-5",
    tier: "smallest",
    inputPrice: 0.10,
    outputPrice: 0.50,
    cachedInputPrice: 0.01,
    batchInputPrice: 0.05,
    batchOutputPrice: 0.25,
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },

  // =====================================================
  // GOOGLE GEMINI
  // =====================================================

  {
    provider: "Google",
    model: "Gemini 4 Carbon",
    providerModelId: "gemini-4-carbon",
    tier: "flagship",
    inputPrice: 4.00,
    outputPrice: 20.00,
    cachedInputPrice: 0.20,
    batchInputPrice: 2.00,
    batchOutputPrice: 10.00,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "implicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "Google",
    model: "Gemini 4 Neon",
    providerModelId: "gemini-4-neon",
    tier: "mid-tier",
    inputPrice: 3.00,
    outputPrice: 15.00,
    cachedInputPrice: 0.15,
    batchInputPrice: 1.50,
    batchOutputPrice: 7.50,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "implicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "Google",
    model: "Gemini 4 Hydrogen",
    providerModelId: "gemini-4-hydrogen",
    tier: "smallest",
    inputPrice: 1.50,
    outputPrice: 7.50,
    cachedInputPrice: 0.075,
    batchInputPrice: 0.75,
    batchOutputPrice: 3.75,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "implicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },

  // =====================================================
  // MISTRAL
  // =====================================================

  {
    provider: "Mistral",
    model: "Mistral Large 4",
    providerModelId: "mistral-large-4",
    tier: "flagship",
    inputPrice: 0.70,
    outputPrice: 2.10,
    cachedInputPrice: 0.07,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: false,
    batchCacheStacking: false,
  },
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    providerModelId: "mistral-small-4",
    tier: "mid-tier",
    inputPrice: 0.15,
    outputPrice: 0.60,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: false,
    supportsBatch: false,
    batchCacheStacking: false,
  },
  {
    provider: "Mistral",
    model: "Mistral 5 Nano",
    providerModelId: "mistral-5-nano",
    tier: "smallest",
    inputPrice: 0.105,
    outputPrice: 0.30,
    cachedInputPrice: 0.0125,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: false,
    batchCacheStacking: false,
  },

  // =====================================================
  // DEEPSEEK
  // Prices below use PEAK rates.
  // =====================================================

  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    providerModelId: "deepseek-v4-pro",
    tier: "flagship",
    inputPrice: 1.32,
    outputPrice: 3.96,
    cachedInputPrice: 0.044,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: false,
    batchCacheStacking: false,
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    providerModelId: "deepseek-flash",
    tier: "smallest",
    inputPrice: 0.30,
    outputPrice: 1.20,
    cachedInputPrice: 0.006,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: false,
    batchCacheStacking: false,
  },

  // =====================================================
  // GROQ - HOSTED OPEN-WEIGHT MODELS
  // =====================================================

  {
    provider: "Groq",
    model: "GPT-OSS 120B",
    providerModelId: "openai/gpt-oss-120b",
    tier: "flagship",
    inputPrice: 0.33,
    outputPrice: 0.71,
    cachedInputPrice: 0.17,
    batchInputPrice: 0.165,
    batchOutputPrice: 0.355,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
  {
    provider: "Groq",
    model: "GPT-OSS 20B",
    providerModelId: "openai/gpt-oss-20b",
    tier: "smallest",
    inputPrice: 0.17,
    outputPrice: 0.36,
    cachedInputPrice: 0.09,
    batchInputPrice: 0.085,
    batchOutputPrice: 0.18,
    sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    verifiedAt: "2026-12-26",
    supportsCaching: true,
    cacheMode: "explicit",
    supportsBatch: true,
    batchCacheStacking: false,
  },
];

// Get the selected provider/model pricing.
export function getModelPrice(
  provider: string,
  model: string
) {
  return modelPricing.find(
    (item) =>
      item.provider === provider &&
      item.model === model
  );
}

// Get models belonging to one provider.
export function getModelsByProvider(
  provider: string
) {
  return modelPricing.filter(
    (item) => item.provider === provider
  );
}

// Get unique provider names.
export function getProviders() {
  return [
    ...new Set(
      modelPricing.map((item) => item.provider)
    ),
  ];
}
