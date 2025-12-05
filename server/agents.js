const fs = require('fs');
const path = require('path');

// Load mock data
const crmData = JSON.parse(fs.readFileSync(path.join(__dirname, 'mock-data', 'crm.json'), 'utf8'));
const creditData = JSON.parse(fs.readFileSync(path.join(__dirname, 'mock-data', 'credit.json'), 'utf8'));

// State store (in-memory)
const sessions = {};

const getSession = (sessionId) => {
    if (!sessions[sessionId]) {
        sessions[sessionId] = {
            step: 'GATHER_INFO', // GATHER_INFO, VERIFYING, UNDERWRITING, DECISION, END
            data: {},
            history: []
        };
    }
    return sessions[sessionId];
};

// Sales Agent Logic
const salesAgent = (session, userMessage) => {
    const { data } = session;
    // Expanded required fields for a "Real Banker" experience
    const requiredFields = [
        'name', 'phone', 'pan', 'employmentType', 'companyName',
        'workExperience', 'monthlyIncome', 'currentEMIs',
        'residenceType', 'loanAmount', 'loanPurpose', 'tenure', 'selectedBank'
    ];

    // Simple state machine for gathering info
    if (!data.name) {
        if (userMessage && session.lastPrompt === 'name') {
            data.name = userMessage;
        } else {
            session.lastPrompt = 'name';
            return { text: "Welcome to CredAxis! I can help you with a personal loan. To begin, could you please share your full name as per official documents?", from: "sales-agent" };
        }
    }

    if (!data.phone) {
        if (userMessage && session.lastPrompt === 'phone') {
            data.phone = userMessage;
        } else {
            session.lastPrompt = 'phone';
            return { text: "Thank you, " + data.name + ". May I have your mobile number for verification purposes?", from: "sales-agent" };
        }
    }

    if (!data.pan) {
        if (userMessage && session.lastPrompt === 'pan') {
            data.pan = userMessage.toUpperCase();
        } else {
            session.lastPrompt = 'pan';
            return { text: "Could you please provide your PAN number for credit assessment?", from: "sales-agent" };
        }
    }

    if (!data.employmentType) {
        if (userMessage && session.lastPrompt === 'employmentType') {
            data.employmentType = userMessage;
        } else {
            session.lastPrompt = 'employmentType';
            return {
                text: "What is your employment type?",
                from: "sales-agent",
                options: [
                    { label: "Salaried", value: "Salaried" },
                    { label: "Self-Employed", value: "Self-Employed" },
                    { label: "Business Owner", value: "Business Owner" }
                ]
            };
        }
    }

    if (!data.companyName) {
        if (userMessage && session.lastPrompt === 'companyName') {
            data.companyName = userMessage;
        } else {
            session.lastPrompt = 'companyName';
            return { text: "Which company or organization are you currently working with?", from: "sales-agent" };
        }
    }

    if (!data.workExperience) {
        if (userMessage && session.lastPrompt === 'workExperience') {
            data.workExperience = userMessage;
        } else {
            session.lastPrompt = 'workExperience';
            return { text: "How many years of total work experience do you have?", from: "sales-agent" };
        }
    }

    if (!data.monthlyIncome) {
        if (userMessage && session.lastPrompt === 'monthlyIncome') {
            const income = parseInt(userMessage.replace(/[^0-9]/g, ''));
            if (isNaN(income)) return { text: "Please enter a valid number for your monthly income.", from: "sales-agent" };
            data.monthlyIncome = income;
        } else {
            session.lastPrompt = 'monthlyIncome';
            return { text: "What is your monthly net take-home income in INR? (e.g., 50000)", from: "sales-agent" };
        }
    }

    if (!data.currentEMIs) {
        if (userMessage && session.lastPrompt === 'currentEMIs') {
            const emi = parseInt(userMessage.replace(/[^0-9]/g, ''));
            data.currentEMIs = isNaN(emi) ? 0 : emi;
        } else {
            session.lastPrompt = 'currentEMIs';
            return { text: "Do you have any existing EMIs? If yes, please enter the total monthly amount. If none, enter 0.", from: "sales-agent" };
        }
    }

    if (!data.residenceType) {
        if (userMessage && session.lastPrompt === 'residenceType') {
            data.residenceType = userMessage;
        } else {
            session.lastPrompt = 'residenceType';
            return {
                text: "What is your current residence type?",
                from: "sales-agent",
                options: [
                    { label: "Owned by Self/Spouse", value: "Owned" },
                    { label: "Owned by Parents", value: "Parental" },
                    { label: "Rented", value: "Rented" },
                    { label: "Company Provided", value: "Company Provided" }
                ]
            };
        }
    }

    if (!data.loanAmount) {
        if (userMessage && session.lastPrompt === 'loanAmount') {
            const amount = parseInt(userMessage.replace(/[^0-9]/g, ''));
            if (isNaN(amount)) return { text: "Please enter a valid number for the loan amount.", from: "sales-agent" };
            data.loanAmount = amount;
        } else {
            session.lastPrompt = 'loanAmount';
            return { text: "How much loan amount are you looking to apply for?", from: "sales-agent" };
        }
    }

    if (!data.loanPurpose) {
        if (userMessage && session.lastPrompt === 'loanPurpose') {
            data.loanPurpose = userMessage;
        } else {
            session.lastPrompt = 'loanPurpose';
            return { text: "May I know the purpose of this loan? (e.g., Medical, Wedding, Home Renovation)", from: "sales-agent" };
        }
    }

    if (!data.tenure) {
        if (userMessage && session.lastPrompt === 'tenure') {
            data.tenure = userMessage;
        } else {
            session.lastPrompt = 'tenure';
            return { text: "What is your preferred repayment tenure in months?", from: "sales-agent" };
        }
    }

    if (!data.selectedBank) {
        if (userMessage && session.lastPrompt === 'selectedBank') {
            data.selectedBank = userMessage;
        } else {
            session.lastPrompt = 'selectedBank';
            return {
                text: "Please select a banking partner from our network:",
                from: "sales-agent",
                options: [
                    { label: "SBI (11.5%)", value: "SBI|11.5" },
                    { label: "HDFC Bank (12.0%)", value: "HDFC Bank|12.0" },
                    { label: "ICICI Bank (12.25%)", value: "ICICI Bank|12.25" },
                    { label: "Axis Bank (12.5%)", value: "Axis Bank|12.5" },
                    { label: "Kotak Mahindra (12.75%)", value: "Kotak Mahindra|12.75" },
                    { label: "Canara Bank (13.0%)", value: "Canara Bank|13.0" }
                ]
            };
        }
    }

    // All info gathered
    session.step = 'VERIFYING';
    return null; // Signal to move to next agent
};

