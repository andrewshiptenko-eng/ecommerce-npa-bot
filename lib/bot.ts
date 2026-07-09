import { sendBotMessage } from "./messenger";
import { getAllNpa, addSubscriber, removeSubscriber } from "./models";
import { isDatabaseAvailable } from "./db";
import {
  mockNpaList,
  addMockSubscriber,
  removeMockSubscriber,
} from "./mock-data";

const WELCOME_MESSAGE = [
  "🤖 Бот мониторинга НПА",
  "",
  "Привет! Я бот, который отслеживает новые нормативно-правовые акты (НПА) в сфере электронной торговли.",
  "",
  "Я умею:",
  "• Автоматически присылать уведомления о новых НПА",
  "• Показывать последние 5 НПА по команде /last",
  "• Отвечать на вопросы по команде /help",
  "",
  "Ты подписан на уведомления о новых НПА. Чтобы отписаться, используй /stop.",
  "",
  "Используй /help, чтобы увидеть все доступные команды.",
].join("\n");

const HELP_MESSAGE = [
  "🤖 Доступные команды:",
  "",
  "/start — Приветствие и подписка на уведомления",
  "/stop — Отписка от уведомлений",
  "/last — Последние 5 НПА",
  "/help — Список команд",
].join("\n");

const UNSUBSCRIBED_MESSAGE = "✅ Ты отписан от уведомлений о новых НПА.";
const UNKNOWN_COMMAND_MESSAGE =
  "Неизвестная команда. Используй /help, чтобы увидеть список доступных команд.";

function formatNpaList(
  npaList: Array<{
    title: string;
    date: string;
    summary: string;
    sourceUrl: string;
    sourceName: string;
  }>
): string {
  if (npaList.length === 0) {
    return "📋 НПА не найдены.";
  }

  const items = npaList.map(
    (npa, i) =>
      `${i + 1}. ${npa.title} — ${npa.date}\n   ${npa.summary}\n   Источник: ${npa.sourceName}\n   ${npa.sourceUrl}`
  );

  return [`📋 Последние ${npaList.length} НПА:`, "", ...items].join("\n\n");
}

export async function handleStart(chatId: string) {
  const dbAvailable = await isDatabaseAvailable();
  if (dbAvailable) {
    await addSubscriber(chatId);
  } else {
    addMockSubscriber(chatId);
  }

  return sendBotMessage(chatId, WELCOME_MESSAGE);
}

export async function handleStop(chatId: string) {
  const dbAvailable = await isDatabaseAvailable();
  if (dbAvailable) {
    await removeSubscriber(chatId);
  } else {
    removeMockSubscriber(chatId);
  }

  return sendBotMessage(chatId, UNSUBSCRIBED_MESSAGE);
}

export async function handleHelp(chatId: string) {
  return sendBotMessage(chatId, HELP_MESSAGE);
}

export async function handleLast(chatId: string) {
  let npaList: Array<{
    title: string;
    date: string;
    summary: string;
    sourceUrl: string;
    sourceName: string;
  }>;

  const dbAvailable = await isDatabaseAvailable();
  if (dbAvailable) {
    const allNpa = await getAllNpa();
    npaList = allNpa.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  } else {
    npaList = [...mockNpaList]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }

  const text = formatNpaList(npaList);
  return sendBotMessage(chatId, text);
}

export function handleUnknownCommand(chatId: string) {
  return sendBotMessage(chatId, UNKNOWN_COMMAND_MESSAGE);
}
