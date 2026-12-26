
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { compareWorkloadCosts } from "@/lib/compareCosts";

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

type AuditedWorkload = {
  name: string;
  provider: string;
  model: string;
  monthlyCost: number;
  potentialSavings: number;
};

type AuditReport = {
  id: string;
  date: string;
  totalCost: number;
  totalSavings: number;
  workloadCount: number;
  workloads: AuditedWorkload[];
};

export default function ReportsPage() {
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [olderReportId, setOlderReportId] = useState("");
  const [newerReportId, setNewerReportId] = useState("");

  useEffect(() => {
    try {
      const savedReports = localStorage.getItem(
        "tokenwise-audit-reports"
      );

      if (savedReports) {
        const parsed = JSON.parse(savedReports);

        if (Array.isArray(parsed)) {
          setReports(parsed);

          if (parsed.length >= 2) {
            setNewerReportId(parsed[0].id);
            setOlderReportId(parsed[1].id);
          } else if (parsed.length === 1) {
            setNewerReportId(parsed[0].id);
          }
        }
      }
    } catch {
      console.error("Could not load audit reports.");
    }
  }, []);

  const formatMoney = (amount: number) =>
    "$" + Number(amount || 0).toFixed(2);

  // DOWNLOAD AUDIT REPORT AS PDF
  async function downloadAuditPDF(report: AuditReport) {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();

      doc.setFontSize(22);
      doc.setTextColor(100, 70, 220);
      doc.text("TokenWise - AI Workload Audit", 20, 20);

      doc.setFontSize(11);
      doc.setTextColor(80, 80, 80);

      doc.text(
        `Audit Date: ${new Date(report.date).toLocaleString()}`,
        20,
        35
      );

      doc.setFontSize(13);
      doc.setTextColor(30, 30, 30);

      doc.text(
        `Total Monthly Cost: ${formatMoney(report.totalCost)}`,
        20,
        50
      );

      doc.text(
        `Potential Savings: ${formatMoney(report.totalSavings)}`,
        20,
        60
      );

      doc.text(
        `Total Workloads: ${report.workloadCount}`,
        20,
        70
      );

      doc.setFontSize(15);
      doc.text("Audited Workloads", 20, 90);

      let y = 102;

      report.workloads.forEach((workload, index) => {
        if (y > 260) {
          doc.addPage();
          y = 20;
        }

        doc.setFontSize(11);
        doc.setTextColor(100, 70, 220);

        doc.text(`${index + 1}. ${workload.name}`, 20, y);

        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);

        doc.text(
          `Provider: ${workload.provider} | Model: ${workload.model}`,
          25,
          y + 7
        );

        doc.text(
          `Monthly Cost: ${formatMoney(workload.monthlyCost)}`,
          25,
          y + 14
        );

        doc.text(
          `Potential Savings: ${formatMoney(workload.potentialSavings)}`,
          25,
          y + 21
        );

        y += 32;
      });

      doc.save(`TokenWise-Audit-${report.id}.pdf`);
    } catch (error) {
      console.error("PDF download failed:", error);
      setMessage("Could not generate PDF. Please try again.");
    }
  }

  // RUN A FRESH AUDIT AND SAVE TO SUPABASE
  async function handleReAudit() {
    setMessage("");
    setLoading(true);

    try {
      const savedData = localStorage.getItem("tokenwise-workload");

      if (!savedData) {
        setMessage("No saved workloads found. Add a workload first.");
        return;
      }

      const parsedData = JSON.parse(savedData);
      const workloads: Workload[] = parsedData.workloads;

      if (!Array.isArray(workloads) || workloads.length === 0) {
        setMessage("No workloads available. Add a workload first.");
        return;
      }

      const auditedWorkloads = workloads.map((workload) => {
        const comparison = compareWorkloadCosts(workload);

        return {
          name: workload.name,
          provider: workload.provider,
          model: workload.model,
          monthlyCost: comparison.currentCost ?? 0,
          potentialSavings:
            comparison.alternatives[0]?.monthlySavings ?? 0,
        };
      });

      const newReport: AuditReport = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        totalCost: auditedWorkloads.reduce(
          (total, workload) => total + workload.monthlyCost,
          0
        ),
        totalSavings: auditedWorkloads.reduce(
          (total, workload) => total + workload.potentialSavings,
          0
        ),
        workloadCount: auditedWorkloads.length,
        workloads: auditedWorkloads,
      };

      // SEND REPORT TO SUPABASE
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newReport),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not save report to Supabase."
        );
      }

      if (!result.shareId) {
        throw new Error("Report saved without a share ID.");
      }

      // USE DATABASE SHARE ID
      const savedReport: AuditReport = {
        ...newReport,
        id: result.shareId,
      };

      // PRESERVE LOCAL REPORT HISTORY
      const existingReports = JSON.parse(
        localStorage.getItem("tokenwise-audit-reports") || "[]"
      );

      if (!Array.isArray(existingReports)) {
        throw new Error("Invalid audit report data.");
      }

      const updatedReports = [savedReport, ...existingReports];

      localStorage.setItem(
        "tokenwise-audit-reports",
        JSON.stringify(updatedReports)
      );

      // UPDATE PAGE
      setReports(updatedReports);
      setNewerReportId(savedReport.id);

      if (updatedReports.length >= 2) {
        setOlderReportId(updatedReports[1].id);
      }

      setMessage("Audit saved successfully to Supabase!");
    } catch (error) {
      console.error("Re-audit failed:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not complete the audit. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // GET SELECTED REPORTS
  const olderReport = reports.find(
    (report) => report.id === olderReportId
  );

  const newerReport = reports.find(
    (report) => report.id === newerReportId
  );

  // CALCULATE COMPARISON
  const costDifference =
    newerReport && olderReport
      ? newerReport.totalCost - olderReport.totalCost
      : 0;

  const savingsDifference =
    newerReport && olderReport
      ? newerReport.totalSavings - olderReport.totalSavings
      : 0;

  const workloadDifference =
    newerReport && olderReport
      ? newerReport.workloadCount - olderReport.workloadCount
      : 0;

  const olderWorkloads = olderReport?.workloads || [];
  const newerWorkloads = newerReport?.workloads || [];

  const olderWorkloadNames = new Set(
    olderWorkloads.map((workload) => workload.name)
  );

  const newerWorkloadNames = new Set(
    newerWorkloads.map((workload) => workload.name)
  );

  const addedWorkloads = newerWorkloads.filter(
    (workload) => !olderWorkloadNames.has(workload.name)
  );

  const removedWorkloads = olderWorkloads.filter(
    (workload) => !newerWorkloadNames.has(workload.name)
  );

  const workloadChanges = newerWorkloads
    .filter((workload) => olderWorkloadNames.has(workload.name))
    .map((workload) => {
      const previous = olderWorkloads.find(
        (oldWorkload) => oldWorkload.name === workload.name
      );

      return {
        ...workload,
        previousCost: previous?.monthlyCost ?? 0,
        costChange:
          workload.monthlyCost - (previous?.monthlyCost ?? 0),
      };
    });

  return (
    <main className="min-h-screen bg-[#080d19] px-5 py-8 text-white md:px-10">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/dashboard"
              className="text-sm text-violet-400 hover:text-violet-300"
            >
              ← Back to Dashboard
            </Link>

            <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
              Workspace / Reports
            </p>

            <h1 className="mt-3 text-3xl font-bold md:text-4xl">
              Audit Reports<span className="text-violet-400">.</span>
            </h1>

            <p className="mt-3 text-sm text-slate-400">
              View saved AI workload cost audits and compare historical results.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-xl bg-violet-600 px-5 py-3 text-center text-sm font-bold text-white hover:bg-violet-500"
          >
            Open Dashboard →
          </Link>
        </div>

        {/* RE-AUDIT SECTION */}

        <section className="mt-8 rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-blue-500/5 p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
                Cost Re-Evaluation
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Run a Fresh Audit
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                Recalculate your currently saved workloads using available model pricing and save a new audit snapshot.
              </p>
            </div>

            <button
              onClick={handleReAudit}
              disabled={loading}
              className="shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Running Audit..." : "↻ Run New Audit"}
            </button>
          </div>

          {message && (
            <div className="mt-5 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
              {message}
            </div>
          )}
        </section>

        {/* SUMMARY CARDS */}

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">Saved Audits</p>
            <h2 className="mt-3 text-3xl font-bold">{reports.length}</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">Latest Audit</p>
            <h2 className="mt-3 text-lg font-bold">
              {reports.length > 0
                ? new Date(reports[0].date).toLocaleDateString()
                : "Not available"}
            </h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
            <p className="text-sm text-slate-400">
              Total Workloads Audited
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              {reports.reduce(
                (total, report) => total + report.workloadCount,
                0
              )}
            </h2>
          </div>
        </div>

        {/* BEFORE AND AFTER COMPARISON */}

        <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Historical Analysis
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Before & After Comparison
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Select two saved audits to understand how your workload costs have changed.
            </p>
          </div>

          {reports.length < 2 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#111827] p-8 text-center">
              <p className="text-lg font-semibold">
                More audit reports needed
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Save or run at least two audits to compare their results.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">

              {/* REPORT SELECTORS */}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Before Audit
                  </label>

                  <select
                    value={olderReportId}
                    onChange={(event) =>
                      setOlderReportId(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#0c1423] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  >
                    {reports.map((report) => (
                      <option key={report.id} value={report.id}>
                        {new Date(report.date).toLocaleString()} —{" "}
                        {formatMoney(report.totalCost)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    After Audit
                  </label>

                  <select
                    value={newerReportId}
                    onChange={(event) =>
                      setNewerReportId(event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#0c1423] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  >
                    {reports.map((report) => (
                      <option key={report.id} value={report.id}>
                        {new Date(report.date).toLocaleString()} —{" "}
                        {formatMoney(report.totalCost)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {olderReportId === newerReportId ? (
                <p className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
                  Select two different audit reports to see the comparison.
                </p>
              ) : olderReport && newerReport ? (
                <>
                  {/* COMPARISON SUMMARY */}

                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                      <p className="text-xs text-slate-400">
                        Monthly Cost Change
                      </p>

                      <h3 className={`mt-3 text-2xl font-bold ${
                        costDifference > 0
                          ? "text-red-400"
                          : costDifference < 0
                          ? "text-emerald-400"
                          : "text-white"
                      }`}>
                        {costDifference > 0 ? "+" : ""}
                        {formatMoney(costDifference)}
                      </h3>

                      <p className="mt-2 text-xs text-slate-500">
                        {costDifference > 0
                          ? "Estimated cost increased"
                          : costDifference < 0
                          ? "Estimated cost decreased"
                          : "No estimated cost change"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                      <p className="text-xs text-slate-400">
                        Potential Savings Change
                      </p>

                      <h3 className={`mt-3 text-2xl font-bold ${
                        savingsDifference > 0
                          ? "text-emerald-400"
                          : savingsDifference < 0
                          ? "text-amber-400"
                          : "text-white"
                      }`}>
                        {savingsDifference > 0 ? "+" : ""}
                        {formatMoney(savingsDifference)}
                      </h3>

                      <p className="mt-2 text-xs text-slate-500">
                        {savingsDifference > 0
                          ? "Potential savings increased"
                          : savingsDifference < 0
                          ? "Potential savings decreased"
                          : "No savings change"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                      <p className="text-xs text-slate-400">
                        Workload Count Change
                      </p>

                      <h3 className="mt-3 text-2xl font-bold text-white">
                        {workloadDifference > 0 ? "+" : ""}
                        {workloadDifference}
                      </h3>

                      <p className="mt-2 text-xs text-slate-500">
                        {addedWorkloads.length} added ·{" "}
                        {removedWorkloads.length} removed
                      </p>
                    </div>
                  </div>

                  {/* BEFORE AND AFTER TOTALS */}

                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#0c1423] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Before Audit
                      </p>

                      <p className="mt-3 text-2xl font-bold">
                        {formatMoney(olderReport.totalCost)}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {olderReport.workloadCount} workloads
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(olderReport.date).toLocaleString()}
                      </p>
                    </div>

                    <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                        After Audit
                      </p>

                      <p className="mt-3 text-2xl font-bold">
                        {formatMoney(newerReport.totalCost)}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {newerReport.workloadCount} workloads
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(newerReport.date).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* INDIVIDUAL WORKLOAD COMPARISON */}

                  <div className="mt-8">
                    <h3 className="text-lg font-bold">
                      Workload Cost Changes
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      Changes for workloads with matching names in both reports.
                    </p>

                    <div className="mt-4 space-y-3">
                      {workloadChanges.map((workload, index) => (
                        <div
                          key={`${workload.name}-${index}`}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#0c1423] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-semibold">
                              {workload.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {workload.provider} · {workload.model}
                            </p>
                          </div>

                          <div className="sm:text-right">
                            <p className="text-sm text-slate-300">
                              {formatMoney(workload.previousCost)}{" "}
                              <span className="text-slate-500">→</span>{" "}
                              {formatMoney(workload.monthlyCost)}
                            </p>

                            <p className={`mt-1 text-xs font-semibold ${
                              workload.costChange > 0
                                ? "text-red-400"
                                : workload.costChange < 0
                                ? "text-emerald-400"
                                : "text-slate-400"
                            }`}>
                              {workload.costChange > 0 ? "+" : ""}
                              {formatMoney(workload.costChange)}
                            </p>
                          </div>
                        </div>
                      ))}

                      {workloadChanges.length === 0 && (
                        <p className="rounded-xl border border-white/10 bg-[#0c1423] p-5 text-sm text-slate-400">
                          No matching workloads were found in both reports.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ADDED AND REMOVED WORKLOADS */}

                  <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <h3 className="text-sm font-bold text-emerald-400">
                        + Added Workloads ({addedWorkloads.length})
                      </h3>

                      <div className="mt-3 space-y-2">
                        {addedWorkloads.map((workload, index) => (
                          <div
                            key={`${workload.name}-${index}`}
                            className="rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4"
                          >
                            <p className="text-sm font-semibold">
                              {workload.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {workload.provider} · {workload.model}
                            </p>

                            <p className="mt-2 text-sm text-emerald-400">
                              {formatMoney(workload.monthlyCost)}
                            </p>
                          </div>
                        ))}

                        {addedWorkloads.length === 0 && (
                          <p className="text-xs text-slate-500">
                            No workloads added.
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-amber-400">
                        − Removed Workloads ({removedWorkloads.length})
                      </h3>

                      <div className="mt-3 space-y-2">
                        {removedWorkloads.map((workload, index) => (
                          <div
                            key={`${workload.name}-${index}`}
                            className="rounded-xl border border-amber-500/10 bg-amber-500/5 p-4"
                          >
                            <p className="text-sm font-semibold">
                              {workload.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {workload.provider} · {workload.model}
                            </p>

                            <p className="mt-2 text-sm text-amber-400">
                              {formatMoney(workload.monthlyCost)}
                            </p>
                          </div>
                        ))}

                        {removedWorkloads.length === 0 && (
                          <p className="text-xs text-slate-500">
                            No workloads removed.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-6 text-sm text-amber-400">
                  Please select two valid audit reports.
                </p>
              )}
            </div>
          )}
        </section>

        {/* AUDIT HISTORY */}

        <section className="mt-12">
          <h2 className="text-xl font-bold">
            Saved Audit History
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Each report represents a saved cost analysis at a particular time.
          </p>

          {reports.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-white/15 bg-[#111827] px-6 py-20 text-center">
              <div className="text-4xl">▤</div>

              <h3 className="mt-5 text-xl font-bold">
                No audit reports yet
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Run your first audit or save an audit from the dashboard to start building your report history.
              </p>

              <Link
                href="/dashboard"
                className="mt-7 inline-block rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold hover:bg-violet-500"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {reports.map((report, index) => (
                <div
                  key={report.id}
                  className="rounded-2xl border border-white/10 bg-[#111827] p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h3 className="text-lg font-bold">
                        AI Workload Audit
                      </h3>

                      <p className="mt-2 text-xs text-slate-500">
                        {new Date(report.date).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`h-fit w-fit rounded-full border px-3 py-2 text-xs ${
                          index === 0
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                            : "border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {index === 0 ? "Latest Audit" : "Saved Report"}
                      </span>

                      <button
                        onClick={() => downloadAuditPDF(report)}
                        className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-500"
                      >
                        ↓ Download PDF
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        Monthly Cost
                      </p>

                      <p className="mt-2 text-xl font-bold">
                        {formatMoney(report.totalCost)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Potential Savings
                      </p>

                      <p className="mt-2 text-xl font-bold text-emerald-400">
                        {formatMoney(report.totalSavings)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Workloads
                      </p>

                      <p className="mt-2 text-xl font-bold">
                        {report.workloadCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Audited Workloads
                    </p>

                    {report.workloads.map((workload, workloadIndex) => (
                      <div
                        key={workloadIndex}
                        className="flex flex-col justify-between gap-2 border-b border-white/5 py-3 sm:flex-row"
                      >
                        <div>
                          <p className="text-sm font-semibold">
                            {workload.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {workload.provider} · {workload.model}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-sm font-semibold">
                            {formatMoney(workload.monthlyCost)}
                          </p>

                          <p className="mt-1 text-xs text-emerald-400">
                            Potential savings:{" "}
                            {formatMoney(workload.potentialSavings)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="mt-12 border-t border-white/10 py-6 text-center text-xs text-slate-600">
          © 2026 TokenWise. AI Cost Intelligence.
        </footer>
      </div>
    </main>
  );
}
