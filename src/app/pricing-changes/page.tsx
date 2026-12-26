
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  detectPricingChanges,
  savePricingBaseline,
  type PricingChange,
} from "@/lib/pricingChanges";

export default function PricingChangesPage() {
  const [changes, setChanges] = useState<PricingChange[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  function checkChanges() {
    const result = detectPricingChanges();
    setChanges(result);
    setLoaded(true);
  }

  useEffect(() => {
    checkChanges();
  }, []);

  function updateBaseline() {
    savePricingBaseline();
    setChanges([]);
    setMessage("Current pricing saved as your new baseline.");
  }

  function formatPrice(price?: number) {
    if (price === undefined) return "Not available";

    return `$${price.toFixed(4)} / 1M tokens`;
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        <Link
          href="/dashboard"
          className="text-blue-400 hover:text-blue-300 text-sm"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-8 mb-8">
          <p className="text-blue-400 text-sm font-semibold uppercase tracking-wider">
            TokenWise Monitoring
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-2">
            Pricing Change Detection
          </h1>

          <p className="text-slate-400 mt-3">
            Compare current AI model pricing with your previously saved baseline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-sm">Total Changes</p>
            <h2 className="text-3xl font-bold mt-2">
              {loaded ? changes.length : "—"}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-sm">Price Increases</p>
            <h2 className="text-3xl font-bold text-red-400 mt-2">
              {changes.filter((c) => c.changeType === "increased").length}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-slate-400 text-sm">Price Decreases</p>
            <h2 className="text-3xl font-bold text-green-400 mt-2">
              {changes.filter((c) => c.changeType === "decreased").length}
            </h2>
          </div>

        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold">
            Pricing Monitoring
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            Check the pricing list for changes or save the current prices
            as a new comparison baseline.
          </p>

          <div className="flex flex-wrap gap-3 mt-5">
            <button
              onClick={checkChanges}
              className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg font-medium"
            >
              Check Pricing Changes
            </button>

            <button
              onClick={updateBaseline}
              className="bg-slate-700 hover:bg-slate-600 px-5 py-3 rounded-lg font-medium"
            >
              Save New Baseline
            </button>
          </div>

          {message && (
            <p className="text-green-400 text-sm mt-4">
              {message}
            </p>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-5">
            Detected Pricing Changes
          </h2>

          {!loaded ? (
            <p className="text-slate-400">
              Loading pricing information...
            </p>
          ) : changes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">✓</div>
              <h3 className="text-lg font-semibold">
                No pricing changes detected
              </h3>
              <p className="text-slate-400 text-sm mt-2">
                Your current pricing matches the saved baseline.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {changes.map((change, index) => (
                <div
                  key={`${change.provider}-${change.model}-${change.field}-${index}`}
                  className="border border-slate-800 rounded-lg p-4"
                >
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {change.model}
                      </h3>
                      <p className="text-slate-400 text-sm">
                        {change.provider} · {change.field}
                      </p>
                    </div>

                    <span
                      className={`text-sm font-semibold ${
                        change.changeType === "increased"
                          ? "text-red-400"
                          : change.changeType === "decreased"
                          ? "text-green-400"
                          : "text-blue-400"
                      }`}
                    >
                      {change.changeType.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-sm">
                    <div>
                      <p className="text-slate-500">Previous price</p>
                      <p className="mt-1">
                        {formatPrice(change.previousPrice)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">Current price</p>
                      <p className="mt-1">
                        {formatPrice(change.currentPrice)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-500 mt-6">
          Pricing comparisons use the values stored in your local pricing
          configuration. They do not fetch live provider pricing.
        </p>

      </div>
    </main>
  );
}
