#!/usr/bin/env bash
set -euo pipefail

BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
WEBHOOK_URL="${1:-}"

if [ -z "$BOT_TOKEN" ]; then
  if [ -f .env.docker ]; then
    source <(grep TELEGRAM_BOT_TOKEN .env.docker | sed 's/ //g')
    BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
  fi
fi

if [ -z "$BOT_TOKEN" ]; then
  echo "ERROR: TELEGRAM_BOT_TOKEN not set" >&2
  exit 1
fi

if [ -z "$WEBHOOK_URL" ]; then
  echo "Usage: $0 <webhook-url>"
  echo "Example: $0 https://example.com/api/bot"
  echo ""
  echo "Set WEBHOOK_URL=empty to delete the webhook."
  exit 1
fi

if [ "$WEBHOOK_URL" = "empty" ]; then
  echo "Deleting webhook..."
  curl -s "https://api.telegram.org/bot${BOT_TOKEN}/deleteWebhook" | python3 -m json.tool
  exit 0
fi

echo "Setting webhook to: $WEBHOOK_URL"
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${WEBHOOK_URL}" | python3 -m json.tool

echo ""
echo "Verifying..."
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo" | python3 -m json.tool