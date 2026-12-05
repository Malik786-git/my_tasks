import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/config/db";

export const dynamic = "force-dynamic";

/** Liveness + DB readiness probe (not affected by the fake-API simulation). */
export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ status: "ok", db: mongoose.connection.readyState === 1 ? "up" : "down" });
  } catch {
    return NextResponse.json({ status: "degraded", db: "down" }, { status: 503 });
  }
}
