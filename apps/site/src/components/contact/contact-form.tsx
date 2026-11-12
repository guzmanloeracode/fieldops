"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  CONTACT_TOPICS,
  DEMO_TOPICS,
  LIMITS,
  TEAM_SIZES,
  validate,
  type Errors,
  type Field,
  type FieldError,
  type FormError,
  type FormKind,
} from "./limits";

// The contact and Book a demo form (SITE-06). It works without JavaScript — a plain post to /api/contact, which
// answers with a small page — and with JavaScript it checks fields as the server does, sends JSON, shows errors
// next to each field with a summary that takes focus, and a confirmation that takes focus after sending.
// All text arrives as props (SITE-08: no message bundle in the browser).

export interface ContactFormLabels {
  formTitle: string;
  submit: string;
  sending: string;
  required: string;
  optional: string;
  name: string;
  email: string;
  emailHint: string;
  company: string;
  teamSize: string;
  teamSizeNone: string;
  teamSizes: Record<string, string>;
  topic: string;
  topics: Record<string, string>;
  message: string;
  messageHint: string;
  honeypot: string;
  summaryTitle: string;
  sentTitle: string;
  sentBody: string;
  another: string;
  errors: Record<Field, Partial<Record<FieldError, string>>> & { form: Record<FormError, string> };
  /** Demo requests and waitlist entries: the message is optional and reads differently. */
  demoMessage?: string;
  demoMessageHint?: string;
  waitlistMessageHint: string;
}

type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; name: string; email: string };

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

