"use server";

import { updateSettings } from "@/services/settings";
import { requireUserId } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { Currency } from "@/db/schema";
import type { ActionResult } from "@/types/actions";

export async function changeCurrency(currency: Currency): Promise<ActionResult> {
  const userId = await requireUserId();
  try {
    await updateSettings(userId, currency);
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    console.error("Error updating settings:", error);
    return { success: false, error: "Wystąpił błąd podczas zmiany waluty" };
  }
}
