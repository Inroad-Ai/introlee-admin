import * as Sentry from "@sentry/nextjs";

import { COLLECT_NOTHING, removePersonalData } from "@/lib/sentry-privacy";

const dsn = process.env.SENTRY_DSN;
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.INROAD_ADMIN_ENV_LABEL ?? "local",
    dataCollection: COLLECT_NOTHING,
    tracesSampleRate: 0,
    beforeSend: removePersonalData,
  });
}
