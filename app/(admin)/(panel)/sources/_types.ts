/** The API types these two peer answers as plain objects. */
export type Reason = { code: string; text: string; n: number; last: string | null };
export type RunReason = Reason & { provider: string; companies: string[] };

export type Sourcing = {
  checked_at?: string | null;
  flags?: Record<string, boolean>;
  registers?: {
    source: string;
    rows: number;
    last_at: string | null;
    unprocessed: number | null;
    with_domain: number | null;
  }[];
  intakes?: {
    table: string;
    label: string;
    rows: number;
    last_at: string | null;
    last_day: number | null;
  }[];
  investors?: { investors: number; last_at: string | null; not_ok: number } | null;
  hn_threads?: {
    thread_id: string | number;
    month: string | null;
    last_poll_kind: string | null;
    last_poll_started_at: string | null;
    last_poll_outcome: string | null;
    last_failure_code: string | null;
    final_pass_at: string | null;
  }[];
  quotas?: {
    source: string;
    period: string;
    period_start: string | null;
    used: number;
    updated_at: string | null;
  }[];
  web_providers?: {
    name: string;
    can_search: boolean;
    can_read: boolean;
    in_search_order: boolean;
    in_read_order: boolean;
    keys: number;
    keys_out_of_credits: number;
    keys_refused: number;
    breaker_open: boolean | null;
    answered_today: number;
  }[];
  web_usage?: { day: string; name: string; answered: number }[];
  web_search_order?: string[];
  web_read_order?: string[];
  runs_7d?: {
    table: string;
    label: string;
    total: number;
    succeeded: number;
    failed: number;
    active: number;
    last_success: string | null;
    p50_seconds: number | null;
    errors: Reason[];
    /** Source by source, for the work that reads companies. */
    reasons?: RunReason[];
    statuses: Record<string, number>;
  }[];
  sources_7d?: {
    key: string;
    label: string;
    group: string;
    state: "on" | "off" | "not_scheduled";
    schedule: string;
    runs: number;
    succeeded: number;
    partial: number;
    failed: number;
    last_started_at: string | null;
    last_status: string | null;
    last_counts: Record<string, number>;
    last_success_at: string | null;
    reasons: Reason[];
  }[];
};

export type Intelligence = {
  checked_at?: string | null;
  matching_enabled?: boolean;
  job_id?: string | null;
  job_state?: "idle" | "queued" | "running";
  last_build?: {
    success: boolean;
    started_at: string | null;
    finished_at: string | null;
    report: Record<string, unknown> | null;
    error: string | null;
  } | null;
  counts?: {
    opportunities?: number;
    current?: number;
    newest_observed?: string | null;
    last_ingested?: string | null;
    matches?: number;
    last_match?: string | null;
    profiles?: number;
    last_profile_match?: string | null;
    feedback?: number;
  };
  cursors?: { name: string; position_at: string | null; updated_at: string | null }[];
  by_signal_type?: { signal_type: string; n: number; last_at: string | null }[];
};
