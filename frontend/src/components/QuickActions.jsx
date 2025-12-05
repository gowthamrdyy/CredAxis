import React from 'react';

const QuickActions = ({ actions, onActionClick }) => {
    if (!actions || actions.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 mt-2">
            {actions.map((action, index) => (
                <button
                    key={index}
                    onClick={() => onActionClick(action.value)}
                    className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full hover:bg-blue-100 transition-colors border border-blue-200"
                >
                    {action.label}
                </button>
            ))}
        </div>
    );
};

export default QuickActions;
