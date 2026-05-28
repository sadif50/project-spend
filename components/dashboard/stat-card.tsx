"use client";

import { motion } from "framer-motion";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string;
  tone?: "primary" | "success" | "warning" | "danger";
  subtitle?: string;
};

const toneClassMap: Record<NonNullable<StatCardProps["tone"]>, string> = {
  primary: "text-sky-600 dark:text-sky-400",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-rose-600 dark:text-rose-400",
};

export function StatCard({ label, value, tone = "primary", subtitle }: StatCardProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
      <Card>
        <p className="text-sm text-[rgb(var(--text-muted))]">{label}</p>
        <p className={cn("mt-2 text-2xl font-semibold", toneClassMap[tone])}>{value}</p>
        {subtitle ? <p className="mt-1 text-xs text-[rgb(var(--text-muted))]">{subtitle}</p> : null}
      </Card>
    </motion.div>
  );
}
