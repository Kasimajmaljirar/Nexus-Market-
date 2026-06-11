import React, { useState, useRef, useEffect } from 'react';
import '../ChatBot.css'; // We will create this next
import { motion, AnimatePresence } from 'framer-motion';

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm your Nexus AI Assistant. Ask me anything!", sender: 'bot' }
    ]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Backend API for Chat
    const CHAT_API = "http://localhost:5000/api/chat";

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!inputText.trim()) return;

        const userMessage = { id: Date.now(), text: inputText, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsTyping(true);

        try {
            // Call Backend AI Chat
            const response = await fetch(CHAT_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage.text })
            });

            const data = await response.json();
            
            if (!response.ok) {
                // Throwing the backend error so it goes to catch block OR just display it
                throw new Error(data.output || 'Network error');
            }

            console.log("AI response:", data);

            // Handle response format
            let botText = "I didn't understand that.";

            if (data.output) {
                botText = data.output;
            } else if (data.text) {
                botText = data.text;
            } else if (typeof data === 'string') {
                botText = data;
            } else if (Array.isArray(data) && data.length > 0 && data[0].output) {
                // n8n sometimes returns an array
                botText = data[0].output;
            } else {
                // Fallback: try to stringify the whole object if we can't find a key
                botText = JSON.stringify(data);
            }

            const botMessage = {
                id: Date.now() + 1,
                text: botText,
                sender: 'bot'
            };

            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                text: error.message || "Sorry, I'm having trouble connecting to the server.",
                sender: 'bot'
            }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div className="chat-widget-container">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="chat-window"
                    >
                        <div className="chat-header">
                            <div className="chat-status"></div>
                            <h3>Nexus AI Support</h3>
                            <button onClick={() => setIsOpen(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>✕</button>
                        </div>
                        <div className="chat-messages">
                            {messages.map(msg => (
                                <div key={msg.id} className={`message ${msg.sender}`}>
                                    {msg.text}
                                </div>
                            ))}
                            {isTyping && (
                                <div className="message bot typing-indicator">
                                    <span></span><span></span><span></span>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        <div className="chat-input-area">
                            <input
                                type="text"
                                className="chat-input"
                                placeholder="Type a message..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={isTyping}
                            />
                            <button className="send-btn" onClick={handleSend} disabled={isTyping || !inputText.trim()}>
                                ➤
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                className="chat-toggle-btn"
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
            >
                {isOpen ? '💬' : '🤖'}
            </motion.button>
        </div>
    );
};

export default ChatBot;
