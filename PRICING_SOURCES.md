# PRICING SOURCES

## TokenWise – LLM Cost Optimizer

### 1. Purpose

TokenWise uses model pricing information to estimate monthly LLM API costs. Provider pricing can change, so the figures configured in the application should be treated as estimates until verified against current official pricing pages.

### 2. Official Provider Pricing References

The following official pages should be used to verify model pricing:

**OpenAI**
- Pricing: https://openai.com/api/pricing/

**Anthropic**
- Pricing: https://www.anthropic.com/pricing

**Google Gemini**
- Pricing: https://ai.google.dev/gemini-api/docs/pricing

**Mistral AI**
- Pricing: https://mistral.ai/pricing

**DeepSeek**
- Pricing: https://api-docs.deepseek.com/quick_start/pricing

**Groq**
- Pricing: https://groq.com/pricing/

### 3. Pricing Units

The application represents token prices in USD per one million tokens.

The basic calculation is:

Monthly Input Cost = (Monthly Input Tokens / 1,000,000) × Input Price

Monthly Output Cost = (Monthly Output Tokens / 1,000,000) × Output Price

Monthly Base Cost = Monthly Input Cost + Monthly Output Cost

### 4. Additional Pricing Considerations

- Input and output tokens may have different prices.
- Some providers offer prompt caching with separate cached-input pricing.
- Some providers offer batch processing discounts.
- Availability and eligibility vary by model and provider.
- Pricing features should not be assumed to be available for every model.

### 5. Data Accuracy and Limitations

- Official provider pricing pages are the primary references.
- Pricing must be checked before being treated as current.
- The application configuration should include a source URL and verification date for each model.
- Prices may vary by region, service tier, context length, and usage conditions.
- TokenWise currently provides estimates based on its configured pricing data; it does not automatically guarantee live provider pricing.

### 6. Maintenance Plan

Pricing information should be reviewed regularly. When a provider changes its pricing, the corresponding model entry should be updated and the application should be tested again.

*Note: The links above are official pricing references, not proof that every configured model price has already been independently verified.*