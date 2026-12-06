import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Remembers which vacancies were already sent, so the same one never comes twice.
// Stored as a list of vacancy links in data/seen.json.

const SEEN_FILE = "data/seen.json";
const MAX_REMEMBERED = 2000; // keep the file small: forget the oldest ones

export function loadSeen(): Set<string> | null {
  if (!existsSync(SEEN_FILE)) return null; // null = first run ever
  const links = JSON.parse(readFileSync(SEEN_FILE, "utf8")) as string[];
  return new Set(links);
}

export function saveSeen(seen: Set<string>): void {
  const links = [...seen].slice(-MAX_REMEMBERED);
  mkdirSync(dirname(SEEN_FILE), { recursive: true });
  writeFileSync(SEEN_FILE, JSON.stringify(links, null, 2));
}
