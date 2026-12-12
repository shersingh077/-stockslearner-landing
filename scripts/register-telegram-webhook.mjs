import fs from "node:fs";

const envPath = new URL("../.env.local", import.meta.url);
const env = {};
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const index = line.indexOf("=");
    if (index > 0 && !line.startsWith("#")) env[line.slice(0, index)] = line.slice(index + 1);
  }
}

const token = env.TELEGRAM_BOT_TOKEN;
const secret = env.TELEGRAM_WEBHOOK_SECRET;
const url = process.argv[2] || "https://stockslearner.online/api/telegram/webhook";
if (!token || !secret) {
  console.error("Missing Telegram environment values.");
  process.exit(1);
}

const webhookUrl = `https://api.telegram.org/bot${token}/setWebhook`;
const response = await fetch(webhookUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    url,
    secret_token: secret,
    allowed_updates: ["channel_post", "edited_channel_post"],
  }),
});
const result = await response.json();
if (!response.ok || result.ok !== true) {
  console.error("Webhook registration failed.");
  process.exit(1);
}
console.log("Webhook registered.");
