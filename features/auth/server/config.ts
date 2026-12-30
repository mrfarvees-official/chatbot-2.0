import "server-only";

import { z } from "zod";

const schema = z.object({
    AUTH_JWT_SECRET: z.string().regex(/^[a-fA-F0-9]{64}$/),

    AUTH_JWT_ISSUER: z.string()
        .min(1)
        .default("chatbot-2.0"),

    AUTH_JWT_AUDIENCE: z.string()
        .min(1)
        .default("chatbot-web"),

    AUTH_SESSION_TTL: z.coerce.number()
        .int()
        .positive()
        .max(2592000)
        .default(604800),
});

const secure = process.env.NODE_ENV === "production";

export const sessionCookie = {
    name: secure ? "__Host-session" : "session",

    httpOnly: true,

    secure,

    sameSite: "lax" as const,

    path: "/",
};

export function getAuthConfig() {
    const env = schema.parse({
        AUTH_JWT_SECRET: process.env.AUTH_JWT_SECRET ?? process.env.AUTH_SECRET,
        AUTH_JWT_ISSUER: process.env.AUTH_JWT_ISSUER ?? process.env.AUTH_ISSUER,
        AUTH_JWT_AUDIENCE: process.env.AUTH_JWT_AUDIENCE ?? process.env.AUTH_AUDIENCE,
        AUTH_SESSION_TTL: process.env.AUTH_SESSION_TTL,
    });

    return {
        secret: Buffer.from(env.AUTH_JWT_SECRET, "hex"),

        algorithm: "HS256" as const,

        issuer: env.AUTH_JWT_ISSUER,

        audience: env.AUTH_JWT_AUDIENCE,

        sessionTTL: env.AUTH_SESSION_TTL,
    };
}
