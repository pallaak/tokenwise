# PROMPTS

## TokenWise – LLM Cost Optimizer

### 1. Purpose

This document describes the planned natural-language workload intake feature and the prompt design for extracting structured workload information.

### 2. Example User Input

"I run a customer support chatbot with around 50,000 requests per month. Each request uses approximately 1,500 input tokens and 300 output tokens. I prefer a cost-effective model as long as the responses remain useful."

### 3. Workload Extraction Prompt

The following is a proposed prompt for an LLM-powered intake feature:

```text
You are a workload extraction assistant for TokenWise.

Read the user's description of their LLM usage and extract
the workload information into structured JSON.

Extract these fields where available:
- workload name
- provider
- model
- monthly requests
- average input tokens
- average output tokens
- task type
- quality preference
- repeated input prefix share
- batch-eligible request share

Allowed task types:
- chat
- classification/extraction
- summarisation
- code generation
- RAG/Q&A
- agentic/multi-step

Allowed quality preferences:
- must stay frontier
- good enough is fine
- cheapest that works

Rules:
- Do not invent missing values.
- Use null for information that is not provided.
- Do not assume a provider or model.
- Return valid JSON only.
- Keep numeric values non-negative.
```

### 4. Expected JSON Structure

```json
{
  "workloads": [
    {
      "name": "Customer Support",
      "provider": null,
      "model": null,
      "requests": 50000,
      "inputTokens": 1500,
      "outputTokens": 300,
      "task": "chat",
      "quality": "good enough is fine",
      "cachePercentage": null,
      "batchPercentage": null
    }
  ]
}
```

### 5. Validation Requirements

Before extracted information is used:
- Validate the JSON structure.
- Check required numeric fields.
- Reject negative values.
- Validate percentage ranges.
- Confirm task and quality values match supported options.
- Allow users to review and edit extracted information.

### 6. Current Implementation Status

The current TokenWise intake page uses a manual form for entering workload information. The natural-language LLM extraction workflow described above is a proposed enhancement and is not yet confirmed as implemented.

### 7. Future Improvements

- Add an LLM API integration for natural-language extraction.
- Validate model output using a schema.
- Display extracted values for user review.
- Provide a manual fallback if AI extraction fails.
- Add prompt evaluation tests for incomplete and ambiguous descriptions.