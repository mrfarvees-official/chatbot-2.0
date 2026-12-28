export type MessageRole = "user" | "assistant" | "system";

export type MessageStatus =
    | "streaming"
    | "completed"
    | "failed"
    | "cancelled";

export interface Message {
    id: string;
    role: MessageRole;
    content: string;
    status: MessageStatus;
    createdAt: string;
}

export interface Conversation {
    id: string;
    title: string;
    messages: Message[];
    createdAt: string;
    updatedAt: string;
}

export interface ChatState {
    conversationId: string | null;
    messages: Message[];
    isStreaming: boolean;

    setConversationId: (id: string) => void;
    setStreaming: (value: boolean) => void;

    addMessage: (message: Message) => void;

    appendChunk: (id: string, chunk: string) => void;

    setMessageStatus: (id: string, status: MessageStatus) => void;

    clearConversation: () => void;
}

export interface StreamChatOptions {
    conversationId: string;
    messages: Message[];
    signal?: AbortSignal;
    onChunk: (chunk: string) => void;
}