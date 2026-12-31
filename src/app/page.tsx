'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { useQuery } from '@tanstack/react-query';
import { Send, Square, Sparkles, RotateCcw, Trash2, AlertCircle } from 'lucide-react';
import { useChatUIStore } from '@/store/useChatUIStore';

interface SuggestedPrompt {
  id: string;
  label: string;
  prompt: string;
  category: 'general' | 'compare';
}

export default function Home() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status, stop, error, regenerate, setMessages } = useChat();

  const {
    selectedMode,
    totalMessagesSent,
    setSelectedMode,
    incrementMessagesSent,
    resetSessionStats,
  } = useChatUIStore();

  const {
    data: promptsData,
    isLoading: isPromptsLoading,
    isError: isPromptsError,
    refetch: refetchPrompts,
  } = useQuery<{ prompts: SuggestedPrompt[] }>({
    queryKey: ['suggested-prompts'],
    queryFn: async () => {
      const res = await fetch('/api/prompts');
      if (!res.ok) throw new Error('Failed to load suggested prompts');
      return res.json();
    },
  });

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || status === 'streaming' || status === 'submitted') return;
    sendMessage({ text: trimmed });
    incrementMessagesSent();
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  const handleClearChat = () => {
    setMessages([]);
    resetSessionStats();
  };

  const filteredPrompts =
    promptsData?.prompts.filter((p) =>
      selectedMode === 'compare' ? p.category === 'compare' : true
    ) ?? [];

  return (
    <main className="mx-auto flex h-screen max-w-2xl flex-col p-4">
      {/* Header with Zustand stats & Clear button */}
      <header className="mb-3 flex items-center justify-between border-b pb-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold">
            <Sparkles className="h-5 w-5 text-blue-600" />
            AI Streaming UI
          </h1>
          <p className="text-xs text-gray-500">
            Messages sent this session: <span className="font-medium text-gray-800">{totalMessagesSent}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-md border bg-gray-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedMode('general')}
              className={`rounded px-2.5 py-1 transition ${
                selectedMode === 'general'
                  ? 'bg-white font-medium text-gray-900 shadow-sm'
                  : 'text-gray-600'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setSelectedMode('compare')}
              className={`rounded px-2.5 py-1 transition ${
                selectedMode === 'compare'
                  ? 'bg-white font-medium text-gray-900 shadow-sm'
                  : 'text-gray-600'
              }`}
            >
              Compare
            </button>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              title="Clear chat"
              className="flex items-center gap-1 rounded border px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </header>

      {/* Messages / Empty State */}
      <div className="flex-1 space-y-3 overflow-y-auto rounded-lg border bg-white p-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="mb-3 text-sm font-medium text-gray-700">
              Pick a prompt or ask anything below
            </p>

            {isPromptsLoading && (
              <div className="flex flex-wrap justify-center gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-36 animate-pulse rounded-full bg-gray-200" />
                ))}
              </div>
            )}

            {isPromptsError && (
              <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <span>Could not load prompts.</span>
                <button
                  type="button"
                  onClick={() => refetchPrompts()}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {!isPromptsLoading && !isPromptsError && (
              <div className="flex max-w-md flex-wrap justify-center gap-2">
                {filteredPrompts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSend(item.prompt)}
                    className="rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`space-y-2 rounded-lg p-3 text-sm ${
              m.role === 'user'
                ? 'ml-10 bg-blue-600 text-white'
                : 'mr-10 bg-gray-100 text-gray-900'
            }`}
          >
            {m.parts.map((part, idx) => {
              if (part.type === 'text') {
                return (
                  <span key={idx} className="whitespace-pre-wrap">
                    {part.text}
                  </span>
                );
              }

              if (part.type === 'tool-compareTech' && part.state === 'output-available') {
                const data = part.output as {
                  techA: string;
                  techB: string;
                  bestForA: string;
                  bestForB: string;
                  verdict: string;
                };

                return (
                  <div
                    key={idx}
                    className="mt-2 rounded-lg border border-gray-300 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
                      Generative UI · Tech Comparison
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded bg-gray-50 p-3">
                        <div className="font-semibold text-gray-900">{data.techA}</div>
                        <p className="mt-1 text-xs text-gray-600">{data.bestForA}</p>
                      </div>
                      <div className="rounded bg-gray-50 p-3">
                        <div className="font-semibold text-gray-900">{data.techB}</div>
                        <p className="mt-1 text-xs text-gray-600">{data.bestForB}</p>
                      </div>
                    </div>
                    <p className="mt-3 border-t pt-2 text-xs font-medium text-gray-800">
                      Verdict: {data.verdict}
                    </p>
                  </div>
                );
              }

              return null;
            })}
          </div>
        ))}

        {/* Error & Retry Banner */}
        {error && (
          <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4" />
              Something went wrong: {error.message || 'Stream failed'}
            </span>
            <button
              type="button"
              onClick={() => regenerate()}
              className="flex items-center gap-1 rounded bg-red-600 px-2.5 py-1 text-white hover:bg-red-700"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask or try: Compare Redux vs Zustand"
          className="flex-1 rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
        {status === 'streaming' || status === 'submitted' ? (
          <button
            type="button"
            onClick={stop}
            className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
          >
            <Send className="h-3.5 w-3.5" />
            Send
          </button>
        )}
      </form>
    </main>
  );
}