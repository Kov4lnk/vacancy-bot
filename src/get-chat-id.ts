// Helper: prints your chat ID.
// First send any message to your bot in Telegram, then run: npm run chat-id

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error("Fill TELEGRAM_BOT_TOKEN in the .env file first.");
  process.exit(1);
}

type Update = { message?: { chat: { id: number; first_name?: string; username?: string } } };

const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
const data = (await response.json()) as { ok: boolean; result: Update[]; description?: string };

if (!data.ok) {
  console.error(`Telegram error: ${data.description}`);
  process.exit(1);
}

const chats = data.result.flatMap((u) => (u.message ? [u.message.chat] : []));

if (chats.length === 0) {
  console.log("No messages yet. Send any message to your bot in Telegram and run this again.");
} else {
  const chat = chats[chats.length - 1];
  console.log(`Your chat ID: ${chat.id}  (${chat.first_name ?? ""} @${chat.username ?? ""})`);
  console.log("Put it into .env as TELEGRAM_CHAT_ID");
}
