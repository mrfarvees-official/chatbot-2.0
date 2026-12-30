import "server-only";

import { randomBytes } from "node:crypto";

import { db } from "@/lib/db";
import { createWorkspaceOwner } from "./create-workspace-owner";

import {
    hashPassword,
    verifyPassword,
} from "./password";

import {
    createSession,
    setSessionCookie,
    databaseTimestamp,
} from "./session";

import type {
    LoginInput,
    SignupInput,
} from "../schema";

export class AuthError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "AuthError";
    }
}

let dummyHash: Promise<string> | undefined;

function getDummyHash() {
    return dummyHash ??= hashPassword(
        randomBytes(32).toString("hex")
    );
}

export const authService = {

    async signup(input: SignupInput, onboarding: { plan: "free" | "trial"; token: string }): Promise<void> {
        const passwordHash = await hashPassword(
            input.password
        );

        const now = databaseTimestamp();

        const session = await db
            .transaction()
            .execute(async trx => {

                const userId = await createWorkspaceOwner(
                    trx, input, passwordHash, randomBytes(16).toString("hex"), now, true, onboarding,
                );
                return createSession(trx, userId);
            });

        await setSessionCookie(
            session.token,
            session.expiresAt,
        );
    },

    async login(input: LoginInput): Promise<void> {
        const user = await db
            .selectFrom("users")
            .select([
                "id",
                "password_hash",
                "status",
                "mfa_enabled",
                "locked_until",
            ])
            .where("email", "=", input.email)
            .where("deleted_at", "is", null)
            .executeTakeFirst();

        const passwordHash =
            user?.password_hash ?? await getDummyHash();

        const passwordValid = await verifyPassword(
            input.password,
            passwordHash,
        );

        const locked = user?.locked_until
            ? new Date(user.locked_until).getTime() > Date.now()
            : false;

        if (
            !user ||
            !user.password_hash ||
            !passwordValid ||
            user.status !== "active" ||
            locked ||
            user.mfa_enabled
        ) {
            throw new AuthError(
                "Unable to sign in with these credentials."
            );
        }

        const now = databaseTimestamp();

        const session = await db
            .transaction()
            .execute(async trx => {

                const result = await trx
                    .updateTable("users")
                    .set({
                        failed_login_attempts: 0,

                        locked_until: null,

                        last_login_at: now,

                        last_active_at: now,

                        updated_at: now,
                    })
                    .where("id", "=", user.id)
                    .where("status", "=", "active")
                    .where(
                        "password_hash",
                        "=",
                        user.password_hash,
                    )
                    .where("deleted_at", "is", null)
                    .where(
                        "mfa_enabled",
                        "=",
                        user.mfa_enabled,
                    )
                    .where(eb => eb.or([
                        eb("locked_until", "is", null),
                        eb("locked_until", "<=", now),
                    ]))
                    .executeTakeFirst();

                if (Number(result.numUpdatedRows) !== 1) {
                    throw new AuthError(
                        "Unable to sign in."
                    );
                }

                return createSession(trx, user.id);
            });

        await setSessionCookie(
            session.token,
            session.expiresAt,
        );
    },
};
