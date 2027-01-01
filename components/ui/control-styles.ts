// Shared by every text-entry control so Input and Select cannot drift apart.
const CONTROL_SURFACE =
  "w-full rounded-nest border border-line-control bg-surface font-sans font-sans-medium text-ink transition duration-fast ease-standard placeholder:text-ink-faint";

const INVALID =
  "aria-[invalid=true]:border-muted-rose aria-[invalid=true]:ring-4 aria-[invalid=true]:ring-muted-rose/15";

const FOCUS =
  "focus:border-signal-amber focus:bg-surface focus:outline-none focus:ring-4 focus:ring-signal-amber/15 disabled:cursor-not-allowed disabled:opacity-50";

export const CONTROL_CLASSES = `${CONTROL_SURFACE} px-4 py-3 text-base ${FOCUS} ${INVALID}`;

/** Filter bars and dialogs: 40px tall, the same height as IconButton. */
export const CONTROL_DENSE_CLASSES = `${CONTROL_SURFACE} h-10 px-3.5 text-sm ${FOCUS} ${INVALID}`;
