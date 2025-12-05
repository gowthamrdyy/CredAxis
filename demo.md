# CredAxis Demo Script

**Total Time**: ~2 Minutes

## Setup
1. **Start Backend**:
   ```bash
   cd server
   node index.js
   ```
2. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```
3. **Open Browser**: Go to `http://localhost:5173`

## Walkthrough

### 1. Introduction
- Show the landing page/chat interface.
- Point out the "CredAxis" branding and the "AI-Powered Loan Assistant" subtitle.

### 2. Sales Conversation
- **User**: Type "I want a personal loan".
- **Agent**: Asks for Name.
- **Action**: Type "Anil Kumar".
- **Agent**: Asks for Phone.
- **Action**: Click Quick Action `+919900112233` (or type it).
- **Agent**: Asks for PAN.
- **Action**: Click Quick Action `AAAAA1111A`.
- **Agent**: Asks for Income.
- **Action**: Click `₹50,000`.
- **Agent**: Asks for Loan Amount.
- **Action**: Click `₹3 Lakhs`.
- **Agent**: Asks for Purpose.
- **Action**: Type "Home renovation".
- **Agent**: Asks for Tenure.
- **Action**: Click `24 Months`.

### 3. Verification & Underwriting (Automated)
- Observe the **Progress Stepper** moving from "Gathering Info" to "Verifying".
- **Verification Agent**: Confirms "Anil Kumar" found in CRM.
- Observe move to "Underwriting".
- **Underwriting Agent**: Analyzes credit score (740) and approves the loan.
- **Decision**: Displays "APPROVED" message with ROI (12.5%) and Amount (₹3,00,000).

### 4. Sanction Letter
- A green box appears: "Sanction Letter Available".
- Click **"Generate Sanction Letter"**.
- Click **"Download PDF"**.
- Open the PDF to show the professional letterhead, applicant details, and approved terms.

### 5. Conclusion
- Highlight the speed (TAT < 2 mins).
- Mention the multi-agent architecture working behind the scenes.