// Verification Agent
const verificationAgent = (session) => {
    const { phone } = session.data;
    const profile = crmData[phone];

    if (profile) {
        session.data = { ...session.data, ...profile }; // Auto-fill/Merge
        session.step = 'UNDERWRITING';
        return { text: `Verification successful! Found verified profile for ${profile.name}. KYC Status: ${profile.kycStatus}. Proceeding to detailed underwriting...`, from: "verification-agent" };
    } else {
        session.data.kycStatus = "verified";
        session.step = 'UNDERWRITING';
        return { text: `Verification successful! New customer KYC verified. Initiating deep-dive underwriting...`, from: "verification-agent" };
    }
};

// Underwriting Agent
const underwritingAgent = (session) => {
    const { pan, monthlyIncome, loanAmount, selectedBank, currentEMIs } = session.data;

    const creditInfo = creditData[pan] || { creditScore: 750, historySummary: "Good (Default)", activeLoans: 0 };

    // Calculate Debt-to-Income Ratio (DTI)
    // Max allowed EMI is usually 50-60% of net income.
    const maxEmiCapacity = monthlyIncome * 0.60;
    const availableEmiCapacity = maxEmiCapacity - (currentEMIs || 0);

    // Rough EMI calculation for the requested loan (assuming 12% for estimation)
    const estimatedRate = 0.01; // 1% per month approx
    const estimatedTenure = parseInt(session.data.tenure) || 24;
    const estimatedNewEmi = (loanAmount * estimatedRate * Math.pow(1 + estimatedRate, estimatedTenure)) / (Math.pow(1 + estimatedRate, estimatedTenure) - 1);

    // Extract Bank Name and ROI
    let bankName = "CredAxis Bank";
    let bankRoi = 12.5;

    if (selectedBank && selectedBank.includes('|')) {
        const parts = selectedBank.split('|');
        bankName = parts[0];
        bankRoi = parseFloat(parts[1]);
    }

    let decision = {};
    let finalRoi = bankRoi;

    // Decision Logic with DTI check
    if (creditInfo.creditScore >= 700 && estimatedNewEmi <= availableEmiCapacity) {
        decision = { decision: 'approved', approvedAmount: loanAmount, roi: finalRoi, tenureMonths: session.data.tenure, bankName };
    } else if (creditInfo.creditScore >= 650 && estimatedNewEmi <= availableEmiCapacity) {
        // Slightly higher ROI for lower score
        finalRoi += 1.5;
        decision = { decision: 'approved', approvedAmount: loanAmount, roi: finalRoi, tenureMonths: session.data.tenure, bankName };
    } else {
        // Reject or Downsell based on capacity
        const maxLoanAmount = (availableEmiCapacity * (Math.pow(1 + estimatedRate, estimatedTenure) - 1)) / (estimatedRate * Math.pow(1 + estimatedRate, estimatedTenure));

        if (maxLoanAmount > 50000) {
            decision = { decision: 'conditional', approvedAmount: Math.floor(maxLoanAmount / 10000) * 10000, roi: finalRoi + 0.5, note: 'Reduced limit due to DTI', tenureMonths: session.data.tenure, bankName };
        } else {
            decision = { decision: 'rejected', suggestedAmount: 0, roi: 0, note: 'High Debt-to-Income Ratio', tenureMonths: session.data.tenure, bankName };
        }
    }

    session.data.decision = decision;
    session.step = 'DECISION';

    let message = "";
    if (decision.decision === 'approved') {
        message = `Congratulations! After a thorough assessment, your loan of ₹${decision.approvedAmount} is APPROVED by ${bankName} at ${decision.roi}% ROI. (Credit Score: ${creditInfo.creditScore})`;
    } else if (decision.decision === 'conditional') {
        message = `Based on your current financial obligations, we can approve a revised amount of ₹${decision.approvedAmount} by ${bankName} at ${decision.roi}% ROI. (Credit Score: ${creditInfo.creditScore})`;
    } else {
        message = `We regret to inform you that we cannot proceed with the loan application at this time due to high existing obligations or credit criteria.`;
    }

    return { text: message, from: "underwriting-agent", decision: decision };
};