export function ContactForm({
  kind,
  locale,
  labels,
  privacy,
}: {
  kind: FormKind;
  locale: "en" | "id";
  labels: ContactFormLabels;
  privacy: ReactNode;
}) {
  const topics: readonly string[] = kind === "demo" ? DEMO_TOPICS : CONTACT_TOPICS;
  const [topic, setTopic] = useState<string>(topics[0]!);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [enhanced, setEnhanced] = useState(false);
  /** Bumped on every failed attempt, so the summary takes focus again even when the errors are the same. */
  const [attempt, setAttempt] = useState(0);
  const opened = useRef(0);
  const summary = useRef<HTMLDivElement>(null);
  const sent = useRef<HTMLDivElement>(null);

  // Once hydrated, the form validates itself (noValidate) and ?topic=waitlist preselects the waitlist (Pricing).
  useEffect(() => {
    opened.current = performance.now();
    setEnhanced(true);
    const wanted = new URLSearchParams(window.location.search).get("topic");
    if (wanted && topics.includes(wanted)) setTopic(wanted);
  }, [topics]);

  useEffect(() => {
    if (status.state === "sent") sent.current?.focus();
  }, [status.state]);
  useEffect(() => {
    if (attempt) summary.current?.focus();
  }, [attempt]);

  const showProblems = (fieldErrors: Errors, problem: FormError | null) => {
    setErrors(fieldErrors);
    setFormError(problem);
    setAttempt((n) => n + 1);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status.state === "sending") return;
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const values = {
      name: data.name ?? "",
      email: data.email ?? "",
      company: data.company ?? "",
      team_size: data.team_size ?? "",
      topic,
      message: data.message ?? "",
    };
    const found = validate(kind, values);
    if (Object.keys(found).length) return showProblems(found, null);
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...values,
          kind,
          locale,
          website: data.website ?? "",
          elapsed_ms: Math.round(performance.now() - opened.current),
        }),
      });
      if (res.status === 201) {
        setErrors({});
        setFormError(null);
        setStatus({ state: "sent", name: values.name.trim(), email: values.email.trim() });
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { errors?: Errors & { form?: FormError } };
      setStatus({ state: "idle" });
      const { form: problem, ...fieldErrors } = body.errors ?? {};
      const known: FormError[] = ["too_fast", "rate_limited", "network", "invalid"];
      const formProblem: FormError | null =
        res.status === 429
          ? "rate_limited"
          : problem && known.includes(problem)
            ? problem
            : Object.keys(fieldErrors).length
              ? null
              : "invalid";
      showProblems(fieldErrors, formProblem);
    } catch {
      setStatus({ state: "idle" });
      showProblems({}, "network");
    }
  };

  if (status.state === "sent") {
    return (
      <div
        ref={sent}
        tabIndex={-1}
        role="status"
        className="border-success/40 bg-success/10 space-y-3 rounded-xl border p-6 focus:outline-none"
      >
        <h2 className="text-xl font-semibold">{fill(labels.sentTitle, { name: status.name })}</h2>
        <p className="text-muted-foreground">{fill(labels.sentBody, { email: status.email })}</p>
        <button
          type="button"
          className={buttonClass({ variant: "outline", size: "sm" })}
          onClick={() => {
            setStatus({ state: "idle" });
            opened.current = performance.now();
          }}
        >
          {labels.another}
        </button>
      </div>
    );
  }

  const messageOptional = kind === "demo" || topic === "waitlist";
  const errorList = (Object.entries(errors) as [Field, FieldError][]).filter(([, code]) => code);
  const fieldError = (f: Field) => {
    const code = errors[f];
    return code ? (labels.errors[f]?.[code] ?? labels.errors.form.invalid) : null;
  };
  const describe = (f: Field, hint?: boolean) =>
    [hint ? `${f}-hint` : null, errors[f] ? `${f}-error` : null].filter(Boolean).join(" ") || undefined;

  return (
    <form
      action="/api/contact"
      method="post"
      noValidate={enhanced}
      onSubmit={onSubmit}
      aria-labelledby="contact-form-title"
      className="space-y-6"
    >
      <h2 id="contact-form-title" className="text-xl font-semibold">
        {labels.formTitle}
      </h2>

      {errorList.length || formError ? (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          aria-labelledby="contact-summary-title"
          className="border-destructive/50 bg-destructive/10 rounded-lg border p-4 focus:outline-none"
        >
          <h3 id="contact-summary-title" className="font-semibold">
            {labels.summaryTitle}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {formError ? <li>{labels.errors.form[formError]}</li> : null}
            {errorList.map(([f]) => (
              <li key={f}>
                <a href={`#contact-${f}`} className="underline underline-offset-2">
                  {fieldError(f)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          field="name"
          label={labels.name}
          tag={labels.required}
          required
          autoComplete="name"
          maxLength={LIMITS.name}
          error={fieldError("name")}
          describedBy={describe("name")}
        />
        <TextField
          field="email"
          type="email"
          label={labels.email}
          tag={labels.required}
          required
          autoComplete="email"
          maxLength={LIMITS.email}
          hint={labels.emailHint}
          error={fieldError("email")}
          describedBy={describe("email", true)}
        />
        <TextField
          field="company"
          label={labels.company}
          tag={labels.optional}
          autoComplete="organization"
          maxLength={LIMITS.company}
          error={fieldError("company")}
          describedBy={describe("company")}
        />
        <Labelled
          field="team_size"
          label={labels.teamSize}
          tag={labels.optional}
          error={fieldError("team_size")}
        >
          <select
            id="contact-team_size"
            name="team_size"
            defaultValue=""
            aria-invalid={errors.team_size ? true : undefined}
            aria-describedby={describe("team_size")}
            className={inputClass(Boolean(errors.team_size))}
          >
            <option value="">{labels.teamSizeNone}</option>
            {TEAM_SIZES.map((s) => (
              <option key={s} value={s}>
                {labels.teamSizes[s]}
              </option>
            ))}
          </select>
        </Labelled>
      </div>

      <Labelled field="topic" label={labels.topic} tag={labels.required} error={fieldError("topic")}>
        <select
          id="contact-topic"
          name="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
          aria-invalid={errors.topic ? true : undefined}
          aria-describedby={describe("topic")}
          className={inputClass(Boolean(errors.topic))}
        >
          {topics.map((k) => (
            <option key={k} value={k}>
              {labels.topics[k]}
            </option>
          ))}
        </select>
      </Labelled>

      <Labelled
        field="message"
        label={kind === "demo" ? (labels.demoMessage ?? labels.message) : labels.message}
        tag={messageOptional ? labels.optional : labels.required}
        hint={
          kind === "demo"
            ? labels.demoMessageHint
            : topic === "waitlist"
              ? labels.waitlistMessageHint
              : labels.messageHint
        }
        error={fieldError("message")}
      >
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required={!messageOptional}
          minLength={messageOptional ? undefined : LIMITS.messageMin}
          maxLength={LIMITS.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describe("message", true)}
          className={cn(inputClass(Boolean(errors.message)), "h-auto min-h-36 py-2.5")}
        />
      </Labelled>

      {/* Honeypot: off-screen and inert, so people and assistive technology never reach it; bots fill it in. */}
      <div aria-hidden="true" inert className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">{labels.honeypot}</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">{privacy}</p>
        <button
          type="submit"
          className={cn(buttonClass({ size: "lg" }), "shrink-0")}
          aria-disabled={status.state === "sending" || undefined}
        >
          {status.state === "sending" ? labels.sending : labels.submit}
        </button>
      </div>
    </form>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    "border-input bg-background h-11 w-full rounded-lg border px-3 text-base shadow-xs sm:text-sm",
    "focus-visible:border-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-1",
    invalid && "border-destructive",
  );
}

function Labelled({
  field,
  label,
  tag,
  hint,
  error,
  children,
}: {
  field: Field;
  label: string;
  tag: string;
  hint?: string;
  error: string | null;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={`contact-${field}`}
        className="flex items-baseline justify-between gap-2 text-sm font-medium"
      >
        {label}
        <span className="text-muted-foreground text-xs font-normal">{tag}</span>
      </label>
      {children}
      {hint ? (
        <p id={`${field}-hint`} className="text-muted-foreground text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${field}-error`} className="text-destructive text-sm font-medium">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function TextField({
  field,
  label,
  tag,
  hint,
  error,
  describedBy,
  type = "text",
  required,
  autoComplete,
  maxLength,
}: {
  field: Field;
  label: string;
  tag: string;
  hint?: string;
  error: string | null;
  describedBy?: string;
  type?: "text" | "email";
  required?: boolean;
  autoComplete: string;
  maxLength: number;
}) {
  return (
    <Labelled field={field} label={label} tag={tag} hint={hint} error={error}>
      <input
        id={`contact-${field}`}
        name={field}
        type={type}
        required={required}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={inputClass(Boolean(error))}
      />
    </Labelled>
  );
}
