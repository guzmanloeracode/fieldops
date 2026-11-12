import type { Metadata } from "next";
import { mono, sans } from "@/lib/fonts";
import "./globals.css";

// The 404 page for any unknown address (nginx serves it as /404.html). It sits outside both language layouts, so it
// speaks both languages.
export const metadata: Metadata = { title: "Page not found · FieldOps", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="bg-background text-foreground flex min-h-dvh items-center justify-center font-sans antialiased">
        <main className="mx-auto max-w-xl space-y-8 px-6 py-24 text-center">
          <p className="text-primary font-mono text-sm font-semibold">404</p>
          <div className="space-y-3">
            <h1 className="text-display-2 font-semibold tracking-tight">Page not found</h1>
            <p className="text-muted-foreground">The page you asked for doesn&apos;t exist or has moved.</p>
          </div>
          <div className="space-y-3" lang="id">
            <h2 className="text-xl font-semibold">Halaman tidak ditemukan</h2>
            <p className="text-muted-foreground">Halaman yang Anda cari tidak ada atau sudah dipindahkan.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="/"
              className="bg-primary text-primary-foreground rounded-lg px-4 py-2.5 text-sm font-medium"
            >
              Back to home
            </a>
            <a
              href="/id"
              lang="id"
              className="border-border rounded-lg border px-4 py-2.5 text-sm font-medium"
            >
              Kembali ke beranda
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
