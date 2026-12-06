import Parser from "rss-parser";

// Stage 1: take the latest QA vacancies from DOU and send them to Telegram.

const DOU_QA_FEED = "https://jobs.dou.ua/vacancies/feeds/?category=QA";
const HOW_MANY = 5;

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
  console.error("Fill TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the .env file.");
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
    // Drop "?utm_source=jobsrss" so the link is clean.
    link: (item.link ?? "").split("?")[0],
    publishedAt: item.pubDate ?? "",
  }));
}

export function formatMessage(vacancies: Vacancy[]): string {
  const lines = vacancies.map((v, i) => `${i + 1}. ${v.title}\n${v.link}`);
  return ["🔎 Fresh QA vacancies from DOU:", "", ...lines].join("\n\n");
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
  const vacancies = (await fetchDouVacancies()).slice(0, HOW_MANY);
  if (vacancies.length === 0) {
    console.log("No vacancies found in the feed.");
    return;
  }
  await sendTelegramMessage(formatMessage(vacancies));
  console.log(`Sent ${vacancies.length} vacancies to Telegram.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
