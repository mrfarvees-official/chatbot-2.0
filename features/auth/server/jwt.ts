import "server-only";
import { io } from "next/cache";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";
import { getAuthConfig } from "./config";
import type { SessionPayload } from "../types";

const claimsSchema = z.object({
    sub: z.string().regex(/^[1-9]\d*$/),
    sid: z.string().uuid(),
    token_type: z.literal("session"),
});

export async function signSessionToken(
    payload: SessionPayload,
    expiresAt: Date,
): Promise<string> {
    const config = getAuthConfig();

    return new SignJWT({
        sid: payload.sessionId,

        token_type: "session",
    })
        .setProtectedHeader({
            alg: "HS256",
            typ: "JWT",
        })
        .setSubject(String(payload.userId))
        .setIssuer(config.issuer)
        .setAudience(config.audience)
        .setIssuedAt()
        .setExpirationTime(
            Math.floor(expiresAt.getTime() / 1000)
        )
        .sign(config.secret);
}

export async function verifySessionToken(
    token: string,
): Promise<SessionPayload | null> {
    // jose reads the current time to validate token expiry.
    await io();
    const config = getAuthConfig();

    try {
        const { payload } = await jwtVerify(
            token,
            config.secret,
            {
                algorithms: ["HS256"],

                issuer: config.issuer,

                audience: config.audience,

                requiredClaims: [
                    "sub",
                    "sid",
                    "iat",
                    "exp",
                ],
            },
        );

        const result = claimsSchema.safeParse(payload);

        if (!result.success) {
            return null;
        }

        const userId = Number(result.data.sub);

        if (
            !Number.isSafeInteger(userId) ||
            userId > 2147483647
        ) {
            return null;
        }

        return {
            userId,
            sessionId: result.data.sid,
        };
    } catch {
        return null;
    }
}
