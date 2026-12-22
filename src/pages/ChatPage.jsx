import { AppLayout } from '@/components/AppLayout';
// src/pages/ChatPage.jsx
import { useState, useEffect, useRef } from "react";
import api, { apiError } from "@/lib/api";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Mic, MicOff, Volume2, VolumeX, Plus, Scale } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import useStore from "@/store/useStore";

// --- Web Speech API Setup ---
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}
const synth = window.speechSynthesis;
// ---------------------------------------------

const getLangCode = (lang) => {
    switch (lang) {
        case 'hi': return 'hi-IN';
        case 'mr': return 'mr-IN';
        default: return 'en-IN';
    }
};

export function ChatPage() {
    const [messages, setMessages] = useState([]);
    const [threads, setThreads] = useState([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const threadId = searchParams.get('threadId');
    const [historyLoading, setHistoryLoading] = useState(false);
    const [error, setError] = useState('');
    const requestRef = useRef(false);
    const pendingThreadRef = useRef(null);
    const visibleThreadRef = useRef(threadId);
    visibleThreadRef.current = threadId;
    const loadRef = useRef(0);
    const updateThread = (thread) => {
        if (!thread) return;
        setThreads((previous) => [thread, ...previous.filter((item) => item.threadId !== thread.threadId)]
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    };

    useEffect(() => {
        let active = true;
        api.get('/chat/threads')
            .then(({ data }) => { if (active) setThreads(data.threads); })
            .catch((err) => { if (active) setError(apiError(err, 'Unable to load chat history.')); });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        const version = ++loadRef.current;
        if (requestRef.current && pendingThreadRef.current === threadId) return;
        setError('');
        setInput('');
        setMessages([]);
        setCurrentlySpeakingIndex(null);
        if (synth) synth.cancel();
        if (!threadId) { setHistoryLoading(false); return; }
        setHistoryLoading(true);
        api.get(`/chat/threads/${encodeURIComponent(threadId)}`)
            .then(({ data }) => { if (loadRef.current === version) setMessages(data.thread.messages); })
            .catch((err) => { if (loadRef.current === version) setError(apiError(err, 'Unable to open this chat.')); })
            .finally(() => { if (loadRef.current === version) setHistoryLoading(false); });
        return () => { loadRef.current = version + 1; };
    }, [threadId]);

    const newChat = () => {
        if (requestRef.current) return;
        setSearchParams({});
        setMessages([]);
        setInput('');
        setError('');
        if (synth) synth.cancel();
        setCurrentlySpeakingIndex(null);
    };
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [currentlySpeakingIndex, setCurrentlySpeakingIndex] = useState(null);
    const recognitionRef = useRef(recognition);
    const utteranceRef = useRef(null);
    const scrollRef = useRef(null); // Ref for auto-scrolling
    const { preferredLanguage } = useStore();

    // --- Auto-scroll Effect ---
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isLoading]);

    // --- Speech Recognition & Synthesis Effect ---
    useEffect(() => {
        const currentRecognition = recognitionRef.current;
        if (!currentRecognition) return;

        currentRecognition.lang = getLangCode(preferredLanguage);

        currentRecognition.onresult = (event) => {
            const speechToText = event.results[0][0].transcript;
            setInput(speechToText);
            setIsListening(false);
        };
        currentRecognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
        };
        currentRecognition.onend = () => {
            setIsListening(false);
        };

        return () => {
            if (currentRecognition) {
                currentRecognition.stop();
                currentRecognition.onresult = null;
                currentRecognition.onerror = null;
                currentRecognition.onend = null;
            }
            if (synth) {
                synth.cancel();
            }
        };
    }, [preferredLanguage]);

    const handleSend = async (e) => {
        e?.preventDefault();
        if (!input.trim() || requestRef.current || historyLoading) return;
        requestRef.current = true;
        const userText = input.trim();
        const activeThreadId = threadId || crypto.randomUUID();
        pendingThreadRef.current = activeThreadId;
        const newUserMessage = { id: crypto.randomUUID(), role: 'user', parts: [{ text: userText }] };
        setMessages((previous) => [...previous, newUserMessage]);
        setInput('');
        setError('');
        setIsLoading(true);
        if (!threadId) setSearchParams({ threadId: activeThreadId }, { replace: true });
        if (synth) synth.cancel();
        setCurrentlySpeakingIndex(null);
        try {
            const { data } = await api.post('/chat', {
                threadId: activeThreadId, message: userText, language: preferredLanguage,
            });
            if (visibleThreadRef.current === activeThreadId) setMessages(data.thread.messages);
            updateThread(data.thread);
        } catch (err) {
            const savedThread = err.response?.data?.thread;
            if (savedThread) {
                if (visibleThreadRef.current === activeThreadId) setMessages(savedThread.messages);
                updateThread(savedThread);
            } else if (visibleThreadRef.current === activeThreadId) {
                setMessages((previous) => previous.filter((item) => item.id !== newUserMessage.id));
                setInput(userText);
            }
            if (visibleThreadRef.current === activeThreadId) setError(apiError(err, 'Unable to get a reply. Please try again.'));
        } finally {
            requestRef.current = false;
            setIsLoading(false);
        }
    };

    const toggleListen = () => {
        if (!recognitionRef.current) return alert("Browser doesn't support speech recognition.");
        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
            setIsListening(true);
        }
    };

    const handleReadAloud = (textToRead, index) => {
        if (!synth) return alert("Browser doesn't support text-to-speech.");

        if (currentlySpeakingIndex === index) {
            synth.cancel();
            setCurrentlySpeakingIndex(null);
            return;
        }

        // Clean text for clearer speech
        const cleanedText = textToRead
            .replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')
            .replace(/(\*\*|##|\*|---|\|)/g, "")
            .replace(/[,.;:]$/gm, '')
            .replace(/(\r\n|\n|\r)/gm, " ")
            .trim();

        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(cleanedText);
        utterance.lang = getLangCode(preferredLanguage);
        utterance.onend = () => { setCurrentlySpeakingIndex(null); };
        utteranceRef.current = utterance;

        synth.speak(utterance);
        setCurrentlySpeakingIndex(index);
    };

    return (
        <AppLayout pageTitle="Ask NyaySetu">
                
                <div className="border-b bg-background p-3 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">Chat history</span>
                        <Button variant="outline" size="sm" onClick={newChat} disabled={isLoading || historyLoading}>
                            <Plus className="mr-2 h-4 w-4" /> New chat
                        </Button>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Previous chats">
                        {threads.map((thread) => (
                            <button key={thread.threadId} disabled={isLoading || historyLoading}
                                onClick={() => setSearchParams({ threadId: thread.threadId })}
                                aria-current={threadId === thread.threadId ? 'page' : undefined}
                                title={thread.title}
                                className={`shrink-0 max-w-56 truncate rounded-lg border px-3 py-2 text-sm disabled:opacity-50 ${threadId === thread.threadId ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-accent'}`}>
                                {thread.title}
                            </button>
                        ))}
                        {threads.length === 0 && <p className="text-xs text-muted-foreground">Your saved chats will appear here, most recent first.</p>}
                    </div>
                </div>
                <main className="min-h-0 flex-1 overflow-auto p-4 lg:p-6" aria-busy={isLoading || historyLoading}>
                    <div className="max-w-4xl mx-auto space-y-6">
                        {messages.length === 0 && !historyLoading && !isLoading && (
                            <div className="flex flex-col items-center justify-center h-full text-center py-20 opacity-50">
                                <h2 className="text-2xl font-bold">How can I help you with Indian Law today?</h2>
                                <p>Select your language above for localized assistance.</p>
                            </div>
                        )}
                        {messages.map((msg, index) => (
                            <div key={msg.id || index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`relative min-w-0 max-w-full p-4 rounded-2xl shadow-sm ${
                                    msg.role === "user" 
                                    ? "bg-primary text-primary-foreground ml-12" 
                                    : "bg-muted mr-12 border border-border"
                                }`}>
                                    <div className={`prose prose-sm max-w-none ${msg.role === "user" ? "prose-invert" : ""}`}>
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.parts[0].text}</ReactMarkdown>
                                    </div>
                                    {msg.role === "model" && (
                                        <Button
                                            variant="ghost"
                                            aria-label={currentlySpeakingIndex === index ? "Stop reading" : "Read reply aloud"}
                                            size="icon"
                                            className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full bg-background border shadow-sm hover:bg-accent"
                                            onClick={() => handleReadAloud(msg.parts[0].text, index)}
                                        >
                                           {currentlySpeakingIndex === index ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {(isLoading || historyLoading) && (
                            <div role="status" className="flex items-center gap-3 rounded-2xl border bg-muted p-4 w-fit text-sm text-muted-foreground">
                                <motion.div animate={{ scale: [0.8, 1.15, 0.8], opacity: [0.5, 1, 0.5] }}
                                    transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}>
                                    <Scale className="h-6 w-6 text-primary" />
                                </motion.div>
                                <span>{historyLoading ? 'Loading conversation…' : 'NyaySetu is thinking…'}</span>
                            </div>
                        )}
                        {error && <p role="alert" className="rounded-lg border border-destructive p-3 text-sm text-destructive">{error}</p>}
                        <div ref={scrollRef} /> {/* Invisible element for auto-scroll */}
                    </div>
                </main>

                <footer className="border-t p-4 bg-background">
                    <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center gap-2">
                        <Input
                            className="flex-1"
                            aria-label="Message NyaySetu"
                            maxLength={20000}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isListening ? "Listening..." : "Describe your legal situation..."}
                            disabled={isLoading || historyLoading}
                        />
                        <Button 
                            type="button"
                            aria-label={isListening ? "Stop microphone" : "Start microphone"}
                            size="icon" 
                            variant={isListening ? "destructive" : "outline"} 
                            onClick={toggleListen} 
                            disabled={!recognitionRef.current || isLoading || historyLoading}
                        >
                            {isListening ? <MicOff className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                        </Button>
                        <Button type="submit" aria-label="Send message" size="icon" disabled={isLoading || historyLoading || input.trim() === ""}>
                            <Send className="h-4 w-4" />
                        </Button>
                    </form>
                </footer>
    </AppLayout>
  );
}