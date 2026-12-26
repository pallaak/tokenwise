
"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

type WorkloadChart = {
  name: string;
  monthlyCost: number;
  cheaperCost: number | null;
};

type ChartsProps = {
  inputCost: number;
  outputCost: number;
  workloads: WorkloadChart[];
};

export default function Charts({
  inputCost,
  outputCost,
  workloads,
}: ChartsProps) {
  const costData = [
    { name: "Input Cost", value: inputCost },
    { name: "Output Cost", value: outputCost },
  ];

  const COLORS = ["#6366F1", "#10B981"];

  const axisStyle = {
    fontSize: 12,
    fill: "#94a3b8",
  };

  const tooltipStyle = {
    backgroundColor: "#111c2e",
    border: "1px solid #334155",
    borderRadius: "12px",
    color: "#ffffff",
    fontSize: 12,
  };

  const legendStyle = {
    fontSize: "12px",
    color: "#cbd5e1",
    paddingTop: "8px",
  };

  return (
    <div className="mt-8 space-y-6">

      {/* Section heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Cost Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Understand spending patterns and compare model costs.
          </p>
        </div>

        <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
          Live Workload Data
        </span>
      </div>

      {/* Cost Distribution */}
      <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#17243a] to-[#101a2b] p-5 shadow-lg sm:p-6">

        <div className="mb-2 flex items-center gap-3">
          <div className="h-9 w-1 rounded-full bg-indigo-500" />
          <div>
            <h3 className="text-lg font-bold text-white">
              Cost Distribution
            </h3>
            <p className="text-xs text-slate-400">
              Input tokens vs output tokens
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={costData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={88}
                innerRadius={48}
                paddingAngle={4}
                label
                labelLine={false}
              >
                {costData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                    stroke="transparent"
                  />
                ))}
              </Pie>

              <Tooltip contentStyle={tooltipStyle} />

              <Legend
                verticalAlign="bottom"
                wrapperStyle={legendStyle}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Cost by Workload */}
      <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#17243a] to-[#101a2b] p-5 shadow-lg sm:p-6">

        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-1 rounded-full bg-blue-500" />
            <div>
              <h3 className="text-lg font-bold text-white">
                Monthly Cost by Workload
              </h3>
              <p className="text-xs text-slate-400">
                Estimated monthly spending for each workload
              </p>
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={workloads}
              margin={{
                top: 15,
                right: 15,
                left: 5,
                bottom: 5,
              }}
              barSize={38}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#334155"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
                width={50}
              />

              <Tooltip contentStyle={tooltipStyle} />

              <Legend wrapperStyle={legendStyle} />

              <Bar
                dataKey="monthlyCost"
                name="Current Cost"
                fill="#6366F1"
                radius={[7, 7, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Cost Comparison */}
      <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#17243a] to-[#101a2b] p-5 shadow-lg sm:p-6">

        <div className="mb-3 flex items-center gap-3">
          <div className="h-9 w-1 rounded-full bg-emerald-500" />
          <div>
            <h3 className="text-lg font-bold text-white">
              Current Model vs Cheaper Alternative
            </h3>
            <p className="text-xs text-slate-400">
              Compare estimated costs across different models
            </p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={workloads}
              margin={{
                top: 15,
                right: 15,
                left: 5,
                bottom: 5,
              }}
              barGap={8}
              barSize={30}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#334155"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={axisStyle}
                axisLine={false}
                tickLine={false}
                width={50}
              />

              <Tooltip contentStyle={tooltipStyle} />

              <Legend wrapperStyle={legendStyle} />

              <Bar
                dataKey="monthlyCost"
                name="Current Model"
                fill="#6366F1"
                radius={[6, 6, 0, 0]}
              />

              <Bar
                dataKey="cheaperCost"
                name="Cheaper Alternative"
                fill="#10B981"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
