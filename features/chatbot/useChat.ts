"use client";

import { useRef } from "react";
import { useChatStore } from "./chat.store";
import { StreamChat } from "./chat.service";
import type { Message } from "./types";

export function useChat() {
    const controllerRef = useRef<AbortController | null>(null);
    const messages = useChatStore((s) => s.messages);
    const isStreaming = useChatStore((s) => s.isStreaming);

    async function sendMessage(content: string) {
        const store = useChatStore.getState();

        if (!content.trim() || store.isStreaming) return;

        const conversationId = store.conversationId ?? crypto.randomUUID();

        store.setConversationId(conversationId);

        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content: content.trim(),
            status: "completed",
            createdAt: new Date().toISOString(),
        }

        const assistantMessage: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: "",
            status: "streaming",
            createdAt: new Date().toISOString(),
        }

        const history = [...store.messages, userMessage];

        store.addMessage(userMessage);
        store.addMessage(assistantMessage);
        store.setStreaming(true);

        const controller = new AbortController();
        controllerRef.current = controller;

        try {
            await StreamChat({
                conversationId,
                messages: history,
                signal: controller.signal,
                onChunk: (chunk) => {
                    store.appendChunk(assistantMessage.id, chunk)
                }
            });

            store.setMessageStatus(assistantMessage.id, "completed");
        } catch (error) {
            store.setMessageStatus(
                assistantMessage.id,
                controller.signal.aborted ? "cancelled" : "failed"
            );
        } finally {
            store.setStreaming(false);
            controllerRef.current = null;
        }
    }

    function stopGeneration() {
        controllerRef.current?.abort();
    }

    function clearConversation() {
        const store = useChatStore.getState();

        if (store.isStreaming) return;

        store.clearConversation();
    }

    return {
        messages, 
        isStreaming, 
        sendMessage, 
        stopGeneration,
        clearConversation
    }
}