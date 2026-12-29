import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { ChatState } from "./types"

export const useChatStore = create<ChatState>()(
    persist(
        (set) => ({
            conversationId: null,
            messages: [],
            isStreaming: false,

            setConversationId: (id) => set({ conversationId: id }),
            setStreaming: (value) => set({ isStreaming: value }),
            addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
            appendChunk: (id, chunk) => set((state) => ({
                    messages: state.messages.map((message) => 
                        message.id === id 
                            ? { ...message, content: message.content + chunk }
                            : message
                ),
            })),
            setMessageStatus: (id, status) => set((state) => ({
                messages: state.messages.map((message) => 
                    message.id === id
                        ? { ...message, status }
                        : message
                ),
            })),
            clearConversation: () => set({ conversationId: null, messages: [], isStreaming: false }),
        }), {
            name: "chat-storage",
            partialize: (state) => ({
                conversationId: state.conversationId,
                messages: state.messages,
            }),
            onRehydrateStorage: () => (state) => {
                if (!state) return;

                state.messages
                    .filter((m) => m.status === "streaming")
                    .forEach((m) => {
                        state.setMessageStatus(m.id, "cancelled")
                    });
            },
        }
    ) 
);
