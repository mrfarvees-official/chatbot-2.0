"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, X, Send, StopCircle, Bot, Trash } from "lucide-react";
import { useChat } from "./useChat";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");

    const bottomRef = useRef<HTMLDivElement>(null);

    const {
        messages,
        isStreaming,
        sendMessage,
        stopGeneration,
        clearConversation
    } = useChat();

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages, isOpen]);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!input.trim() || isStreaming) return;

        const content = input.trim();

        setInput("");
        void sendMessage(content);
    };

    const handleClear = () => {
        if (isStreaming || messages.length === 0) return;

        clearConversation();
        setInput("");
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">

            {/* Chat Window */}
            {isOpen && (
                <section
                    id="chat-window"
                    className="flex h-125 max-h-[calc(100dvh-7rem)] w-90 max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl"
                >

                    {/* Header */}
                    <header className="flex shrink-0 items-center justify-between bg-blue-600 p-4 text-white">

                        <div className="flex items-center gap-2">
                            <Bot size={24} />

                            <h2 className="font-semibold">
                                {process.env.NEXT_PUBLIC_AI || "AI Assistant"}
                            </h2>
                        </div>

                        <div className="flex items-center gap-2">

                            {/* Clear Conversation */}
                            <button
                                type="button"
                                onClick={handleClear}
                                disabled={isStreaming || messages.length === 0}
                                title="Clear conversation"
                                aria-label="Clear conversation"
                                className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash size={18} />
                            </button>

                            {/* Close Chat */}
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                title="Close chat"
                                aria-label="Close chat"
                                className="cursor-pointer rounded-md p-1.5 transition-colors hover:bg-blue-700"
                            >
                                <X size={20} />
                            </button>

                        </div>
                    </header>

                    {/* Scrollable Messages */}
                    <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                        <div className="flex min-h-full flex-col gap-4 p-4">

                            {/* Empty State */}
                            {messages.length === 0 && (
                                <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                                    <div className="rounded-full bg-blue-50 p-4 text-blue-600">
                                        <Bot size={32} />
                                    </div>

                                    <h3 className="font-semibold text-gray-800 dark:text-slate-100">
                                        How can I help you?
                                    </h3>

                                    <p className="text-sm text-gray-500 dark:text-slate-400">
                                        Start a conversation by sending a message.
                                    </p>
                                </div>
                            )}

                            {/* Conversation */}
                            {messages.map((message) => (
                                <article
                                    key={message.id}
                                    className={`min-w-0 max-w-[90%] wrap-break-word rounded-xl p-3 text-sm ${message.role === "user"
                                        ? "self-end bg-blue-600 text-white"
                                        : "self-start bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100"
                                        }`}
                                >
                                    <div className="min-w-0 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-gray-900 [&_pre]:p-3 [&_pre]:text-white [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_p+p]:mt-2">
                                        <Markdown remarkPlugins={[remarkGfm]}>
                                            {message.content}
                                        </Markdown>
                                    </div>

                                    {/* Streaming Indicator */}
                                    {message.status === "streaming" && (
                                        <span className="animate-pulse">
                                            ▍
                                        </span>
                                    )}

                                    {/* Failed Generation */}
                                    {message.status === "failed" && (
                                        <p className="mt-2 text-xs text-red-500">
                                            Generation failed
                                        </p>
                                    )}

                                    {/* Cancelled Generation */}
                                    {message.status === "cancelled" && (
                                        <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">
                                            Generation interrupted
                                        </p>
                                    )}
                                </article>
                            ))}

                            {/* Scroll Anchor */}
                            <div ref={bottomRef} className="shrink-0" />
                        </div>
                    </main>

                    {/* Footer */}
                    <footer className="shrink-0 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
                        <form
                            onSubmit={handleSubmit}
                            className="flex w-full items-center gap-2"
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask anything..."
                                aria-label="Chat message"
                                className="min-w-0 flex-1 rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 text-sm text-gray-900 dark:text-slate-100 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-500"
                            />

                            {isStreaming ? (
                                <button
                                    type="button"
                                    onClick={stopGeneration}
                                    aria-label="Stop generation"
                                    className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-red-600 p-2.5 text-white transition-colors hover:bg-red-700"
                                >
                                    <StopCircle size={20} />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    aria-label="Send message"
                                    className="flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-blue-600 p-2.5 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Send size={20} />
                                </button>
                            )}
                        </form>

                        <p className="mt-2 text-center text-[10px] text-gray-400">
                            AI can make mistakes.
                        </p>
                    </footer>
                </section>
            )}

            {/* Floating Chat Button */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls="chat-window"
                className="flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-white shadow-lg transition-colors hover:bg-blue-700"
            >
                {isOpen ? (
                    <X size={22} />
                ) : (
                    <MessageCircle size={22} />
                )}

                <span>{isOpen ? "Close" : "Chat"}</span>
            </button>
        </div>
    );
}