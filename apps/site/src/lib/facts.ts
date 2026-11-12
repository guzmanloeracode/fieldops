import facts from "@/generated/facts.json";

// Facts read from the repository at build time (scripts/facts.mjs).
export interface Release {
  version: string;
  title: string | null;
  date: string;
  markdown: string;
}

export const appVersion: string = facts.appVersion;
export const releases: Release[] = facts.releases;
export const releaseCount: number = facts.releaseCount;
export const adrCount: number = facts.adrCount;
export const e2eTests: number = facts.e2eTests;
