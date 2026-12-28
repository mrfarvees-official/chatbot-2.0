import type { Message, StreamChatOptions } from "./types";

export async function StreamChat({ conversationId, messages, signal, onChunk }: StreamChatOptions): Promise<void> {
    const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            conversationId,
            messages
        }),
        signal,
    });

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    if (!response.body) {
        throw new Error("Response stream unavailable");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            const chunk = decoder.decode(value, { stream: true });

            if (chunk) onChunk(chunk );
        }

        const remaining = decoder.decode();

        if (remaining) onChunk(remaining);
    } finally {
        reader.releaseLock();
    }
}