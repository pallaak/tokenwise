
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { modelPricing } from "@/lib/pricing";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  cachePercentage: number;
  batchPercentage: number;
};

type SavedData = {
  description: string;
  workloads: Workload[];
};

const TASK_OPTIONS = [
  "chat",
  "classification/extraction",
  "summarisation",
  "code generation",
  "RAG/Q&A",
  "agentic/multi-step",
];

const QUALITY_OPTIONS = [
  "must stay frontier",
  "good enough is fine",
  "cheapest that works",
];

const modelOptions: Record<string, string[]> = {};

modelPricing.forEach((item) => {
  if (!modelOptions[item.provider]) {
    modelOptions[item.provider] = [];
  }

  if (!modelOptions[item.provider].includes(item.model)) {
    modelOptions[item.provider].push(item.model);
  }
});

const providers = Object.keys(modelOptions);

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#0b1424] px-4 py-3 text-sm font-medium text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-300";

const sectionClass =
  "rounded-2xl border border-slate-800 bg-[#111c2e] p-5 shadow-xl shadow-black/10 sm:p-7";

function createWorkload(id: number): Workload {
  const firstProvider = providers[0] || "OpenAI";
  const firstModel = modelOptions[firstProvider]?.[0] || "";

  return {
    id,
    name: `Workload ${id}`,
    provider: firstProvider,
    model: firstModel,
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "chat",
    quality: "good enough is fine",
    cachePercentage: 0,
    batchPercentage: 0,
  };
}

function isValidWorkload(value: unknown): value is Workload {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;

  const numericFields = [
    "id",
    "requests",
    "inputTokens",
    "outputTokens",
    "cachePercentage",
    "batchPercentage",
  ];

  if (
    numericFields.some(
      (field) =>
        typeof item[field] !== "number" ||
        !Number.isFinite(item[field]) ||
        (item[field] as number) < 0
    )
  ) {
    return false;
  }

  return (
    typeof item.name === "string" &&
    item.name.trim().length > 0 &&
    typeof item.provider === "string" &&
    providers.includes(item.provider) &&
    typeof item.model === "string" &&
    (modelOptions[item.provider] || []).includes(item.model) &&
    typeof item.task === "string" &&
    TASK_OPTIONS.includes(item.task) &&
    typeof item.quality === "string" &&
    QUALITY_OPTIONS.includes(item.quality) &&
    (item.cachePercentage as number) <= 100 &&
    (item.batchPercentage as number) <= 100
  );
}

