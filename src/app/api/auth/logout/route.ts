import { NextResponse } from "next/server";
import { logoutUser } from "@/lib/auth/service";

export async function POST() {
  try {
    await logoutUser();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }
}
