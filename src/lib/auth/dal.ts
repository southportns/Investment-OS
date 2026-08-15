import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { decrypt, getSessionToken } from "@/lib/auth/session";
import type { User } from "@/generated/prisma/client";

export const verifySession = cache(async () => {
  const token = await getSessionToken();
  const payload = await decrypt(token);

  if (!payload?.userId) {
    redirect("/login");
  }

  return { userId: payload.userId };
});

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await verifySession().catch(() => null);
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      password: true,
      createdAt: true,
      updatedAt: true,
    },
  });
});
