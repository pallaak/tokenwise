# TokenWise — System Architecture

## 1. Project Overview

TokenWise is an LLM Cost Optimizer designed to help teams understand their monthly Large Language Model (LLM) expenses and identify potential cost-saving opportunities.

The application allows users to enter workload information, calculate estimated model costs, compare alternative models, and save audit reports.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes |
| Database | Supabase |
| Cost Calculation | TypeScript |
| Workload Persistence | Browser Local Storage |
| Version Control | Git and GitHub |
| Deployment | Vercel |

## 3. Application Architecture

The application follows a modular architecture.

### Frontend Layer

The frontend provides the main user interface:

- Home page: Introduces TokenWise and its purpose.
- Intake page: Collects workload details from users.
- Dashboard: Displays estimated costs and optimization opportunities.
- Pricing Changes page: Displays model pricing information and updates.
- Reports page: Displays saved audit reports and supports report downloads.

### Cost Calculation Layer

The cost calculation logic is maintained in reusable TypeScript modules.

- `calculateCost.ts`: Calculates estimated monthly input and output token costs, cache savings, and batch savings.
- `compareCosts.ts`: Compares workload costs across eligible model tiers and identifies lower-cost alternatives.
- `pricing.ts`: Stores model pricing information and pricing-related metadata.
- `pricingChanges.ts`: Handles pricing-change information.

### Backend Layer

Next.js API routes handle server-side operations.

- `src/app/api/reports/route.ts`: Handles report-related API requests.
- `src/lib/supabaseServer.ts`: Provides the server-side Supabase connection.

### Database Layer

Supabase is used to store audit reports so that saved reports can be retrieved independently of browser Local Storage.

Workload information entered through the intake form is currently persisted in browser Local Storage.

## 4. Data Flow

1. The user enters workload information through the intake form.
2. The application validates and saves the workload information in browser Local Storage.
3. The dashboard reads the saved workloads.
4. The cost calculation module estimates monthly expenses.
5. The comparison module evaluates eligible alternative models.
6. The dashboard presents cost estimates and potential savings.
7. Users can save audit reports through the backend API.
8. The backend communicates with Supabase to store and retrieve report information.

## 5. Cost Calculation Approach

TokenWise calculates estimated model costs using token consumption and pricing per one million tokens.

The basic calculation is:

**Input Cost**

(Input Tokens × Input Price) / 1,000,000

**Output Cost**

(Output Tokens × Output Price) / 1,000,000

Additional calculations account for supported prompt caching and batch processing discounts.

The results are estimates based on entered workload assumptions and the pricing data available in the application.

## 6. Security and Configuration

- Environment variables are used for Supabase configuration.
- Supabase secret credentials are kept server-side.
- Environment files are excluded from Git using `.gitignore`.
- Database operations are handled through server-side code.
- The application is deployed through Vercel.
- GitHub is used for source control and deployment integration.

## 7. Deployment Architecture

The source code is maintained in the GitHub repository:

https://github.com/pallaak/tokenwise

Vercel builds and hosts the Next.js application. GitHub pushes to the connected main branch trigger deployment updates.

Supabase provides persistent storage for audit reports.

## 8. Current Limitations

- Workload information is stored in browser Local Storage rather than a centralized workload database.
- Cost estimates depend on the accuracy and freshness of the pricing catalogue.
- Cache savings depend on the assumed cache-hit percentage.
- Model comparisons use configured model tiers and are not a substitute for task-specific benchmark testing.
- The application currently provides estimated savings rather than guaranteed production savings.

## 9. Future Improvements

- Add validated AI-powered natural-language workload extraction.
- Introduce centralized workload storage and user accounts.
- Add automated official-provider pricing synchronization.
- Improve task-specific model recommendations using benchmark data.
- Add usage analytics and cost alerts.
- Introduce more comprehensive automated testing.