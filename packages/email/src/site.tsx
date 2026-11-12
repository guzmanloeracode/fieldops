import { Button, Link, Text } from "@react-email/components";
import { Layout, button, paragraph } from "./layout";
import type { Dictionary, EmailLocale } from "./i18n";

// The operator's notice of a new message from the FieldOps Site forms (SITE-06, ADR 025). It goes to the operator
// only (OPERATOR_EMAIL), never to the visitor; replying answers the visitor (Reply-To).

export interface SiteInquiryEmailProps {
  kind: "contact" | "demo" | "waitlist";
  name: string;
  email: string;
  company: string | null;
  teamSize: string | null;
  topic: string | null;
  message: string;
  /** The visitor's language. */
  visitorLocale: string;
  /** The operator page. */
  url: string;
}

const COPY: Dictionary<{
  subject: Record<SiteInquiryEmailProps["kind"], (name: string) => string>;
  title: Record<SiteInquiryEmailProps["kind"], string>;
  fields: { name: string; email: string; company: string; team: string; topic: string; language: string };
  noMessage: string;
  reply: string;
  cta: string;
  footer: string;
  languages: Record<string, string>;
}> = {
  en: {
    subject: {
      contact: (n) => `New message from ${n}`,
      demo: (n) => `New demo request from ${n}`,
      waitlist: (n) => `${n} joined the Cloud Pro waitlist`,
    },
    title: { contact: "New message from the site", demo: "New demo request", waitlist: "New waitlist entry" },
    fields: {
      name: "Name",
      email: "Email",
      company: "Company",
      team: "Team size",
      topic: "Topic",
      language: "Language",
    },
    noMessage: "(no message)",
    reply: "Reply to this email to answer them.",
    cta: "Open the operator page",
    footer: "You get this email because OPERATOR_EMAIL is set on this FieldOps server.",
    languages: { en: "English", id: "Bahasa Indonesia" },
  },
  id: {
    subject: {
      contact: (n) => `Pesan baru dari ${n}`,
      demo: (n) => `Permintaan demo baru dari ${n}`,
      waitlist: (n) => `${n} masuk daftar tunggu Cloud Pro`,
    },
    title: {
      contact: "Pesan baru dari situs",
      demo: "Permintaan demo baru",
      waitlist: "Pendaftar baru daftar tunggu",
    },
    fields: {
      name: "Nama",
      email: "Email",
      company: "Perusahaan",
      team: "Ukuran tim",
      topic: "Topik",
      language: "Bahasa",
    },
    noMessage: "(tanpa pesan)",
    reply: "Balas email ini untuk menjawab pengirim.",
    cta: "Buka halaman operator",
    footer: "Anda menerima email ini karena OPERATOR_EMAIL diatur di server FieldOps ini.",
    languages: { en: "English", id: "Bahasa Indonesia" },
  },
};

export const siteInquirySubject = (p: Pick<SiteInquiryEmailProps, "kind" | "name">, locale: EmailLocale) =>
  COPY[locale].subject[p.kind](p.name);

export function SiteInquiryEmail(props: SiteInquiryEmailProps & { locale?: EmailLocale }) {
  const { locale = "en" } = props;
  const c = COPY[locale];
  const rows: [string, string | null][] = [
    [c.fields.name, props.name],
    [c.fields.email, props.email],
    [c.fields.company, props.company],
    [c.fields.team, props.teamSize],
    [c.fields.topic, props.topic],
    [c.fields.language, c.languages[props.visitorLocale] ?? props.visitorLocale],
  ];
  return (
    <Layout
      locale={locale}
      preview={siteInquirySubject(props, locale)}
      title={c.title[props.kind]}
      footer={c.footer}
    >
      {rows
        .filter(([, v]) => v)
        .map(([label, value]) => (
          <Text key={label} style={{ ...paragraph, margin: "0 0 4px" }}>
            <strong>{label}:</strong>{" "}
            {label === c.fields.email ? <Link href={`mailto:${value}`}>{value}</Link> : value}
          </Text>
        ))}
      <Text
        style={{
          ...paragraph,
          whiteSpace: "pre-wrap",
          backgroundColor: "#f4f6fa",
          borderRadius: 8,
          padding: "12px 14px",
          margin: "16px 0",
        }}
      >
        {props.message || c.noMessage}
      </Text>
      <Text style={{ ...paragraph, fontSize: 13, color: "#64748b" }}>{c.reply}</Text>
      <Button href={props.url} style={button}>
        {c.cta}
      </Button>
    </Layout>
  );
}
