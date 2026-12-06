import Parser from "rss-parser";
import { isWithinSendingHours } from "./schedule.ts";
import { loadSeen, saveSeen } from "./storage.ts";

// Stage 2: send only NEW QA vacancies from DOU, during 08:00–24:00 Kyiv time.

const DOU_QA_FEED = "https://jobs.dou.ua/vacancies/feeds/?category=QA";
const FIRST_RUN_LIMIT = 5; // on the very first run, send only the latest few
const PER_MESSAGE = 10; // Telegram limits message length, so split into chunks

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
  console.error("Fill TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (.env locally, Secrets on GitHub).");
  process.exit(1);
}

export type Vacancy = {
  title: string;
  link: string;
  publishedAt: string;
};

export async function fetchDouVacancies(): Promise<Vacancy[]> {
  const response = await fetch(DOU_QA_FEED, {
    headers: { "User-Agent": "Mozilla/5.0 (personal vacancy bot)" },
  });
  if (!response.ok) {
    throw new Error(`DOU RSS returned ${response.status}`);
  }

  const feed = await new Parser().parseString(await response.text());

  return feed.items.map((item) => ({
    title: item.title?.trim() ?? "(no title)",
    // Drop "?utm_source=jobsrss" so the link is clean and stable (used as the ID).
    link: (item.link ?? "").split("?")[0],
    publishedAt: item.pubDate ?? "",
  }));
}

export function formatMessage(vacancies: Vacancy[]): string {
  const lines = vacancies.map((v) => `• ${v.title}\n${v.link}`);
  return [`🔎 New QA vacancies from DOU (${vacancies.length}):`, ...lines].join("\n\n");
}

async function sendTelegramMessage(text: string): Promise<void> {
  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  });
  if (!response.ok) {
    throw new Error(`Telegram returned ${response.status}: ${await response.text()}`);
  }
}

async function main(): Promise<void> {
  // FORCE_SEND=1 skips the time check (handy for manual runs).
  if (!isWithinSendingHours() && process.env.FORCE_SEND !== "1") {
    console.log("Outside 08:00–24:00 Kyiv time. Skipping.");
    return;
  }

  const vacancies = await fetchDouVacancies();
  const seen = loadSeen();
  const isFirstRun = seen === null;
  const remembered = seen ?? new Set<string>();

  let fresh = vacancies.filter((v) => !remembered.has(v.link));
  if (isFirstRun) {
    fresh = fresh.slice(0, FIRST_RUN_LIMIT);
  }

  for (let i = 0; i < fresh.length; i += PER_MESSAGE) {
    await sendTelegramMessage(formatMessage(fresh.slice(i, i + PER_MESSAGE)));
  }

  // Remember everything currently in the feed, including what was skipped on the first run.
  // Saved only after sending succeeded, so a failed run will retry next time.
  for (const v of vacancies) remembered.add(v.link);
  saveSeen(remembered);

  console.log(`Feed: ${vacancies.length}, new sent: ${fresh.length}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
