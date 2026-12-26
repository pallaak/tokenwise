# UNIT ECONOMICS

## TokenWise – LLM Cost Optimizer

### 1. Overview

Unit economics helps evaluate the costs and revenue associated with serving one customer. For TokenWise, the main considerations include infrastructure, database usage, application maintenance, and any future AI API expenses.

TokenWise is currently a deployed prototype. The figures below are planning assumptions, not measured operating costs or actual revenue.

### 2. Main Cost Components

**Hosting**
- The application is deployed using Vercel.
- Hosting costs depend on the selected plan and actual usage.

**Database**
- Supabase is used for persistent report storage.
- Costs depend on database size, requests, and plan limits.

**LLM API Usage**
- The current manual workload intake does not require an LLM API call.
- If AI-powered natural-language extraction is introduced, API usage will create an additional variable cost.

**Development and Maintenance**
- Time is required to update provider pricing, maintain model information, fix issues, and improve features.

### 3. Potential Revenue Model

Possible future revenue sources include:

- Monthly subscriptions for advanced features.
- Team plans for shared reporting.
- Enterprise plans for centralized cost analysis.
- Additional monitoring and pricing alert features.

These are proposed revenue opportunities. TokenWise does not currently report actual subscription revenue.

### 4. Illustrative Monthly Scenario

The following is an example for planning purposes only.

Assume:
- 100 paying customers.
- Monthly subscription price: $10 per customer.
- Illustrative monthly operating expenses: $250.

Estimated revenue:

100 × $10 = $1,000 per month.

Illustrative operating result before other expenses:

$1,000 − $250 = $750 per month.

This scenario is hypothetical and is not based on actual customers or measured expenses.

### 5. Important Business Metrics

- Monthly Recurring Revenue (MRR): Total recurring subscription revenue.
- Customer Acquisition Cost (CAC): Average cost of acquiring one paying customer.
- Customer Lifetime Value (LTV): Expected revenue generated over a customer's lifetime.
- Gross Margin: Revenue remaining after direct service delivery costs.
- Churn Rate: Percentage of customers who stop subscribing.
- Infrastructure Cost per Customer: Average hosting and database cost per customer.

### 6. Cost Control Strategy

- Monitor hosting and database usage.
- Keep the manual cost calculation engine independent of paid LLM API calls.
- Introduce API usage limits if AI extraction is added.
- Track infrastructure expenses as user activity increases.
- Review subscription pricing against actual service costs.

### 7. Future Improvements

Once real users and operating data are available, TokenWise should measure actual acquisition costs, infrastructure costs, retention, and subscription revenue.

*All numerical business scenarios in this document are illustrative, not actual financial results.*
