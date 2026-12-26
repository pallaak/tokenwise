
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Charts from "./Charts";
import { compareWorkloadCosts } from "@/lib/compareCosts";
import { calculateMonthlyCost } from "@/lib/calculateCost";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  cachePercentage: number;
  batchPercentage: number;
};

const formatMoney = (amount: number) => "$" + amount.toFixed(2);

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
        {eyebrow}
      </p>
      <h2 className="text-xl font-bold text-white md:text-2xl">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  subtitle,
  icon,
  color,
}: {
  label: string;
  value: string;
  subtitle: string;
  icon: string;
  color: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111827] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40">
      <div
        className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-3xl opacity-10 ${color}`}
      />

      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{label}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${color}`}>
          {icon}
        </div>
      </div>

      <h3 className="relative mt-5 break-words text-3xl font-bold text-white">
        {value}
      </h3>

      <p className="relative mt-2 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    try {
      const savedData = localStorage.getItem("tokenwise-workload");

      if (savedData) {
        const data = JSON.parse(savedData);

        if (Array.isArray(data.workloads)) {
          setWorkloads(data.workloads);
        }
      }
    } catch {
      console.error("Could not read saved workloads.");
    }

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d19] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />
          <p className="text-slate-400">Loading TokenWise...</p>
        </div>
      </main>
    );
  }

  const totalRequests = workloads.reduce(
    (total, item) => total + Number(item.requests || 0),
    0
  );

  const totalProviders = new Set(
    workloads.map((item) => item.provider)
  ).size;

  const totalTasks = new Set(
    workloads.map((item) => item.task)
  ).size;

  const results = workloads.map((item) => ({
    ...item,
    comparison: compareWorkloadCosts(item),
    costBreakdown: calculateMonthlyCost(item),
  }));

  const totalCost = results.reduce(
    (total, item) => total + (item.comparison.currentCost ?? 0),
    0
  );

  const totalPotentialSavings = results.reduce(
    (total, item) =>
      total + (item.comparison.alternatives[0]?.monthlySavings || 0),
    0
  );

  const totalInputCost = results.reduce(
    (total, item) => total + item.costBreakdown.inputCost,
    0
  );

  const totalOutputCost = results.reduce(
    (total, item) => total + item.costBreakdown.outputCost,
    0
  );

  const totalCacheSavings = results.reduce(
    (total, item) => total + item.costBreakdown.cacheSavings,
    0
  );

  const totalBatchSavings = results.reduce(
    (total, item) => total + item.costBreakdown.batchSavings,
    0
  );

  const chartWorkloads = results.map((item) => ({
    name: item.name,
    monthlyCost: item.comparison.currentCost ?? 0,
    cheaperCost:
      item.comparison.alternatives.length > 0
        ? item.comparison.alternatives[0].monthlyCost
        : null,
  }));

  // SAVE AUDIT REPORT
  function saveAuditReport() {
    if (workloads.length === 0) {
      setSaveMessage("Add a workload before saving an audit.");
      return;
    }

    const report = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      totalCost,
      totalSavings: totalPotentialSavings,
      workloadCount: workloads.length,
      workloads: results.map((item) => ({
        name: item.name,
        provider: item.provider,
        model: item.model,
        monthlyCost: item.comparison.currentCost ?? 0,
        potentialSavings:
          item.comparison.alternatives[0]?.monthlySavings ?? 0,
      })),
    };

    try {
      const existingReports = JSON.parse(
        localStorage.getItem("tokenwise-audit-reports") || "[]"
      );

      if (!Array.isArray(existingReports)) {
        throw new Error("Invalid report storage.");
      }

      const updatedReports = [report, ...existingReports];

      localStorage.setItem(
        "tokenwise-audit-reports",
        JSON.stringify(updatedReports)
      );

      setSaveMessage("Audit report saved successfully!");
    } catch {
      setSaveMessage("Could not save the audit report.");
    }
  }

  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}

        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-white/10 bg-[#0b1120] px-5 py-7 lg:flex">

          <Link href="/dashboard" className="flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 text-xl font-black">
              T
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Token<span className="text-violet-400">Wise</span>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">
                AI Cost Intelligence
              </p>
            </div>
          </Link>

          <div className="mt-12">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">
              Workspace
            </p>

            <nav className="mt-4 space-y-2">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-300"
              >
                <span>▦</span>
                Dashboard
                <span className="ml-auto h-2 w-2 rounded-full bg-violet-400" />
              </Link>

              <Link
                href="/intake"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <span>＋</span>
                Manage Workloads
              </Link>

              <Link
                href="/reports"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <span>▤</span>
                Audit Reports
              </Link>

              {/* NEW PRICING CHANGES LINK */}

              <Link
                href="/pricing-changes"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <span>↗</span>
                Pricing Changes
              </Link>
            </nav>
          </div>

          <div className="mt-10">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">
              Insights
            </p>

            <div className="mt-4 space-y-2">
              <a href="#analytics" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                ◷ Cost Analytics
              </a>

              <a href="#optimization" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                ✧ Optimization
              </a>

              <a href="#workloads" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
                ▤ Workload Reports
              </a>
            </div>
          </div>

          <div className="mt-auto rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-4">
            <p className="text-sm font-semibold text-violet-300">
              ✦ TokenWise Insights
            </p>

            <p className="mt-3 text-xs leading-5 text-slate-400">
              Monitor usage, compare model costs and discover opportunities to optimize expenses.
            </p>

            <Link
              href="/intake"
              className="mt-4 block rounded-lg bg-violet-500 px-3 py-2.5 text-center text-xs font-bold text-white hover:bg-violet-400"
            >
              Manage Workloads →
            </Link>
          </div>

          <p className="mt-6 text-center text-[10px] text-slate-600">
            TOKENWISE • AI COST INTELLIGENCE
          </p>
        </aside>

        {/* MAIN CONTENT */}

        <div className="min-w-0 flex-1">

          {/* HEADER */}

          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080d19]/90 px-5 py-4 backdrop-blur-xl md:px-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Link href="/dashboard" className="text-lg font-bold lg:hidden">
                  Token<span className="text-violet-400">Wise</span>
                </Link>

                <p className="hidden text-xs text-slate-500 lg:block">
                  Workspace / <span className="text-violet-300">Dashboard</span>
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  AI workload monitoring and cost intelligence
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 sm:flex">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-xs text-emerald-300">
                    Dashboard Active
                  </span>
                </div>

                <Link
                  href="/intake"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:brightness-110 sm:text-sm"
                >
                  + Add Workload
                </Link>
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-8 md:py-10">

            {/* INTRODUCTION */}

            <section className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-violet-400">
                  Overview
                </p>

                <h1 className="text-3xl font-bold md:text-4xl">
                  Dashboard<span className="text-violet-400">.</span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                  Track your AI workloads, monitor estimated spending and discover smarter ways to optimize model costs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={saveAuditReport}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
                >
                  ↓ Save Audit Report
                </button>

                <Link
                  href="/reports"
                  className="rounded-xl border border-white/10 bg-[#111827] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-violet-500/40 hover:text-white"
                >
                  View Reports →
                </Link>
              </div>
            </section>

            {saveMessage && (
              <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                {saveMessage}
              </div>
            )}

            {workloads.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#111827] px-6 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-3xl text-violet-300">
                  ▦
                </div>

                <h2 className="mt-6 text-2xl font-bold">
                  No workloads yet
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Add your first AI workload to start monitoring costs.
                </p>

                <Link
                  href="/intake"
                  className="mt-7 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white hover:bg-violet-500"
                >
                  + Add Your First Workload
                </Link>
              </div>
            ) : (
              <>

                {/* KPI CARDS */}

                <SectionTitle
                  eyebrow="Performance Snapshot"
                  title="Your workspace at a glance"
                  description="A quick overview of your current AI workload activity."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    label="Total Workloads"
                    value={String(workloads.length)}
                    subtitle="Configured AI workloads"
                    icon="▦"
                    color="bg-violet-500/15 text-violet-300"
                  />

                  <MetricCard
                    label="Monthly Requests"
                    value={totalRequests.toLocaleString()}
                    subtitle="Estimated monthly activity"
                    icon="↗"
                    color="bg-blue-500/15 text-blue-300"
                  />

                  <MetricCard
                    label="AI Providers"
                    value={String(totalProviders)}
                    subtitle="Unique providers in use"
                    icon="◈"
                    color="bg-cyan-500/15 text-cyan-300"
                  />

                  <MetricCard
                    label="Task Categories"
                    value={String(totalTasks)}
                    subtitle="Different workload types"
                    icon="✧"
                    color="bg-fuchsia-500/15 text-fuchsia-300"
                  />
                </div>

                {/* FINANCIAL OVERVIEW */}

                <div className="mt-9 grid grid-cols-1 gap-5 xl:grid-cols-2">

                  <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#25204b] via-[#171a39] to-[#111827] p-7">
                    <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

                    <div className="relative">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-violet-200">
                          Estimated Monthly Cost
                        </p>
                        <span className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-lg">
                          $
                        </span>
                      </div>

                      <h2 className="mt-7 break-words text-4xl font-bold md:text-5xl">
                        {formatMoney(totalCost)}
                      </h2>

                      <p className="mt-3 text-xs text-slate-400">
                        Based on available reference model pricing
                      </p>

                      <div className="mt-7 h-px bg-white/10" />

                      <p className="mt-5 text-xs text-violet-200">
                        CURRENT ESTIMATED SPENDING
                      </p>
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#103a35] via-[#102c31] to-[#111827] p-7">
                    <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl" />

                    <div className="relative">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-emerald-200">
                          Potential Monthly Savings
                        </p>
                        <span className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-lg">
                          ✧
                        </span>
                      </div>

                      <h2 className="mt-7 break-words text-4xl font-bold text-emerald-300 md:text-5xl">
                        {formatMoney(totalPotentialSavings)}
                      </h2>

                      <p className="mt-3 text-xs text-slate-400">
                        Estimated savings from cheaper listed alternatives
                      </p>

                      <div className="mt-7 h-px bg-white/10" />

                      <p className="mt-5 text-xs text-emerald-200">
                        MODEL OPTIMIZATION OPPORTUNITY
                      </p>
                    </div>
                  </div>
                </div>

                {/* COST BREAKDOWN */}

                <section className="mt-12">
                  <SectionTitle
                    eyebrow="Financial Analysis"
                    title="Detailed cost breakdown"
                    description="Understand how your AI model usage contributes to total spending."
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: "Input Token Cost",
                        value: totalInputCost,
                        color: "border-blue-500/20",
                        dot: "bg-blue-400",
                      },
                      {
                        label: "Output Token Cost",
                        value: totalOutputCost,
                        color: "border-violet-500/20",
                        dot: "bg-violet-400",
                      },
                      {
                        label: "Cache Savings",
                        value: totalCacheSavings,
                        color: "border-emerald-500/20",
                        dot: "bg-emerald-400",
                      },
                      {
                        label: "Batch Savings",
                        value: totalBatchSavings,
                        color: "border-cyan-500/20",
                        dot: "bg-cyan-400",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`rounded-2xl border ${item.color} bg-[#111827] p-5 transition hover:bg-[#151e30]`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                          <p className="text-xs text-slate-400">
                            {item.label}
                          </p>
                        </div>

                        <p className="mt-5 break-words text-2xl font-bold text-white">
                          {formatMoney(item.value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* CHARTS */}

                <section id="analytics" className="mt-12 scroll-mt-24">
                  <SectionTitle
                    eyebrow="Visual Analytics"
                    title="Cost analytics"
                    description="Explore the relationship between token spending and workload-level model costs."
                  />

                  <div className="rounded-3xl border border-white/10 bg-[#111827] p-4 md:p-7">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-white">
                          AI Spending Overview
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Input, output and workload cost comparison
                        </p>
                      </div>

                      <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold uppercase text-violet-300">
                        Saved Data
                      </span>
                    </div>

                    <Charts
                      inputCost={totalInputCost}
                      outputCost={totalOutputCost}
                      workloads={chartWorkloads}
                    />
                  </div>
                </section>

                {/* OPTIMIZATION INSIGHTS */}

                <section id="optimization" className="mt-12 scroll-mt-24">
                  <SectionTitle
                    eyebrow="Smart Recommendations"
                    title="Optimization insights"
                    description="Explore practical opportunities to improve AI workload cost efficiency."
                  />

                  <div className="space-y-5">
                    {results.map((item) => (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition hover:border-violet-500/30"
                      >
                        <div className="flex flex-col justify-between gap-3 border-b border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center">
                          <div>
                            <h3 className="text-lg font-bold text-white">
                              {item.name}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                              {item.provider} · {item.model} · {item.task}
                            </p>
                          </div>

                          <span className="w-fit rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold uppercase text-violet-300">
                            Workload Insight
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-3">

                          <div className="rounded-xl border border-blue-500/15 bg-blue-500/5 p-4">
                            <h4 className="text-sm font-semibold text-blue-300">
                              ◈ Caching Optimization
                            </h4>

                            <p className="mt-3 text-xs leading-6 text-slate-400">
                              {item.cachePercentage > 0
                                ? `Your workload uses ${item.cachePercentage}% repeated input tokens. Estimated caching savings are ${formatMoney(item.costBreakdown.cacheSavings)} per month.`
                                : "Consider provider-supported prompt caching for repeated instructions or context."}
                            </p>
                          </div>

                          <div className="rounded-xl border border-violet-500/15 bg-violet-500/5 p-4">
                            <h4 className="text-sm font-semibold text-violet-300">
                              ◷ Batch Processing
                            </h4>

                            <p className="mt-3 text-xs leading-6 text-slate-400">
                              {item.batchPercentage > 0
                                ? `${item.batchPercentage}% of requests are marked as batch eligible. Estimated batch savings are ${formatMoney(item.costBreakdown.batchSavings)} per month.`
                                : "Consider batch processing for tasks that do not require immediate responses."}
                            </p>
                          </div>

                          <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                            <h4 className="text-sm font-semibold text-emerald-300">
                              ✧ Model Optimization
                            </h4>

                            <p className="mt-3 text-xs leading-6 text-slate-400">
                              {item.comparison.alternatives.length > 0
                                ? `${item.comparison.alternatives[0].model} from ${item.comparison.alternatives[0].provider} is a lower-cost alternative. Estimated monthly savings: ${formatMoney(item.comparison.alternatives[0].monthlySavings)}. Test output quality before switching.`
                                : "No cheaper model alternative was identified in the available pricing database."}
                            </p>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>

                  {/* OPTIMIZATION SUMMARY */}

                  <div className="mt-6 overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-cyan-500/5 p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                          Optimization Opportunity
                        </p>

                        <h3 className="mt-2 text-xl font-bold text-white">
                          Potential savings identified
                        </h3>

                        <p className="mt-2 max-w-xl text-xs leading-5 text-slate-400">
                          Estimated opportunities through cheaper listed model alternatives. Caching and batch savings are shown separately and may overlap.
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-3xl font-bold text-emerald-300">
                          {formatMoney(totalPotentialSavings)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Estimated monthly savings
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* WORKLOAD TABLE */}

                <section id="workloads" className="mt-12 scroll-mt-24">
                  <SectionTitle
                    eyebrow="Workload Reporting"
                    title="Workload cost breakdown"
                    description="Review the estimated spending associated with each configured workload."
                  />

                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[750px] text-left">
                        <thead className="border-b border-white/10 bg-white/[0.03]">
                          <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="px-5 py-4">Workload</th>
                            <th className="px-5 py-4">Current Model</th>
                            <th className="px-5 py-4">Input Cost</th>
                            <th className="px-5 py-4">Output Cost</th>
                            <th className="px-5 py-4">Monthly Cost</th>
                          </tr>
                        </thead>

                        <tbody>
                          {results.map((item) => (
                            <tr
                              key={item.id}
                              className="border-b border-white/5 transition hover:bg-white/[0.03]"
                            >
                              <td className="px-5 py-5">
                                <p className="font-semibold text-white">
                                  {item.name}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  {item.task}
                                </p>
                              </td>

                              <td className="px-5 py-5">
                                <p className="text-sm text-slate-300">
                                  {item.model}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  {item.provider}
                                </p>
                              </td>

                              <td className="px-5 py-5 text-sm text-slate-300">
                                {item.costBreakdown.error
                                  ? "Unavailable"
                                  : formatMoney(item.costBreakdown.inputCost)}
                              </td>

                              <td className="px-5 py-5 text-sm text-slate-300">
                                {item.costBreakdown.error
                                  ? "Unavailable"
                                  : formatMoney(item.costBreakdown.outputCost)}
                              </td>

                              <td className="px-5 py-5 text-sm font-bold text-white">
                                {item.comparison.currentCost === null
                                  ? "Pricing unavailable"
                                  : formatMoney(item.comparison.currentCost)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="border-t border-white/5 px-5 py-4">
                      <p className="text-xs text-slate-500">
                        Showing {results.length} configured workloads
                      </p>
                    </div>
                  </div>
                </section>

                {/* CHEAPER MODEL RECOMMENDATIONS */}

                <section className="mt-12">
                  <SectionTitle
                    eyebrow="Model Comparison"
                    title="Cheaper model recommendations"
                    description="Compare alternative models and their estimated monthly savings."
                  />

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {results.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-white/10 bg-[#111827] p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-white">
                              {item.name}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                              Current: {item.model}
                            </p>
                          </div>

                          <span className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold text-violet-300">
                            ALTERNATIVES
                          </span>
                        </div>

                        {item.comparison.error ? (
                          <p className="mt-5 text-sm text-amber-400">
                            {item.comparison.error}
                          </p>
                        ) : item.comparison.alternatives.length === 0 ? (
                          <p className="mt-5 text-sm text-slate-400">
                            No cheaper alternative found.
                          </p>
                        ) : (
                          <div className="mt-5 space-y-3">
                            {item.comparison.alternatives.map((alternative) => (
                              <div
                                key={alternative.provider + alternative.model}
                                className="rounded-xl border border-white/10 bg-[#0c1423] p-4"
                              >
                                <p className="font-semibold text-white">
                                  {alternative.model}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {alternative.provider}
                                </p>

                                <div className="mt-4 grid grid-cols-2 gap-3">
                                  <div>
                                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                      Monthly Cost
                                    </p>
                                    <p className="mt-1 text-sm font-bold text-white">
                                      {formatMoney(alternative.monthlyCost)}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                      Monthly Savings
                                    </p>
                                    <p className="mt-1 text-sm font-bold text-emerald-400">
                                      {formatMoney(alternative.monthlySavings)}
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-3 border-t border-white/10 pt-3">
                                  <p className="text-xs text-emerald-400">
                                    Annual Savings: {formatMoney(alternative.annualSavings)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* DISCLAIMER */}

                <div className="mt-12 rounded-2xl border border-white/10 bg-[#111827]/70 p-5">
                  <div className="flex items-start gap-3">
                    <span className="text-amber-400">ⓘ</span>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-300">
                        Pricing and Estimation Disclaimer
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-slate-500">
                        Costs are estimates based on the reference pricing database. Actual API charges may vary. Model quality, caching availability and batch support should be verified before making changes. Potential savings from different optimization methods may overlap.
                      </p>
                    </div>
                  </div>
                </div>

              </>
            )}

            {/* FOOTER */}

            <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-xs text-slate-600 sm:flex-row">
              <p>© 2026 TokenWise. AI Cost Intelligence Dashboard.</p>
              <p>Built for smarter AI workload management.</p>
            </footer>

          </div>
        </div>
      </div>
    </main>
  );
}
