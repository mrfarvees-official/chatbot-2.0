import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

import type { Kysely } from "kysely";
import type { Database } from "@/db/database";
import type { ID } from "@/db/types/common";

import { db, dbDialect } from "@/lib/db";

import {
    getAuthConfig,
    sessionCookie,
} from "./config";

import {
    signSessionToken,
    verifySessionToken,
} from "./jwt";

import type { AuthSession } from "../types";

export function databaseTimestamp(date = new Date()) {
    return dbDialect === "sqlite"
        ? date.toISOString()
        : date;
}

export async function createSession(
    executor: Kysely<Database>,
    userId: ID,
) {
    const config = getAuthConfig();

    const sessionId = randomUUID();

    const expiresAt = new Date(
        (Math.floor(Date.now() / 1000) +
            config.sessionTTL) * 1000
    );

    const token = await signSessionToken(
        {
            userId,
            sessionId,
        },
        expiresAt,
    );

    await executor
        .insertInto("user_sessions")
        .values({
            id: sessionId,
            user_id: userId,
            expires_at: databaseTimestamp(expiresAt),
            revoked_at: null,
        })
        .execute();

    return {
        token,
        expiresAt,
    };
}

export async function setSessionCookie(
    token: string,
    expiresAt: Date,
) {
    const store = await cookies();

    store.set({
        ...sessionCookie,
        value: token,
        expires: expiresAt,
    });
}

export const getSession = cache(
    async (): Promise<AuthSession | null> => {
        const store = await cookies();

        const token = store.get(
            sessionCookie.name
        )?.value;

        if (!token) {
            return null;
        }

        const claims = await verifySessionToken(token);

        if (!claims) {
            return null;
        }

        const session = await db
            .selectFrom("user_sessions as session")
            .innerJoin(
                "users as user",
                "user.id",
                "session.user_id",
            )
            .select([
                "session.id as session_id",
                "session.expires_at",

                "user.id as user_id",
                "user.first_name",
                "user.last_name",
                "user.email",
                "user.avatar_url",
                "user.email_verified_at",
                "user.mfa_enabled",
            ])
            .where("session.id", "=", claims.sessionId)
            .where("session.user_id", "=", claims.userId)
            .where("session.revoked_at", "is", null)
            .where(
                "session.expires_at",
                ">",
                databaseTimestamp(),
            )
            .where("user.status", "=", "active")
            .where("user.deleted_at", "is", null)
            .executeTakeFirst();

        if (!session || session.mfa_enabled) {
            return null;
        }

        return {
            id: session.session_id,

            expiresAt: new Date(
                session.expires_at
            ).toISOString(),

            user: {
                id: session.user_id,

                firstName: session.first_name,

                lastName: session.last_name,

                email: session.email,

                avatarUrl: session.avatar_url,

                emailVerified:
                    session.email_verified_at !== null,
            },
        };
    },
);

export async function getCurrentUser() {
    const session = await getSession();

    return session?.user ?? null;
}

export async function revokeCurrentSession() {
    const store = await cookies();

    const token = store.get(
        sessionCookie.name
    )?.value;

    if (token) {
        const claims = await verifySessionToken(token);

        if (claims) {
            await db
                .updateTable("user_sessions")
                .set({
                    revoked_at: databaseTimestamp(),
                })
                .where("id", "=", claims.sessionId)
                .where("user_id", "=", claims.userId)
                .where("revoked_at", "is", null)
                .execute();
        }
    }

    store.set({
        ...sessionCookie,
        value: "",
        maxAge: 0,
    });
}