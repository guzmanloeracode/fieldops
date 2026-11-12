"use server";
import { deleteSiteInquiry, setSiteInquiryStatus } from "@fieldops/db";
import { SITE_INQUIRY_STATUSES, type SiteInquiryStatus } from "@fieldops/shared";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db";
import { requireOperator } from "./guard";

// Operator actions on site inquiries (ADR 025). Plain form posts, so they also work without JavaScript.

const idSchema = z.uuid();

export async function setInquiryStatusAction(formData: FormData): Promise<void> {
  await requireOperator();
  const id = idSchema.safeParse(formData.get("id"));
  const status = z.enum(SITE_INQUIRY_STATUSES).safeParse(formData.get("status"));
  if (!id.success || !status.success) return;
  await setSiteInquiryStatus(db, id.data, status.data as SiteInquiryStatus);
  revalidatePath("/operator");
}

export async function deleteInquiryAction(formData: FormData): Promise<void> {
  await requireOperator();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  await deleteSiteInquiry(db, id.data);
  revalidatePath("/operator");
}
