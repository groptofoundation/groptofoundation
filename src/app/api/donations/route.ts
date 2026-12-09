import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !Number.isFinite(Number(body.amount)) || Number(body.amount) <= 0
    || !body.donorName || !body.donorEmail || !body.donorPhone) {
    return NextResponse.json({ error: "Please provide valid donor details and an amount." }, { status: 400 });
  }

  return NextResponse.json(
    { error: "Online checkout is currently unavailable. See the Donate page for available payment options." },
    { status: 503 }
  );
}
