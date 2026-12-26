# MODEL TIERS

## TokenWise – LLM Cost Optimizer

### 1. Purpose

TokenWise groups language models into three broad pricing and capability tiers. These tiers help users compare estimated costs while considering their quality requirements.

### 2. Tier Definitions

**Flagship**
- Generally designed for complex reasoning and demanding tasks.
- Suitable when the workload requires stronger model capabilities.
- Usually has a higher price than smaller models.

**Mid-Tier**
- Designed to balance capability and cost.
- Can be suitable for common business workloads.
- May offer a practical balance between quality and affordability.

**Smallest**
- Generally designed for simpler or high-volume workloads.
- Can reduce costs when the task does not require a more capable model.
- Should be evaluated carefully for quality and accuracy.

### 3. Quality Preferences in TokenWise

The application supports three quality preferences:

**Must Stay Frontier**
- Only flagship-tier models are eligible for comparison.

**Good Enough Is Fine**
- Flagship and mid-tier models are eligible.

**Cheapest That Works**
- All configured tiers are eligible.

### 4. Model Comparison Approach

TokenWise compares configured model prices and identifies lower-cost alternatives that meet the selected tier preference.

The comparison currently uses configured tier labels and pricing data. It does not use independently verified task-specific benchmark scores.

### 5. Important Limitations

- A model's tier is a broad classification, not a guarantee of quality.
- Different models may perform differently across coding, summarization, extraction, reasoning, and other tasks.
- A cheaper model is not automatically suitable for every workload.
- Model availability and pricing can change.
- Recommendations should be validated through workload-specific quality testing before production use.

### 6. Future Improvements

- Add verified model identifiers and official pricing references.
- Introduce task-specific benchmark data.
- Compare quality, latency, and cost together.
- Allow users to define minimum quality requirements.
- Update model tiers when provider capabilities change.

*TokenWise currently uses configured model tiers for cost comparison rather than claiming independently verified benchmark rankings.*