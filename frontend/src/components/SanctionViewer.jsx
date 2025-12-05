import React, { useState } from 'react';
import { generateSanction } from '../services/api';
import { FileDown, Loader2 } from 'lucide-react';

const SanctionViewer = ({ sessionId, decision }) => {
    const [pdfUrl, setPdfUrl] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        setLoading(true);
        try {
            const data = await generateSanction(sessionId);
            setPdfUrl(data.pdfUrl);
        } catch (error) {
            alert("Failed to generate sanction letter.");
        } finally {
            setLoading(false);
        }
    };

    if (!decision || decision.decision === 'rejected') return null;

    return (
        <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-100">
            <h3 className="text-sm font-semibold text-green-800 mb-2">Sanction Letter Available</h3>
            <p className="text-xs text-green-700 mb-3">
                Your loan has been approved! You can now generate and download your sanction letter.
            </p>

            {!pdfUrl ? (
                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                    Generate Sanction Letter
                </button>
            ) : (
                <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors w-fit"
                >
                    <FileDown className="w-4 h-4" />
                    Download PDF
                </a>
            )}
        </div>
    );
};

export default SanctionViewer;
