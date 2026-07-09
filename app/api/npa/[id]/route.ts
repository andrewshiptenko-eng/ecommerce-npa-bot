import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { getNpaById } from "@/lib/models";
import { getMockNpaById } from "@/lib/mock-data";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const dbAvailable = await isDatabaseAvailable();

  let npa;
  if (!dbAvailable) {
    npa = getMockNpaById(id);
  } else {
    npa = await getNpaById(id);
  }

  if (!npa) {
    return NextResponse.json({ error: "НПА не найден" }, { status: 404 });
  }

  return NextResponse.json(npa);
}
