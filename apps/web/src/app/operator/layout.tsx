import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Operator", robots: { index: false, follow: false } };

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">{children}</main>;
}
