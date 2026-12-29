import assert from "node:assert/strict";
import { test } from "node:test";
import { StreamChat } from "../features/chatbot/chat.service.ts";
import { useChatStore } from "../features/chatbot/chat.store.ts";

test("chat sends history and decodes split UTF-8 characters", async (t) => {
    const messages = [{ role: "user", content: "hello" }];
    const signal = new AbortController().signal;
    const bytes = new TextEncoder().encode("Hi 👋");
    t.mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(url, "/api/chat");
        assert.equal(options.method, "POST");
        assert.equal(options.signal, signal);
        assert.deepEqual(JSON.parse(options.body), { conversationId: "one", messages });
        return new Response(new ReadableStream({
            start(controller) {
                controller.enqueue(bytes.slice(0, 4));
                controller.enqueue(bytes.slice(4));
                controller.close();
            },
        }));
    });
    const chunks = [];
    await StreamChat({ conversationId: "one", messages, signal, onChunk: chunk => chunks.push(chunk) });
    assert.equal(chunks.join(""), "Hi 👋");
});

test("chat reports HTTP failures and missing streams", async (t) => {
    const request = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
    const options = { messages: [], conversationId: "one", onChunk: assert.fail };
    await assert.rejects(StreamChat(options), /Request failed: 503/);
    request.mock.mockImplementation(async () => new Response(null));
    await assert.rejects(StreamChat(options), /Response stream unavailable/);
});

test("chat updates only the targeted reply and clears the conversation", () => {
    const store = useChatStore.getState();
    store.setConversationId("one");
    store.addMessage({ id: "a", role: "user", content: "Hello", status: "completed" });
    store.addMessage({ id: "b", role: "assistant", content: "", status: "streaming" });
    store.appendChunk("b", "Hi");
    store.appendChunk("b", "!");
    store.setMessageStatus("b", "completed");
    assert.deepEqual(useChatStore.getState().messages.map(m => [m.content, m.status]), [
        ["Hello", "completed"], ["Hi!", "completed"],
    ]);
    store.setStreaming(true);
    store.clearConversation();
    const state = useChatStore.getState();
    assert.deepEqual(state.messages, []);
    assert.equal(state.conversationId, null);
    assert.equal(state.isStreaming, false);
});
