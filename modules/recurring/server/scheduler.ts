import { addMonths, addWeeks, addYears } from "date-fns";

import type { RecurrenceFrequency } from "@prisma/client";

type ScheduleInput = {
  frequency: RecurrenceFrequency;
  interval: number;
  anchor: Date;
};

export function getNextOccurrence(input: ScheduleInput) {
  const safeInterval = Math.max(input.interval, 1);

  switch (input.frequency) {
    case "WEEKLY":
      return addWeeks(input.anchor, safeInterval);
    case "MONTHLY":
      return addMonths(input.anchor, safeInterval);
    case "YEARLY":
      return addYears(input.anchor, safeInterval);
    default:
      return input.anchor;
  }
}
