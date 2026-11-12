import { Geist, Geist_Mono } from "next/font/google";

// The app's typefaces (SITE-03), self-hosted by next/font at build time.
export const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
export const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
