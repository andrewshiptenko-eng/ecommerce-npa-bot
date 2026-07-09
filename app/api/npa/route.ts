import { NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { getAllNpa } from "@/lib/models";
import { mockNpaList } from "@/lib/mock-data";

export async function GET() {
  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return NextResponse.json(mockNpaList);
  }

  const items = await getAllNpa();
  return NextResponse.json(items);
}
