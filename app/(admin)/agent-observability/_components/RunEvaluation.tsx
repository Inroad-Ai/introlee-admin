"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";

import { loadModels, startEvaluation } from "@/app/(admin)/agent-observability/evals/judge/actions";
import {
  DAY_RANGES,
  MAX_JUDGES,
  TURN_LIMITS,
  evalBatchHref,
} from "@/app/(admin)/agent-observability/_lib/evals";
import type { AgentJudgeProvider } from "@/app/(admin)/agent-observability/_lib/types";
import { Button } from "@/components/ui/Button";
import { CONTROL_DENSE_CLASSES } from "@/components/ui/control-styles";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";

const TRY_AGAIN = "That did not go through. Try again in a moment.";

type Row = {
  id: number;
  provider: AgentJudgeProvider["id"];
  model: string;
  /** What the provider listed for the key; empty until it was asked. */
  models: string[];
  typing: boolean;
  checking: boolean;
  note: { tone: "error" | "success"; text: string } | null;
};

function newRow(id: number, provider: AgentJudgeProvider): Row {
  return {
    id,
    provider: provider.id,
    model: provider.default_model ?? "",
    models: [],
    typing: false,
    checking: false,
    note: null,
  };
}

/** Starts an evaluation with one to four judge models.
 *
 * An API key stays in its own input and is read only when it is sent. The
 * inputs have no `name`, so a form sent before the page is ready cannot put a
 * key in the address bar. */
