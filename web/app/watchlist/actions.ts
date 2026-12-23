"use server";

import { revalidatePath } from "next/cache";
import { addToWatchlist, ApiError, removeFromWatchlist } from "@/lib/api";

/** Returns an error message to show, or null when the change was saved. */
export async function changeWatchlist(
  _previousError: string | null,
  form: FormData,
): Promise<string | null> {
  const symbol = String(form.get("symbol"));
  const change =
    form.get("change") === "add" ? addToWatchlist : removeFromWatchlist;

  try {
    await change(symbol);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      console.error(error);
      return "The change was not saved. Try again.";
    }
    // Refresh too: the list on screen may be older than the saved one.
    revalidatePath("/", "layout");
    return error.message;
  }
  revalidatePath("/", "layout");
  return null;
}
