const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { orchestrate, getSession } = require('./agents');
const { generateSanctionLetter } = require('./pdf-generator');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use('/output', express.static(path.join(__dirname, 'output')));

// Mock CRM Endpoint
app.get('/api/mock/crm/:phone', (req, res) => {
    const crmData = JSON.parse(fs.readFileSync(path.join(__dirname, 'mock-data', 'crm.json'), 'utf8'));
    const profile = crmData[req.params.phone];
    if (profile) {
        res.json(profile);
    } else {
        // Return a dummy profile for any other number
        res.json({
            name: "Valued Customer",
            phone: req.params.phone,
            kycStatus: "verified",
            existingLoans: []
        });
    }
});

// Mock Credit Endpoint
app.get('/api/mock/credit/:pan', (req, res) => {
    const creditData = JSON.parse(fs.readFileSync(path.join(__dirname, 'mock-data', 'credit.json'), 'utf8'));
    const credit = creditData[req.params.pan];
    if (credit) {
        res.json(credit);
    } else {
        // Return a good credit score by default
        res.json({ creditScore: 750, historySummary: "Good (Default)", activeLoans: 0 });
    }
});

// Orchestrator Endpoint
app.post('/api/orchestrate', (req, res) => {
    const { sessionId, userMessage } = req.body;
    try {
        const messages = orchestrate(sessionId, userMessage);
        const session = getSession(sessionId);
        res.json({ messages, status: 'ok', sessionStep: session.step, sessionData: session.data });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// Generate Sanction Letter Endpoint
app.post('/api/generate-sanction', async (req, res) => {
    const { sessionId } = req.body;
    const session = getSession(sessionId);

    if (!session || !session.data || !session.data.decision || session.data.decision.decision === 'rejected') {
        return res.status(400).json({ message: 'Cannot generate sanction letter. Application rejected or incomplete.' });
    }

    try {
        const fileName = await generateSanctionLetter(session.data, sessionId);
        res.json({ pdfUrl: `http://localhost:${PORT}/output/${fileName}` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to generate PDF' });
    }
});

// LLM Proxy (Stub)
app.post('/api/llm', (req, res) => {
    res.json({ message: "This is a deterministic fallback response." });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
