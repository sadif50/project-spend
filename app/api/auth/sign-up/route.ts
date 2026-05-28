import { ZodError, z } from "zod";

import { prisma } from "@/database/prisma";
import { hashPassword } from "@/server/auth/password";

const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
});

export async function POST(request: Request) {
  try {
    const payload = signUpSchema.parse(await request.json());

    const existing = await prisma.user.findUnique({
      where: { email: payload.email.toLowerCase() },
      select: { id: true },
    });

    if (existing) {
      return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const hashedPassword = await hashPassword(payload.password);

    await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email.toLowerCase(),
        hashedPassword,
      },
      select: {
        id: true,
      },
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: "Invalid sign-up payload." }, { status: 400 });
    }

    return Response.json({ error: "Unable to create your account." }, { status: 500 });
  }
}
