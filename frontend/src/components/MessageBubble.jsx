import React from 'react';
import AgentBadge from './AgentBadge';

const MessageBubble = ({ message }) => {
    const isUser = message.from === 'user';

    return (
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-4`}>
            {!isUser && <AgentBadge agentName={message.from} />}
            <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${isUser
                        ? 'bg-blue-600 text-white rounded-tr-none'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}
            >
                {message.text}
            </div>
        </div>
    );
};

export default MessageBubble;
