import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/auth/validations";
import { loginUser } from "@/lib/auth/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { userId } = await loginUser(result.data);

    return NextResponse.json({ userId });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
      return NextResponse.json(
        { error: "INVALID_CREDENTIALS" },
        { status: 401 },
      );
    }
    return NextResponse.json(
      { error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }
}