export default function IntakePage() {
  const [description, setDescription] = useState("");
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload(1),
  ]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Restore the previously saved configuration.
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("tokenwise-workload");

      if (!savedData) return;

      const parsed = JSON.parse(savedData) as Partial<SavedData>;

      if (
        Array.isArray(parsed.workloads) &&
        parsed.workloads.length > 0
      ) {
        const validWorkloads = parsed.workloads.filter(isValidWorkload);

        if (validWorkloads.length > 0) {
          setWorkloads(validWorkloads);
        }
      }

      if (typeof parsed.description === "string") {
        setDescription(parsed.description.slice(0, 2000));
      }

      setSaved(true);
    } catch {
      setError("Previously saved data could not be loaded. You can enter it again.");
    }
  }, []);

  function updateWorkload(
    id: number,
    field: keyof Workload,
    value: string | number
  ) {
    setWorkloads((previous) =>
      previous.map((workload) => {
        if (workload.id !== id) return workload;

        if (field === "provider") {
          const provider = String(value);

          return {
            ...workload,
            provider,
            model: modelOptions[provider]?.[0] || "",
          };
        }

        return {
          ...workload,
          [field]: value,
        };
      })
    );

    setSaved(false);
    setError("");
  }

  function addWorkload() {
    const nextId =
      workloads.length > 0
        ? Math.max(...workloads.map((item) => item.id)) + 1
        : 1;

    setWorkloads((previous) => [
      ...previous,
      createWorkload(nextId),
    ]);

    setSaved(false);
    setError("");
  }

  function removeWorkload(id: number) {
    setWorkloads((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSaved(false);
    setError("");
  }

  function validateWorkloads(): string | null {
    if (workloads.length === 0) {
      return "Add at least one workload before saving.";
    }

    for (const workload of workloads) {
      if (!workload.name.trim()) {
        return "Every workload must have a name.";
      }

      if (!Number.isFinite(workload.requests) || workload.requests < 0) {
        return "Monthly requests must be a valid non-negative number.";
      }

      if (
        !Number.isFinite(workload.inputTokens) ||
        workload.inputTokens < 0
      ) {
        return "Average input tokens must be a valid non-negative number.";
      }

      if (
        !Number.isFinite(workload.outputTokens) ||
        workload.outputTokens < 0
      ) {
        return "Average output tokens must be a valid non-negative number.";
      }

      if (
        !Number.isFinite(workload.cachePercentage) ||
        workload.cachePercentage < 0 ||
        workload.cachePercentage > 100
      ) {
        return "Repeated input-prefix share must be between 0 and 100.";
      }

      if (
        !Number.isFinite(workload.batchPercentage) ||
        workload.batchPercentage < 0 ||
        workload.batchPercentage > 100
      ) {
        return "Batch-eligible requests must be between 0 and 100.";
      }

      if (!modelOptions[workload.provider]?.includes(workload.model)) {
        return `Please select a valid model for ${workload.name}.`;
      }
    }

    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validateWorkloads();

    if (validationError) {
      setError(validationError);
      setSaved(false);
      return;
    }

    const data: SavedData = {
      description: description.trim(),
      workloads,
    };

    try {
      localStorage.setItem(
        "tokenwise-workload",
        JSON.stringify(data)
      );

      setSaved(true);
      setError("");
    } catch {
      setSaved(false);
      setError("Could not save your configuration in this browser.");
    }
  }

  return (
    <main className="min-h-screen bg-[#080f1d] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        {/* Navigation */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-xl font-bold">
              T
            </div>
            <div>
              <p className="text-lg font-bold">TokenWise</p>
              <p className="text-xs text-slate-500">AI Cost Intelligence</p>
            </div>
          </a>

          <a
            href="/dashboard"
            className="rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-blue-500"
          >
            View Dashboard →
          </a>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            WORKLOAD CONFIGURATION
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Configure Your AI Workloads
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Describe your AI usage, select models and estimate
            monthly costs across multiple workloads.
          </p>
        </div>

        {/* Summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Configured Workloads
            </p>
            <p className="mt-2 text-2xl font-bold">
              {workloads.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Selected Providers
            </p>
            <p className="mt-2 text-2xl font-bold">
              {new Set(workloads.map((item) => item.provider)).size}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500">
              Configuration Status
            </p>
            <p className={`mt-2 text-lg font-bold ${saved ? "text-emerald-400" : "text-amber-400"}`}>
              {saved ? "Saved Successfully" : "Unsaved Changes"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Description */}
          <section className={`${sectionClass} mb-6`}>
            <h2 className="mb-2 text-xl font-bold">
              Describe Your AI Usage
            </h2>

            <p className="mb-5 text-sm text-slate-400">
              Explain what your application does with AI.
              This description can support workload analysis.
            </p>

            <label className={labelClass}>
              Application Description
            </label>

            <textarea
              value={description}
              maxLength={2000}
              onChange={(event) => {
                setDescription(event.target.value);
                setSaved(false);
              }}
              placeholder="Example: Our application uses AI for customer support, document summarisation, retrieval-augmented question answering and code assistance."
              rows={4}
              className={`${inputClass} resize-y`}
            />

            <p className="mt-2 text-xs text-slate-500">
              Maximum 2,000 characters.
            </p>
          </section>

          {/* Workloads */}
          {workloads.map((workload, index) => (
            <section
              key={workload.id}
              className={`${sectionClass} mb-6`}
            >
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 font-bold text-blue-400">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Workload {index + 1}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Model, task and usage configuration
                    </p>
                  </div>
                </div>

                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/20"
                  >
                    Remove Workload
                  </button>
                )}
              </div>

              {/* Model settings */}
              <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-400">
                Model Configuration
              </h3>

              <div className="mb-7 grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Workload Name</label>
                  <input
                    type="text"
                    value={workload.name}
                    maxLength={100}
                    onChange={(event) =>
                      updateWorkload(workload.id, "name", event.target.value)
                    }
                    required
                    className={inputClass}
                    placeholder="Customer support"
                  />
                </div>

                <div>
                  <label className={labelClass}>AI Provider</label>
                  <select
                    value={workload.provider}
                    onChange={(event) =>
                      updateWorkload(workload.id, "provider", event.target.value)
                    }
                    className={inputClass}
                    required
                  >
                    {providers.map((provider) => (
                      <option key={provider} value={provider}>
                        {provider}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>AI Model</label>
                  <select
                    value={workload.model}
                    onChange={(event) =>
                      updateWorkload(workload.id, "model", event.target.value)
                    }
                    className={inputClass}
                    required
                  >
                    {(modelOptions[workload.provider] || []).map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Task Type</label>
                  <select
                    value={workload.task}
                    onChange={(event) =>
                      updateWorkload(workload.id, "task", event.target.value)
                    }
                    className={inputClass}
                    required
                  >
                    {TASK_OPTIONS.map((task) => (
                      <option key={task} value={task}>
                        {task}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Quality Requirement</label>
                  <select
                    value={workload.quality}
                    onChange={(event) =>
                      updateWorkload(workload.id, "quality", event.target.value)
                    }
                    className={inputClass}
                    required
                  >
                    {QUALITY_OPTIONS.map((quality) => (
                      <option key={quality} value={quality}>
                        {quality}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-slate-500">
                    This is a preference for model-tier filtering, not a
                    measured quality guarantee.
                  </p>
                </div>
              </div>

              <div className="mb-7 border-t border-slate-800" />

              {/* Usage settings */}
              <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-violet-400">
                Usage Configuration
              </h3>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Monthly Requests</label>
                  <input
                    type="number"
                    min="0"
                    max="1000000000"
                    step="1"
                    value={workload.requests}
                    onChange={(event) =>
                      updateWorkload(workload.id, "requests", Number(event.target.value))
                    }
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Estimated API requests per month.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Average Input Tokens</label>
                  <input
                    type="number"
                    min="0"
                    max="1000000000"
                    step="1"
                    value={workload.inputTokens}
                    onChange={(event) =>
                      updateWorkload(workload.id, "inputTokens", Number(event.target.value))
                    }
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Average tokens sent to the model per request.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Average Output Tokens</label>
                  <input
                    type="number"
                    min="0"
                    max="1000000000"
                    step="1"
                    value={workload.outputTokens}
                    onChange={(event) =>
                      updateWorkload(workload.id, "outputTokens", Number(event.target.value))
                    }
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Average tokens generated per request.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Repeated Input-Prefix Share (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={workload.cachePercentage}
                    onChange={(event) =>
                      updateWorkload(workload.id, "cachePercentage", Number(event.target.value))
                    }
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Estimated share of input tokens with a repeated prefix.
                    The cost estimate treats this as potential cache-hit share;
                    actual provider cache hits may differ.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Batch-Eligible Requests (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="1"
                    value={workload.batchPercentage}
                    onChange={(event) =>
                      updateWorkload(workload.id, "batchPercentage", Number(event.target.value))
                    }
                    required
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Share of requests that can wait up to 24 hours for
                    asynchronous batch processing. Models without batch
                    pricing receive no assumed batch discount.
                  </p>
                </div>
              </div>
            </section>
          ))}

          {/* Add workload */}
          <button
            type="button"
            onClick={addWorkload}
            className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-500/40 bg-blue-500/5 px-5 py-4 text-sm font-bold text-blue-400 hover:bg-blue-500/10"
          >
            <span className="text-xl">+</span>
            Add Another Workload
          </button>

          {/* Errors */}
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          {/* Save */}
          <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-[#14223a] to-[#101a2b] p-6 shadow-xl sm:p-8">
            <h2 className="text-xl font-bold">
              Save Your Configuration
            </h2>

            <p className="mt-2 mb-6 text-sm leading-6 text-slate-400">
              Save your workload information in this browser.
              Your dashboard will use this configuration for cost estimates
              and model comparisons.
            </p>

            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 text-sm font-bold text-white shadow-lg hover:from-blue-500 hover:to-violet-500"
            >
              Save Workloads →
            </button>

            {saved && (
              <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-center">
                <p className="font-semibold text-emerald-400">
                  Workloads saved successfully!
                </p>

                <p className="mt-1 text-sm text-emerald-400/70">
                  Your configuration is ready for dashboard analysis.
                </p>

                <a
                  href="/dashboard"
                  className="mt-3 inline-block text-sm font-bold text-emerald-300 underline underline-offset-4"
                >
                  Open Cost Dashboard →
                </a>
              </div>
            )}

            <p className="mt-4 text-center text-xs text-slate-500">
              Configuration is saved locally in this browser.
            </p>
          </section>
        </form>

        <footer className="mt-10 border-t border-slate-800 py-6 text-center">
          <p className="text-sm font-semibold text-slate-400">
            TokenWise
          </p>
          <p className="mt-1 text-xs text-slate-600">
            AI Cost Intelligence & Optimization Platform
          </p>
        </footer>
      </div>
    </main>
  );
}
