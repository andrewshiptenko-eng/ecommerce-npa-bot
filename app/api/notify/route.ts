import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendTelegramNotification } from "@/lib/messenger";

const notifySchema = z.object({
  title: z.string().min(1).max(500),
  date: z.string().min(1).max(50),
  summary: z.string().min(1).max(2000),
  sourceUrl: z.string().url().max(1000),
  sourceName: z.string().min(1).max(200),
});

export async function POST(request: NextRequest) {
  const parsed = notifySchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Некорректные данные", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = await sendTelegramNotification(parsed.data);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
