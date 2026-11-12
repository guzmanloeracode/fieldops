import type { Locale } from "./locales";
import commonEn from "../../messages/en/common.json";
import homeEn from "../../messages/en/home.json";
import featuresEn from "../../messages/en/features.json";
import useCasesEn from "../../messages/en/useCases.json";
import pricingEn from "../../messages/en/pricing.json";
import changelogEn from "../../messages/en/changelog.json";
import blogEn from "../../messages/en/blog.json";
import contactEn from "../../messages/en/contact.json";
import legalEn from "../../messages/en/legal.json";
import commonId from "../../messages/id/common.json";
import homeId from "../../messages/id/home.json";
import featuresId from "../../messages/id/features.json";
import useCasesId from "../../messages/id/useCases.json";
import pricingId from "../../messages/id/pricing.json";
import changelogId from "../../messages/id/changelog.json";
import blogId from "../../messages/id/blog.json";
import contactId from "../../messages/id/contact.json";
import legalId from "../../messages/id/legal.json";

// One file per namespace and language (messages/<locale>/<namespace>.json). Indonesian follows the glossary in
// apps/web/messages/GLOSSARY.md; messages.test.ts checks both languages have the same keys.
const en = {
  common: commonEn,
  home: homeEn,
  features: featuresEn,
  useCases: useCasesEn,
  pricing: pricingEn,
  changelog: changelogEn,
  blog: blogEn,
  contact: contactEn,
  legal: legalEn,
};
const id = {
  common: commonId,
  home: homeId,
  features: featuresId,
  useCases: useCasesId,
  pricing: pricingId,
  changelog: changelogId,
  blog: blogId,
  contact: contactId,
  legal: legalId,
};

export type Messages = typeof en;
export const namespaces = Object.keys(en) as (keyof Messages)[];
export const messages: Record<Locale, Messages> = { en, id: id as Messages };
