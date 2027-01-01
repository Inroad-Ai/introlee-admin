/** ARQ evaluates these fields in UTC; omitted fields match every value. */
type SchedulePattern = {
  month?: number | number[] | null;
  day?: number | number[] | null;
  weekday?: number | number[] | string | null;
  hour?: number | number[] | null;
  minute?: number | number[] | null;
  second?: number | number[] | null;
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function values(value: number | number[] | null | undefined): number[] {
  return value === null || value === undefined ? [] : Array.isArray(value) ? value : [value];
}

function join(items: string[]): string {
  if (items.length < 3) return items.join(" and ");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function scheduleWords(schedule: SchedulePattern): string {
  const months = values(schedule.month);
  const dates = values(schedule.day);
  const hours = values(schedule.hour);
  const minutes = values(schedule.minute);
  const seconds = values(schedule.second === undefined ? 0 : schedule.second);
  const weekdayName = typeof schedule.weekday === "string" ? schedule.weekday.toLowerCase() : null;
  const weekdays =
    weekdayName !== null
      ? [WEEKDAYS.find((day) => day.slice(0, 3).toLowerCase() === weekdayName) ?? weekdayName]
      : values(typeof schedule.weekday === "string" ? null : schedule.weekday).map(
          (value) => WEEKDAYS[value] ?? String(value),
        );
  let cadence: string;
  if (hours.length && minutes.length) {
    cadence = `at ${join(hours.flatMap((hour) => minutes.map((minute) => `${pad(hour)}:${pad(minute)}`)))}`;
  } else if (minutes.length) {
    cadence = `every hour at minute${minutes.length === 1 ? "" : "s"} ${join(minutes.map(pad))}`;
  } else if (hours.length) {
    cadence = `every ${seconds.length ? "minute" : "second"} during hour${hours.length === 1 ? "" : "s"} ${join(hours.map(pad))}`;
  } else {
    cadence = seconds.length ? "every minute" : "every second";
  }
  if (!seconds.length && minutes.length) cadence += " (every second in that minute)";
  if (seconds.length && !(seconds.length === 1 && seconds[0] === 0)) {
    cadence += ` at second${seconds.length === 1 ? "" : "s"} ${join(seconds.map(pad))}`;
  }
  let prefix = "";
  if (months.length)
    prefix = `In ${join(months.map((month) => MONTHS[month - 1] ?? String(month)))}`;
  if (dates.length) {
    prefix += `${prefix ? ", on" : "Monthly on"} day${dates.length === 1 ? "" : "s"} ${join(dates.map(String))}`;
  }
  if (weekdays.length) prefix += `${prefix ? ", on" : "Every"} ${join(weekdays)}`;
  if (!prefix && hours.length && minutes.length) prefix = "Daily";
  const text = `${prefix ? `${prefix} ` : ""}${cadence}`;
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} UTC`;
}

export function jobKey(job: { service: string; function: string }): string {
  return `${job.service}:${job.function}`;
}

export function nextJobs<
  T extends { enabled: boolean; next_run_at?: string | null; status: string },
>(jobs: T[]): T[] {
  return jobs
    .filter(
      (job) =>
        job.enabled &&
        job.next_run_at &&
        !["off", "not_running_here", "no_data"].includes(job.status) &&
        Number.isFinite(Date.parse(job.next_run_at)),
    )
    .sort((a, b) => Date.parse(a.next_run_at!) - Date.parse(b.next_run_at!))
    .slice(0, 10);
}
