import { NextRequest, NextResponse } from "next/server";
import {
  handleStart,
  handleHelp,
  handleLast,
  handleStop,
  handleUnknownCommand,
} from "@/lib/bot";

export async function POST(request: NextRequest) {
  const update = await request.json();

  let chatId: string | undefined;
  let text: string | undefined;

  if (update.message?.text) {
    chatId = String(update.message.chat.id);
    text = update.message.text;
  } else if (update.callback_query?.data) {
    chatId = String(update.callback_query.message.chat.id);
    text = update.callback_query.data;
  }

  if (!chatId || !text) {
    return NextResponse.json(
      { error: "Некорректный update от Telegram" },
      { status: 400 }
    );
  }

  const command = text.trim().toLowerCase();

  switch (command) {
    case "/start":
      await handleStart(chatId);
      break;
    case "/stop":
      await handleStop(chatId);
      break;
    case "/last":
      await handleLast(chatId);
      break;
    case "/help":
      await handleHelp(chatId);
      break;
    default:
      await handleUnknownCommand(chatId);
      break;
  }

  return NextResponse.json({ ok: true });
}
