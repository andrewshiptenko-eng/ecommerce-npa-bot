const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN не задан в переменных окружения");
  process.exit(1);
}

const TELEGRAM_API = `https://api.telegram.org/bot${token}`;
const BOT_API_URL = process.env.BOT_API_URL ?? "http://localhost:8080/api/bot";

let lastUpdateId = 0;

async function poll() {
  try {
    const url = `${TELEGRAM_API}/getUpdates?timeout=30&offset=${lastUpdateId + 1}`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data.ok || !data.result?.length) return;

    for (const update of data.result) {
      try {
        await fetch(BOT_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(update),
        });
        console.log(
          `[${new Date().toISOString()}] processed update ${update.update_id}`
        );
      } catch (err) {
        console.error(
          `[${new Date().toISOString()}] error processing update ${update.update_id}:`,
          err
        );
      }
      lastUpdateId = update.update_id;
    }
  } catch (err) {
    console.error(`[${new Date().toISOString()}] poll error:`, err);
  }
}

async function main() {
  console.log("[dev-bot-poll] Starting long-polling for Telegram updates...");
  console.log(`[dev-bot-poll] Bot API URL: ${BOT_API_URL}`);
  console.log("");

  while (true) {
    await poll();
    await new Promise((r) => setTimeout(r, 1000));
  }
}

main().catch(console.error);
