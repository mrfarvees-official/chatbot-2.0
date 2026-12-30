import type { ID, UUID } from "@/db/types/common";

export interface SessionPayload {
    userId: ID;
    sessionId: UUID;
}

export interface AuthUser {
    id: ID;

    firstName: string;
    lastName: string | null;

    email: string;
    avatarUrl: string | null;

    emailVerified: boolean;
}

export interface AuthSession {
    id: UUID;
    user: AuthUser;
    expiresAt: string;
}

export interface AuthActionState {
    error?: string;

    fields?: Record<string, string[] | undefined>;
}