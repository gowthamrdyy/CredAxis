import React from 'react';
import { User, ShieldCheck, FileText, Bot } from 'lucide-react';

const AgentBadge = ({ agentName }) => {
    let icon = <Bot size={16} />;
    let color = "bg-gray-200 text-gray-700";
    let label = "System";

    switch (agentName) {
        case 'sales-agent':
            icon = <User size={16} />;
            color = "bg-blue-100 text-blue-800";
            label = "Sales Agent";
            break;
        case 'verification-agent':
            icon = <ShieldCheck size={16} />;
            color = "bg-green-100 text-green-800";
            label = "Verification Agent";
            break;
        case 'underwriting-agent':
            icon = <FileText size={16} />;
            color = "bg-purple-100 text-purple-800";
            label = "Underwriting Agent";
            break;
        case 'system':
            icon = <Bot size={16} />;
            color = "bg-gray-100 text-gray-600";
            label = "System";
            break;
        default:
            break;
    }

    return (
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium w-fit mb-1 ${color}`}>
            {icon}
            <span>{label}</span>
        </div>
    );
};

export default AgentBadge;
