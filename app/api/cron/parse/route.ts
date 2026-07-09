import { NextResponse } from "next/server";
import { runParser } from "@/lib/parser";

export async function GET() {
  const result = await runParser();

  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    ...result,
  });
}
