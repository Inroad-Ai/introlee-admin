import type { Schemas } from "@/app/(admin)/(panel)/_lib/api";

export type ScheduledJob = Schemas["ScheduledJobView"];
export type ScheduledJobs = Schemas["ScheduledJobsResponse"];
export type JobsSearch = {
  days?: string;
  service?: string;
  status?: string;
  job?: string;
  view?: string;
  function?: string;
};
