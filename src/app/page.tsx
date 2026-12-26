
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f7faf8] text-gray-900">

      {/* Navigation */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-green-700">
          TokenWise
        </h1>

        <Link
          href="/intake"
          className="rounded-lg bg-green-700 px-5 py-3 text-white hover:bg-green-800"
        >
          Get Started
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-5xl px-6 py-24 text-center">

        <p className="mb-4 font-semibold text-green-700">
          SMARTER AI SPENDING
        </p>

        <h2 className="text-4xl font-bold leading-tight md:text-6xl">
          Reduce Your LLM Costs.
          <span className="block text-green-700">
            Keep Your Performance.
          </span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
          Analyze your AI API usage, compare alternative models
          and discover how much you can save on your monthly
          LLM expenses.
        </p>

        <Link
          href="/intake"
          className="mt-8 inline-block rounded-lg bg-green-700 px-8 py-4 font-semibold text-white hover:bg-green-800"
        >
          Analyze My AI Costs →
        </Link>

        <p className="mt-4 text-sm text-gray-500">
          Free to use · No login required
        </p>

      </section>

      {/* Features */}
      <section className="bg-white px-6 py-20">

        <div className="mx-auto max-w-6xl">

          <h2 className="text-center text-3xl font-bold">
            What Can TokenWise Do?
          </h2>

          <p className="mt-3 text-center text-gray-600">
            Find practical ways to optimize your AI expenses.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            <div className="rounded-xl border p-6">
              <h3 className="text-xl font-bold text-green-700">
                Model Comparison
              </h3>
              <p className="mt-3 text-gray-600">
                Compare different AI models and find affordable
                alternatives for your workload.
              </p>
            </div>

            <div className="rounded-xl border p-6">
              <h3 className="text-xl font-bold text-green-700">
                Cost Optimization
              </h3>
              <p className="mt-3 text-gray-600">
                Calculate savings through prompt caching,
                batch processing and model routing.
              </p>
            </div>

            <div className="rounded-xl border p-6">
              <h3 className="text-xl font-bold text-green-700">
                Savings Report
              </h3>
              <p className="mt-3 text-gray-600">
                View your current spending, optimized costs
                and potential monthly and annual savings.
              </p>
            </div>

          </div>
        </div>

      </section>

      {/* How It Works */}
      <section className="px-6 py-20">

        <div className="mx-auto max-w-6xl">

          <h2 className="text-center text-3xl font-bold">
            How It Works
          </h2>

          <div className="mt-12 grid gap-8 md:grid-cols-3">

            <div className="text-center">
              <div className="text-4xl font-bold text-green-700">
                01
              </div>
              <h3 className="mt-4 text-xl font-bold">
                Enter Your Usage
              </h3>
              <p className="mt-3 text-gray-600">
                Provide your AI model, request volume and token usage.
              </p>
            </div>

            <div className="text-center">
              <div className="text-4xl font-bold text-green-700">
                02
              </div>
              <h3 className="mt-4 text-xl font-bold">
                Analyze Your Costs
              </h3>
              <p className="mt-3 text-gray-600">
                Compare model prices and optimization opportunities.
              </p>
            </div>

            <div className="text-center">
              <div className="text-4xl font-bold text-green-700">
                03
              </div>
              <h3 className="mt-4 text-xl font-bold">
                Discover Savings
              </h3>
              <p className="mt-3 text-gray-600">
                Get recommendations and a detailed savings report.
              </p>
            </div>

          </div>
        </div>

      </section>

      {/* Final Section */}
      <section className="bg-green-800 px-6 py-16 text-center text-white">

        <h2 className="text-3xl font-bold">
          Ready to Optimize Your AI Costs?
        </h2>

        <p className="mt-4 text-green-100">
          Start analyzing your LLM workload today.
        </p>

        <Link
          href="/intake"
          className="mt-7 inline-block rounded-lg bg-white px-8 py-4 font-semibold text-green-800 hover:bg-green-100"
        >
          Get Started →
        </Link>

      </section>

      {/* Footer */}
      <footer className="bg-white px-6 py-6 text-center text-sm text-gray-500">
        © 2026 TokenWise. LLM Cost Optimization Tool.
      </footer>

    </main>
  );
}