export function RunEvaluation({ providers }: { providers: AgentJudgeProvider[] }) {
  const router = useRouter();
  const first = providers.find((p) => p.saved_key) ?? providers[0];
  const [rows, setRows] = useState<Row[]>(() => [newRow(1, first)]);
  const [limit, setLimit] = useState(10);
  const [days, setDays] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [starting, startTransition] = useTransition();
  const nextId = useRef(2);
  const keys = useRef(new Map<number, HTMLInputElement>());

  const keyOf = (id: number) => keys.current.get(id)?.value ?? "";
  const change = (id: number, values: Partial<Row>) =>
    setRows((now) => now.map((row) => (row.id === id ? { ...row, ...values } : row)));

  function changeProvider(id: number, value: string) {
    const provider = providers.find((p) => p.id === value);
    if (!provider) return;
    // A key belongs to one provider and must never be sent to another.
    const input = keys.current.get(id);
    if (input) input.value = "";
    change(id, newRow(id, provider));
  }

  async function check(row: Row) {
    change(row.id, { checking: true, note: null });
    const answer = await loadModels({ provider: row.provider, apiKey: keyOf(row.id) }).catch(
      () => ({ error: TRY_AGAIN }),
    );
    setRows((now) =>
      now.map((current) => {
        if (current.id !== row.id) return current;
        if ("error" in answer) {
          return { ...current, checking: false, note: { tone: "error", text: answer.error } };
        }
        const { models } = answer;
        if (models.length === 0) {
          const text = "The key works, but no chat models were listed. Type the name instead.";
          return { ...current, models, checking: false, note: { tone: "error", text } };
        }
        return {
          ...current,
          models,
          typing: false,
          checking: false,
          model: models.includes(current.model) ? current.model : "",
          note: { tone: "success", text: `The key works. ${models.length} models loaded.` },
        };
      }),
    );
  }

  function run(event: FormEvent) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const answer = await startEvaluation({
        judges: rows.map((row) => ({
          provider: row.provider,
          model: row.model,
          apiKey: keyOf(row.id),
        })),
        limit,
        days,
      }).catch(() => ({ error: TRY_AGAIN }));
      if ("error" in answer) {
        setError(answer.error);
        return;
      }
      for (const input of keys.current.values()) input.value = "";
      router.push(evalBatchHref(answer.batchId));
    });
  }

  return (
    <form onSubmit={run} className="space-y-5">
      {rows.map((row, index) => {
        const provider = providers.find((p) => p.id === row.provider) ?? first;
        const fromList = row.models.length > 0 && !row.typing;
        const title = `Model ${index + 1}`;
        return (
          <div
            key={row.id}
            role="group"
            aria-label={title}
            className="space-y-3 border-b border-line pb-5"
          >
            {rows.length > 1 ? (
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-sans-semibold text-ink">{title}</h3>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${title.toLowerCase()}`}
                  disabled={starting}
                  onClick={() => setRows((now) => now.filter((other) => other.id !== row.id))}
                >
                  Remove
                </Button>
              </div>
            ) : null}
            <div className="grid gap-3 lg:grid-cols-[12rem_minmax(0,1fr)_auto_minmax(0,1fr)]">
              <Field label="Provider">
                <Select
                  dense
                  value={row.provider}
                  disabled={starting || row.checking}
                  onChange={(event) => changeProvider(row.id, event.target.value)}
                >
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="API key"
                hint={
                  provider.saved_key
                    ? "Leave it empty to use the saved key."
                    : "Needed: no key is saved for this provider."
                }
              >
                <input
                  ref={(input) => {
                    if (input) keys.current.set(row.id, input);
                    return () => {
                      keys.current.delete(row.id);
                    };
                  }}
                  type="password"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required={!provider.saved_key}
                  disabled={starting}
                  className={CONTROL_DENSE_CLASSES}
                  onChange={() => {
                    if (row.note) change(row.id, { note: null });
                  }}
                  onKeyDown={(event) => {
                    // Enter checks the key; it must not start a paid run.
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    if (!row.checking) void check(row);
                  }}
                />
              </Field>
              <Button
                type="button"
                variant="quiet"
                size="control"
                className="justify-self-start lg:mt-[22px]"
                loading={row.checking}
                disabled={starting}
                onClick={() => void check(row)}
              >
                Check key and load models
              </Button>
              <div className="grid min-w-0 content-start justify-items-start gap-1.5">
                <Field label="Model" className="w-full">
                  {fromList ? (
                    <Select
                      dense
                      required
                      value={row.model}
                      disabled={starting}
                      onChange={(event) => change(row.id, { model: event.target.value })}
                    >
                      <option value="">Choose a model</option>
                      {row.models.map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      dense
                      required
                      value={row.model}
                      placeholder="Load the models or type a name"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={120}
                      disabled={starting}
                      onChange={(event) => change(row.id, { model: event.target.value })}
                    />
                  )}
                </Field>
                {row.models.length > 0 ? (
                  <button
                    type="button"
                    disabled={starting}
                    className="text-xs font-sans-semibold text-signal-teal hover:text-signal-teal-hover hover:underline"
                    onClick={() =>
                      change(row.id, {
                        typing: fromList,
                        model: fromList || row.models.includes(row.model) ? row.model : "",
                      })
                    }
                  >
                    {fromList ? "Type a name instead" : "Pick from the list"}
                  </button>
                ) : null}
              </div>
            </div>
            {row.note ? <Notice tone={row.note.tone}>{row.note.text}</Notice> : null}
          </div>
        );
      })}
      {rows.length < MAX_JUDGES ? (
        <Button
          type="button"
          variant="quiet"
          size="sm"
          disabled={starting}
          onClick={() => setRows((now) => [...now, newRow(nextId.current++, first)])}
        >
          Add another model
        </Button>
      ) : null}
      <div className="flex flex-wrap items-end gap-3">
        <Field label="How many turns" className="w-40">
          <Select
            dense
            value={limit}
            disabled={starting}
            onChange={(event) => setLimit(Number(event.target.value))}
          >
            {TURN_LIMITS.map((value) => (
              <option key={value} value={value}>
                Newest {value}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="From the last" className="w-40">
          <Select
            dense
            value={days}
            disabled={starting}
            onChange={(event) => setDays(Number(event.target.value))}
          >
            {DAY_RANGES.map((value) => (
              <option key={value} value={value}>
                {value} days
              </option>
            ))}
          </Select>
        </Field>
        <Button type="submit" size="control" loading={starting}>
          Run evaluation
        </Button>
      </div>
      {error ? <Notice boxed>{error}</Notice> : null}
      <div className="space-y-1 text-xs text-ink-faint">
        <p>
          Each turn is sent to each chosen model with names, emails and phone numbers removed. The
          provider charges for it.
        </p>
        <p>A key you enter is used for this run only and is never saved.</p>
      </div>
    </form>
  );
}
