"use server";

import { z } from "zod";

import { findJudgeModels, startJudge } from "@/app/(admin)/agent-observability/_lib/api";
import { MAX_JUDGES } from "@/app/(admin)/agent-observability/_lib/evals";
import { permissionProblem } from "@/lib/api/admin";
import { getAdminSessionToken } from "@/lib/auth/session";

// API keys pass through here to the admin API and are never logged or returned.

const SIGNED_OUT = "Your session has ended. Sign in again.";
const NOT_REACHED = "The admin service did not answer. Try again in a moment.";

const provider = z.enum(["openai", "anthropic", "gemini", "qwen"], "Choose a provider.");
const apiKey = z
  .string()
  .trim()
  .max(400, "The API key is too long.")
  .regex(/^[\x21-\x7e]*$/, "The API key has a space or an unusual character in it.")
  .transform((key) => key || null);

const keyCheck = z.object({ provider, apiKey });
const evaluation = z.object({
  judges: z
    .array(
      z.object({
        provider,
        model: z
          .string()
          .trim()
          .min(1, "Choose a model.")
          .max(120, "The model name is too long.")
          .regex(/^[A-Za-z0-9._:/-]+$/, "The model name has a character that is not allowed."),
        apiKey,
      }),
    )
    .min(1, "Choose at least one model.")
    .max(MAX_JUDGES, `Choose up to ${MAX_JUDGES} models.`)
    .refine(
      (judges) => new Set(judges.map((j) => `${j.provider} ${j.model}`)).size === judges.length,
      "The same model is there twice. Change or remove one.",
    ),
  limit: z.number().int().min(1).max(50),
  days: z.number().int().min(1).max(90),
});

const problem = (error: z.ZodError) => ({
  error: error.issues[0]?.message ?? "Check the form and try again.",
});

export async function loadModels(
  input: z.input<typeof keyCheck>,
): Promise<{ models: string[] } | { error: string }> {
  const parsed = keyCheck.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const token = await getAdminSessionToken();
  if (!token) return { error: SIGNED_OUT };
  const denied = await permissionProblem(token, "evals.run");
  if (denied) return { error: denied };
  try {
    const answer = await findJudgeModels(token, parsed.data.provider, parsed.data.apiKey);
    return "error" in answer ? answer : { models: answer.data.models };
  } catch {
    return { error: NOT_REACHED };
  }
}

export async function startEvaluation(
  input: z.input<typeof evaluation>,
): Promise<{ batchId: string } | { error: string }> {
  const parsed = evaluation.safeParse(input);
  if (!parsed.success) return problem(parsed.error);
  const token = await getAdminSessionToken();
  if (!token) return { error: SIGNED_OUT };
  const denied = await permissionProblem(token, "evals.run");
  if (denied) return { error: denied };
  const { judges, limit, days } = parsed.data;
  try {
    const answer = await startJudge(token, {
      judges: judges.map((j) => ({ provider: j.provider, model: j.model, api_key: j.apiKey })),
      limit,
      days,
    });
    return "error" in answer ? answer : { batchId: answer.data.batch_id };
  } catch {
    return { error: NOT_REACHED };
  }
}
