# RETROSPECTIVE

## TokenWise – LLM Cost Optimizer

### 1. What went well?

Building TokenWise helped me understand how an application can turn workload information into useful cost estimates. I was able to develop the workload intake, cost calculation logic, dashboard, and report generation features. Integrating Supabase also helped me understand how application data can be stored persistently. Deploying the application through GitHub and Vercel gave me practical experience with the development-to-production workflow.

### 2. What were the biggest challenges?

One of the biggest challenges was connecting the different parts of the application. The frontend, calculation logic, API routes, and database needed to work together correctly. I also faced dependency and production build issues during deployment. Debugging these issues required checking error messages, reviewing code, and testing the application again.

### 3. What would I improve with more time?

I would add automated unit tests for the cost calculation engine and improve the accuracy of model pricing information using official provider sources. I would also implement natural-language workload intake, stronger input validation, and task-specific model benchmarks. These improvements would make the recommendations more reliable.

### 4. What did I learn?

I gained practical experience with Next.js, TypeScript, React, Supabase, Git, GitHub, and Vercel. I learned how to organize application logic, calculate estimated API costs, connect a database, generate PDF reports, and troubleshoot deployment problems. I also learned that cost optimization requires considering more than just the cheapest model, including quality requirements, caching, and batch processing.

### 5. What would I do differently?

I would start by breaking the assignment into smaller milestones and validating each feature before moving to the next. I would also create automated tests earlier, verify pricing sources before adding model data, and maintain a development log throughout the project. This would make debugging easier and help identify missing requirements sooner.

---

*This retrospective describes the development experience and improvements identified during the project.*