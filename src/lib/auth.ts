import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const JWT_SECRET = process.env.JWT_SECRET;
export const TOKEN_COOKIE_NAME = "gropto_admin_token";

export interface SessionPayload {
  userId: string;
  name: string;
  email: string;
  roleName: string;
  roleLabel: string;
  permissions: string[];
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function signToken(payload: SessionPayload): string {
  if (!JWT_SECRET) throw new Error("JWT_SECRET is required for staff sign-in.");
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): SessionPayload | null {
  if (!JWT_SECRET) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { role: true },
    });

    if (!dbUser || dbUser.status !== "ACTIVE") {
      return null;
    }

    return {
      userId: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      roleName: dbUser.role.name,
      roleLabel: dbUser.role.label,
      permissions: JSON.parse(dbUser.role.permissions || "[]"),
    };
  } catch {
    return null;
  }
}

export function hasPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  if (userPermissions.includes("all")) return true;
  return userPermissions.includes(requiredPermission);
}

