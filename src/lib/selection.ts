import type { Selection } from "@react-types/shared";

// Zamienia zaznaczenie listy wielokrotnego wyboru na tablicę identyfikatorów
export function selectionToIds(keys: Selection, allIds: string[]): string[] {
  return keys === "all" ? allIds : Array.from(keys, String);
}
