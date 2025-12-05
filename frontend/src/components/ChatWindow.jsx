import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { orchestrate } from '../services/api';
import MessageBubble from './MessageBubble';
import QuickActions from './QuickActions';
import ProgressStepper from './ProgressStepper';
import SanctionViewer from './SanctionViewer';

const ChatWindow = () => {
    const [sessionId] = useState(() => 'sess_' + Math.random().toString(36).substr(2, 9));
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState('GATHER_INFO');
    const [decision, setDecision] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    // Initial greeting
    useEffect(() => {
        const initChat = async () => {
            setLoading(true);
            try {
                const response = await orchestrate(sessionId, null, []);
                if (response.messages) {
                    setMessages(response.messages);
                }
            } catch (error) {
                console.error("Failed to init chat", error);
            } finally {
                setLoading(false);
            }
        };
        initChat();
    }, [sessionId]);

    const handleSend = async (text) => {
        if (!text.trim()) return;

        const userMsg = { text, from: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // Simulate network delay for realism (Increased further for "more checks")
            await new Promise(resolve => setTimeout(resolve, 2500));

            const response = await orchestrate(sessionId, text, messages);

            if (response.messages) {
                // Simulate typing effect for multiple messages
                for (const msg of response.messages) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    setMessages(prev => [...prev, msg]);
                    if (msg.decision) {
                        setDecision(msg.decision);
                    }
                }
            }

            if (response.sessionStep) {
                setStep(response.sessionStep);
            }

        } catch (error) {
            console.error("Error sending message", error);
            setMessages(prev => [...prev, { text: "Sorry, something went wrong. Please try again.", from: "system" }]);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickAction = (value) => {
        handleSend(value);
    };

    // Determine quick actions based on last message
    const getLastSystemMessage = () => {
        for (let i = messages.length - 1; i >= 0; i--) {
            if (messages[i].from !== 'user') return messages[i];
        }
        return null;
    };

    const lastMsg = getLastSystemMessage();
    let quickActions = [];

    if (lastMsg) {
        if (lastMsg.options) {
            quickActions = lastMsg.options;
        } else if (lastMsg.text.includes("monthly net take-home income")) {
            quickActions = [
                { label: "₹30,000", value: "30000" },
                { label: "₹50,000", value: "50000" },
                { label: "₹1,00,000", value: "100000" }
            ];
        } else if (lastMsg.text.includes("loan amount")) {
            quickActions = [
                { label: "₹1 Lakh", value: "100000" },
                { label: "₹3 Lakhs", value: "300000" },
                { label: "₹5 Lakhs", value: "500000" }
            ];
        } else if (lastMsg.text.includes("tenure")) {
            quickActions = [
                { label: "12 Months", value: "12" },
                { label: "24 Months", value: "24" },
                { label: "36 Months", value: "36" }
            ];
        } else if (lastMsg.text.includes("working sector")) {
            quickActions = [
                { label: "IT / Software", value: "IT" },
                { label: "Government", value: "Government" },
                { label: "Private Sector", value: "Private" },
                { label: "Self Employed", value: "Self Employed" }
            ];
        } else if (lastMsg.text.includes("existing EMIs")) {
            quickActions = [
                { label: "None (0)", value: "0" },
                { label: "₹5,000", value: "5000" },
                { label: "₹10,000", value: "10000" }
            ];
        } else if (lastMsg.text.includes("work experience")) {
            quickActions = [
                { label: "1 Year", value: "1" },
                { label: "3 Years", value: "3" },
                { label: "5+ Years", value: "5" }
            ];
        }
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto shadow-2xl overflow-hidden border-x border-gray-200">
            {/* Header */}
            <div className="bg-white p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">CredAxis</h1>
                    <p className="text-xs text-gray-500">AI-Powered Loan Assistant</p>
                </div>
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                    CA
                </div>
            </div>

            {/* Progress Stepper */}
            <ProgressStepper currentStep={step} />

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((msg, idx) => (
                    <MessageBubble key={idx} message={msg} />
                ))}

                {loading && (
                    <div className="flex items-center gap-2 text-gray-400 text-xs ml-2">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>CredAxis is thinking...</span>
                    </div>
                )}

                {/* Sanction Viewer (embedded in chat flow if decision is ready) */}
                {decision && step === 'DECISION' && (
                    <SanctionViewer sessionId={sessionId} decision={decision} />
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
                <QuickActions actions={quickActions} onActionClick={handleQuickAction} />

                <div className="mt-3 flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend(input)}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-2.5 bg-gray-100 border-0 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none text-sm"
                        disabled={loading || (decision && step === 'DECISION')}
                    />
                    <button
                        onClick={() => handleSend(input)}
                        disabled={!input.trim() || loading || (decision && step === 'DECISION')}
                        className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatWindow;
