# Admin panel UI guide

The panel has one white theme, one blue accent, Inter for text, and IBM Plex
Mono for ids, times and counts. `styles/tokens.css` is an exact copy of the
file in `introlee-web`. The admin API is the source of all data and permissions.

## Navigation

| Group  | Destination                                           | Route                                                |
| ------ | ----------------------------------------------------- | ---------------------------------------------------- |
| Home   | Overview; Needs attention                             | `/overview`; `/runs/failures`                        |
| People | People; Journeys; Messages and sending; Opportunities | `/users`; `/journeys`; `/outreach`; `/opportunities` |
| Work   | Runs and jobs; Agent observability                    | `/runs`; `/agent-observability`                      |
| Data   | Data sources; Live search; Companies; Explore         | `/sources`; `/live-search`; `/companies`; `/explore` |
| Spend  | AI usage                                              | `/ai-usage`                                          |
| System | System health; Configuration; Team and audit          | `/health`; `/configuration`; `/audit`                |

Owners also see Manage team (`/staff`). The menu shows only what a role can
read; the API checks again on every request. Ctrl K opens the command palette.
On a narrow screen the side menu becomes a drawer.

## Reads and writes

Server Components read. Server Actions and route handlers write. Client
Components never import the API client or read the session token.

- A panel form posts to `sendPanelAction`. It accepts only the API paths listed
  in `lib/panel-actions.ts`, each with the permission it needs. Add a new write
  there and in the API.
- A sensitive form asks for a reason and a case reference. The API records both.
- A page that reads a person's data is never cached, and the API records the read.
- Full emails show only to staff with `users.reveal_pii`. Names need the separate
  reveal form, which shows them once.
- There is no shared `loading.tsx`. It made finished responses hang on range
  changes and action redirects
  ([Next.js issue 86151](https://github.com/vercel/next.js/issues/86151)).

## Evaluations

An admin with `evals.run` can start an evaluation from
`/agent-observability/evals`: one to four judge models, how many recent Ask
IntroLee turns, and from how far back. Reading the turns, scoring and the PDF are
done by the services behind the admin API.

- **API keys.** A key stays in its own input, which has no `name`, and goes to
  the admin API through a Server Action when it is checked or the run starts. It
  is used for that run only. Never put it in a URL, browser storage, a log,
  component state or an action's return value. An empty key means the saved one.
- **Models.** "Check key and load models" lists what the key can use. A name can
  always be typed instead.
- **Progress.** `/agent-observability/evals/judge/<id>` reads itself again every
  few seconds while the evaluation runs and the tab is visible.
- **PDF.** `/agent-observability/evals/report` downloads the report of the runs
  named in `run`, or of every judge model's newest run. Link to it with
  `prefetch={false}`. A failure goes back to the Evals page with a message.

## Page parts

- `PageHeader`: a title, one question as description, actions on the right.
- `StatStrip`: related figures.
- `Panel`: a white surface. Do not nest panels.
- `FilterBar`: GET filters and removable chips. Filters and cursors use the URL.
- `Table`: scrolls inside its panel and links to record details.
- `StatusBadge`: a status dot and a word. Status never uses the action blue.
- `Badge`: category tags.
- `TimeChart`: shared axes, tooltip, legend and data table. `paired` is for
  bars side by side, `stacked` for parts of a whole, `area` for a trend.

## What the data does not cover

Say that data is missing. Never fill a gap with made-up values.

- AI usage does not cover resume parsing or Career Arc documents, and has no
  daily split by feature. A missing cost stays unknown.
- Olostep quota rows are not the remaining credit, and do not tell people's
  searches from system jobs.
- Explore shows published copies and total requests. It has no review or approval.
- Configuration shows a safe list of source switches, not environment values.
