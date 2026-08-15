import "server-only";
import { hash, compare } from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { createSession, deleteSession } from "@/lib/auth/session";

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
  tenantName: string;
}): Promise<{ userId: string }> {
  const { name, email, password, tenantName } = params;

  const existing = await prisma.user.findUnique({
    where: { email },
  });
  if (existing) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const slug = generateSlug(tenantName);
  const slugConflict = await prisma.tenant.findUnique({ where: { slug } });
  if (slugConflict) {
    throw new Error("TENANT_SLUG_EXISTS");
  }

  const passwordHash = await hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: passwordHash,
    },
  });

  await prisma.tenant.create({
    data: {
      name: tenantName,
      slug,
      members: {
        create: {
          userId: user.id,
          role: "OWNER",
        },
      },
    },
  });

  await createSession(user.id);

  return { userId: user.id };
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ userId: string }> {
  const { email, password } = params;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const valid = await compare(password, user.password);
  if (!valid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  await createSession(user.id);

  return { userId: user.id };
}

export async function logoutUser(): Promise<void> {
  await deleteSession();
}

function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `tenant-${Date.now()}`;
}
