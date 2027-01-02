import assert from "node:assert/strict";
import { test } from "node:test";

import { jobKey, nextJobs, scheduleWords } from "../app/(admin)/(panel)/runs/jobs/_schedule.ts";
import {
  countCoverage,
  countText,
  dailyPoints,
  outcomeItems,
  selectedJobs,
} from "../app/(admin)/(panel)/runs/jobs/_data.ts";

const schedule = (overrides = {}) => ({
  month: null,
  day: null,
  weekday: null,
  hour: null,
  minute: null,
  second: 0,
  ...overrides,
});

test("schedules describe the actual UTC fields without using the viewer's timezone", () => {
  assert.equal(scheduleWords(schedule()), "Every minute UTC");
  assert.equal(scheduleWords(schedule({ minute: 5 })), "Every hour at minute 05 UTC");
  assert.equal(scheduleWords(schedule({ hour: 4, minute: 0 })), "Daily at 04:00 UTC");
  assert.equal(
    scheduleWords(schedule({ weekday: 0, hour: 4, minute: 0 })),
    "Every Monday at 04:00 UTC",
  );
  assert.equal(
    scheduleWords(schedule({ weekday: "mon", hour: 4, minute: 0 })),
    "Every Monday at 04:00 UTC",
  );
  assert.equal(
    scheduleWords(schedule({ day: 1, hour: 4, minute: 0 })),
    "Monthly on day 1 at 04:00 UTC",
  );
  assert.equal(
    scheduleWords(schedule({ month: 1, day: 1, hour: 4, minute: 0 })),
    "In January, on day 1 at 04:00 UTC",
  );
});

test("multiple days and times retain all schedule constraints", () => {
  assert.equal(
    scheduleWords(schedule({ weekday: [0, 4], hour: [4, 16], minute: 30 })),
    "Every Monday and Friday at 04:30 and 16:30 UTC",
  );
  assert.equal(
    scheduleWords(schedule({ minute: [0, 15, 30, 45] })),
    "Every hour at minutes 00, 15, 30 and 45 UTC",
  );
  assert.equal(scheduleWords(schedule({ second: 30 })), "Every minute at second 30 UTC");
  assert.equal(scheduleWords(schedule({ second: null })), "Every second UTC");
});

test("the same function in different services opens a different job", () => {
  assert.notEqual(
    jobKey({ service: "inroad-api", function: "recover" }),
    jobKey({ service: "inroad-agents", function: "recover" }),
  );
});

test("coming up excludes disabled, missing and invalid schedules and returns the next ten", () => {
  const jobs = Array.from({ length: 12 }, (_, index) => ({
    enabled: true,
    status: "ok",
    next_run_at: `2027-01-02T${String(index + 1).padStart(2, "0")}:00:00Z`,
  })).reverse();
  const ignored = [
    { enabled: false, status: "off", next_run_at: "2027-01-02T00:01:00Z" },
    { enabled: true, status: "no_data", next_run_at: "2027-01-02T00:02:00Z" },
    { enabled: true, status: "not_running_here", next_run_at: "2027-01-02T00:03:00Z" },
    { enabled: true, status: "ok", next_run_at: null },
    { enabled: true, status: "ok", next_run_at: "invalid" },
  ];
  const rows = nextJobs([...ignored, ...jobs]);
  assert.equal(rows.length, 10);
  assert.equal(rows[0].next_run_at, "2027-01-02T01:00:00Z");
  assert.equal(rows.at(-1).next_run_at, "2027-01-02T10:00:00Z");
  assert.equal(jobs[0].next_run_at, "2027-01-02T12:00:00Z");
});

test("missing histories remain incomplete instead of becoming successful zero counts", () => {
  const jobs = [{ counts_24h: { succeeded: 2, failed: 1 } }, { counts_24h: null }, {}];
  assert.deepEqual(countCoverage(jobs), { reporting: 1, total: 3, failed: 1, complete: false });
  assert.equal(outcomeItems(jobs).find((item) => item.key === "succeeded").value, 2);
  assert.equal(outcomeItems(jobs).find((item) => item.key === "failed").value, 1);
});

test("daily charts combine only reported buckets within the selected range", () => {
  const jobs = [
    {
      daily_outcomes: [
        { day: "2026-12-20", succeeded: 5 },
        { day: "2027-01-02", failed: 2 },
      ],
    },
    { daily_outcomes: [{ day: "2027-01-02", succeeded: 3 }] },
    { daily_outcomes: [] },
    {},
  ];
  const points = dailyPoints(jobs, "2027-01-01");
  assert.equal(points.length, 1);
  assert.equal(points[0].bucket, "2027-01-02");
  assert.equal(points[0].succeeded, 3);
  assert.equal(points[0].failed, 2);
});

test("service and status filters combine and leave the inventory unchanged", () => {
  const jobs = [
    { service: "inroad-api", status: "late" },
    { service: "inroad-api", status: "ok" },
    { service: "inroad-agents", status: "late" },
  ];
  assert.equal(selectedJobs(jobs).length, 3);
  assert.equal(selectedJobs(jobs, "inroad-api").length, 2);
  assert.deepEqual(selectedJobs(jobs, "inroad-api", "late"), [jobs[0]]);
  assert.deepEqual(selectedJobs(jobs, "missing", "late"), []);
  assert.equal(jobs.length, 3);
});

test("partial coverage never displays a false zero", () => {
  assert.equal(countText(0, false), "Unknown");
  assert.equal(countText(3, false), "≥ 3");
  assert.equal(countText(0, true), "0");
  assert.equal(countText(3, true), "3");
  assert.equal(
    countCoverage([{ history_available: false, counts_24h: { failed: 0 } }]).complete,
    false,
  );
});
