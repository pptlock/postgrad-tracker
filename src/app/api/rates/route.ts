import { NextResponse } from "next/server";
import { getVndRates } from "@/lib/currency";

export async function GET() {
  const result = await getVndRates();
  return NextResponse.json(result);
}
