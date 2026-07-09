export interface NotificationMessage {
  title: string;
  date: string;
  summary: string;
  sourceUrl: string;
  sourceName: string;
}

function formatMessage(data: NotificationMessage): string {
  return [
    "НОВЫЙ НОРМАТИВНО-ПРАВОВОЙ АКТ",
    "",
    `Название: ${data.title}`,
    `Дата публикации: ${data.date}`,
    `Краткая сводка: ${data.summary}`,
    `Источник: ${data.sourceName}`,
    `Ссылка: ${data.sourceUrl}`,
  ].join("\n");
}

function getTelegramConfig(): { token: string; chatId: string } | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return null;
  }

  return { token, chatId };
}

export async function sendBotMessage(
  chatId: string,
  text: string
): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    return {
      ok: false,
      error:
        "Telegram Bot не настроен. Укажите TELEGRAM_BOT_TOKEN в переменных окружения.",
    };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      }
    );

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Telegram API вернул ошибку ${response.status}: ${body}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Не удалось отправить сообщение: ${err.message}`
          : "Не удалось отправить сообщение: неизвестная ошибка",
    };
  }
}

export async function sendTelegramNotification(
  data: NotificationMessage
): Promise<{ ok: boolean; error?: string }> {
  const config = getTelegramConfig();

  if (!config) {
    return {
      ok: false,
      error:
        "Telegram Bot не настроен. Укажите TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID в переменных окружения.",
    };
  }

  const text = formatMessage(data);

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${config.token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: config.chatId,
          text,
        }),
      }
    );

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return {
        ok: false,
        error: `Telegram API вернул ошибку ${response.status}: ${body}`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `Не удалось отправить сообщение: ${err.message}`
          : "Не удалось отправить сообщение: неизвестная ошибка",
    };
  }
}

export async function broadcastToAllSubscribers(
  data: NotificationMessage
): Promise<{ sent: number; errors: string[] }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token) {
    return {
      sent: 0,
      errors: [
        "Telegram Bot не настроен. Укажите TELEGRAM_BOT_TOKEN в переменных окружения.",
      ],
    };
  }

  const { isDatabaseAvailable } = await import("./db");
  const dbAvailable = await isDatabaseAvailable();

  let chatIds: string[];

  if (dbAvailable) {
    const { getAllSubscribers } = await import("./models");
    const subscribers = await getAllSubscribers();
    chatIds = subscribers.map((s) => s.chatId);
  } else {
    const { getAllMockSubscribers } = await import("./mock-data");
    chatIds = getAllMockSubscribers();
  }

  if (chatIds.length === 0) {
    return { sent: 0, errors: [] };
  }

  const text = formatMessage(data);
  const errors: string[] = [];
  let sent = 0;

  for (const chatId of chatIds) {
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text }),
        }
      );

      if (response.ok) {
        sent++;
      } else {
        const body = await response.text().catch(() => "");
        errors.push(
          `Ошибка отправки chatId ${chatId}: Telegram API ${response.status}: ${body}`
        );
      }
    } catch (err) {
      errors.push(
        `Ошибка отправки chatId ${chatId}: ${err instanceof Error ? err.message : "Unknown"}`
      );
    }
  }

  return { sent, errors };
}
