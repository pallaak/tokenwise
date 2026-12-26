# TESTS

## TokenWise – LLM Cost Optimizer

This document records the current testing status of the application. Only tests actually performed are marked as passed.

## 1. Manual Application Checks

**Test 1: Production Home Page**
- Expected: Home page loads successfully.
- Status: PASSED

**Test 2: Workload Intake**
- Expected: Intake form accepts valid workload details.
- Status: PASSED

**Test 3: Dashboard**
- Expected: Dashboard displays cost calculations.
- Status: PASSED

**Test 4: Reports Page**
- Expected: Reports page opens successfully.
- Status: PASSED

**Test 5: PDF Download**
- Expected: PDF report downloads.
- Status: PASSED

**Test 6: Save Report**
- Expected: Report is saved to Supabase.
- Status: PASSED

**Test 7: Report Persistence**
- Expected: Saved report remains available after refreshing.
- Status: PASSED

## 2. Cost Engine Tests to Add

The following automated tests still need to be implemented and executed:

1. Input cost calculation using input tokens and input price.
2. Output cost calculation using output tokens and output price.
3. Combined monthly cost calculation.
4. Cache savings calculation when caching is supported.
5. Batch savings calculation when batch pricing is supported.
6. No double-counting of cache and batch savings.
7. Validation of negative token counts and invalid percentages.
8. Model comparison respects the selected quality tier.

## 3. Intake Validation Tests to Add

1. Reject missing or invalid workload values.
2. Confirm valid workload data can be saved and restored from browser local storage.

## 4. Current Testing Limitations

- Manual production checks listed above were performed.
- Automated tests listed as "to add" have not been confirmed as implemented or executed.
- Model recommendations use configured model tiers, not verified task-specific benchmark results.
- Pricing accuracy depends on the model pricing data configured in the application.

## 5. Next Testing Steps

- Add automated unit tests for cost calculation functions.
- Test edge cases for caching and batch pricing.
- Test invalid input handling.
- Repeat production checks after code changes.