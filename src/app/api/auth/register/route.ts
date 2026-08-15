import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/auth/validations";
import { registerUser } from "@/lib/auth/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          details: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { userId } = await registerUser(result.data);

    return NextResponse.json({ userId });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EMAIL_ALREADY_EXISTS") {
        return NextResponse.json(
          { error: "EMAIL_ALREADY_EXISTS" },
          { status: 409 },
        );
      }
      if (error.message === "TENANT_SLUG_EXISTS") {
        return NextResponse.json(
          { error: "TENANT_SLUG_EXISTS" },
          { status: 409 },
        );
      }
    }
    return NextResponse.json(
      { error: "INTERNAL_ERROR" },
      { status: 500 },
    );
  }
}
