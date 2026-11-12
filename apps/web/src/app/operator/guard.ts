import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { env } from "@/env";
import { isOperator } from "@/lib/operator-auth";

/**
 * The operator page and its actions check the Basic auth credentials again (proxy.ts sends the challenge). Without
 * OPERATOR_PASSWORD, or with wrong credentials, the page doesn't exist.
 */
export async function requireOperator(): Promise<void> {
  if (!env.OPERATOR_PASSWORD) notFound();
  const h = await headers();
  if (!(await isOperator(h.get("authorization"), env.OPERATOR_PASSWORD))) notFound();
}
