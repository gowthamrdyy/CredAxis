import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

const steps = [
    { id: 'GATHER_INFO', label: 'Gathering Info' },
    { id: 'VERIFYING', label: 'Verifying' },
    { id: 'UNDERWRITING', label: 'Underwriting' },
    { id: 'DECISION', label: 'Decision' }
];

const ProgressStepper = ({ currentStep }) => {
    const getCurrentStepIndex = () => {
        return steps.findIndex(s => s.id === currentStep);
    };

    const currentIndex = getCurrentStepIndex();

    return (
        <div className="w-full py-4 px-6 bg-white border-b border-gray-100">
            <div className="flex items-center justify-between relative">
                {/* Connector Line */}
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-0.5 bg-gray-100 -z-10" />

                {steps.map((step, index) => {
                    const isCompleted = index < currentIndex;
                    const isCurrent = index === currentIndex;

                    return (
                        <div key={step.id} className="flex flex-col items-center bg-white px-2">
                            {isCompleted ? (
                                <CheckCircle2 className="w-6 h-6 text-green-500 fill-white" />
                            ) : isCurrent ? (
                                <div className="w-6 h-6 rounded-full border-2 border-blue-600 bg-white flex items-center justify-center">
                                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                                </div>
                            ) : (
                                <Circle className="w-6 h-6 text-gray-300 fill-white" />
                            )}
                            <span className={`text-[10px] mt-1 font-medium ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                                {step.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ProgressStepper;
