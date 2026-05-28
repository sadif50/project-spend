"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type TrendPoint = {
  month: string;
  income: number;
  expense: number;
};

type SpendingTrendChartProps = {
  data: TrendPoint[];
};

export function SpendingTrendChart({ data }: SpendingTrendChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 8, right: 8, top: 16, bottom: 8 }}>
          <defs>
            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgb(var(--chart-expense))" stopOpacity={0.33} />
              <stop offset="95%" stopColor="rgb(var(--chart-expense))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgb(var(--chart-income))" stopOpacity={0.33} />
              <stop offset="95%" stopColor="rgb(var(--chart-income))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} width={44} tick={{ fill: "rgb(var(--text-muted))", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgb(var(--border))",
              backgroundColor: "rgb(var(--surface))",
              color: "rgb(var(--text))",
            }}
            labelStyle={{ color: "rgb(var(--text-muted))" }}
          />
          <Area
            type="monotone"
            dataKey="income"
            stroke="rgb(var(--chart-income))"
            fill="url(#incomeGradient)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="expense"
            stroke="rgb(var(--chart-expense))"
            fill="url(#expenseGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