const orchestrate = (sessionId, userMessage) => {
    const session = getSession(sessionId);
    const responses = [];

    // If just starting
    if (session.history.length === 0 && !userMessage) {
        const salesResponse = salesAgent(session, null);
        if (salesResponse) responses.push(salesResponse);
        return responses;
    }

    // Sales Phase
    if (session.step === 'GATHER_INFO') {
        const response = salesAgent(session, userMessage);
        if (response) {
            responses.push(response);
        } else {
            // Sales finished, move immediately to verification
            responses.push({ text: "Thank you. Verifying your details...", from: "system" });
            const verifyResponse = verificationAgent(session);
            responses.push(verifyResponse);

            // Move to Underwriting
            responses.push({ text: "Analyzing credit profile...", from: "system" });
            const uwResponse = underwritingAgent(session);
            responses.push(uwResponse);
        }
    }
    // If we are already in decision state, maybe handle generating sanction letter or reset
    else if (session.step === 'DECISION') {
        if (userMessage && userMessage.toLowerCase().includes('sanction')) {
            responses.push({ text: "Generating your sanction letter...", from: "system" });
            // In a real flow, we might trigger generation here, but the UI will likely call the endpoint directly.
        } else {
            responses.push({ text: "Is there anything else I can help you with?", from: "sales-agent" });
        }
    }

    return responses;
};

module.exports = { orchestrate, getSession };
