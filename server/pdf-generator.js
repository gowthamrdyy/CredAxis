const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

async function generateSanctionLetter(data, sessionId) {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const fontSize = 12;
    const margin = 50;
    let yPosition = height - margin;

    const drawText = (text, options = {}) => {
        page.drawText(text, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font: options.font || font,
            color: rgb(0, 0, 0),
            ...options
        });
        yPosition -= (options.lineHeight || 20);
    };

    // Professional Styling
    const primaryColor = rgb(0, 0.2, 0.4); // Navy Blue
    const secondaryColor = rgb(0.2, 0.2, 0.2); // Dark Gray

    // Header Background
    page.drawRectangle({
        x: 0,
        y: height - 100,
        width: width,
        height: 100,
        color: primaryColor
    });

    // Header Text
    const bankName = data.decision.bankName || 'CredAxis Bank Ltd.';
    page.drawText(bankName, {
        x: margin,
        y: height - 40,
        size: 24,
        font: boldFont,
        color: rgb(1, 1, 1)
    });

    page.drawText('SANCTION LETTER', {
        x: margin,
        y: height - 70,
        size: 14,
        font: font,
        color: rgb(0.9, 0.9, 0.9)
    });

    yPosition = height - 140;

    // Applicant Details Section
    drawText(`Date: ${new Date().toLocaleDateString()}`, { color: secondaryColor });
    yPosition -= 10;

    drawText(`To,`, { font: boldFont });
    drawText(`${data.name}`);
    drawText(`Phone: ${data.phone}`);
    drawText(`PAN: ${data.pan}`);
    if (data.companyName) drawText(`Company: ${data.companyName}`);

    yPosition -= 30;

    drawText('Subject: Sanction of Personal Loan Facility', { font: boldFont, size: 13 });

    yPosition -= 20;

    drawText('Dear Applicant,', { lineHeight: 25 });
    drawText('We are pleased to inform you that based on your application and credit assessment, we have');
    drawText(`approved a personal loan facility from ${bankName} under the following terms:`);

    yPosition -= 30;

    // Loan Details Box
    const boxTop = yPosition + 10;
    const boxHeight = 120;
    page.drawRectangle({
        x: margin - 10,
        y: boxTop - boxHeight,
        width: width - (margin * 2) + 20,
        height: boxHeight,
        borderColor: primaryColor,
        borderWidth: 1,
        color: rgb(0.95, 0.97, 1) // Light Blue background
    });

    const textStart = margin + 10;
    let boxY = boxTop - 30;

    page.drawText(`Approved Loan Amount:`, { x: textStart, y: boxY, size: 12, font: font, color: secondaryColor });
    page.drawText(`INR ${data.decision.approvedAmount}`, { x: textStart + 200, y: boxY, size: 12, font: boldFont, color: primaryColor });

    boxY -= 25;
    page.drawText(`Rate of Interest:`, { x: textStart, y: boxY, size: 12, font: font, color: secondaryColor });
    page.drawText(`${data.decision.roi}% p.a.`, { x: textStart + 200, y: boxY, size: 12, font: boldFont, color: primaryColor });

    boxY -= 25;
    page.drawText(`Tenure:`, { x: textStart, y: boxY, size: 12, font: font, color: secondaryColor });
    page.drawText(`${data.decision.tenureMonths || data.tenure} months`, { x: textStart + 200, y: boxY, size: 12, font: boldFont, color: primaryColor });

    yPosition -= (boxHeight + 40);

    drawText('Terms & Conditions:', { font: boldFont, size: 11 });
    drawText('1. This sanction is valid for 30 days from the date of issue.', { size: 10 });
    drawText('2. Disbursement is subject to final verification of documents.', { size: 10 });
    drawText('3. The bank reserves the right to withdraw this sanction at its discretion.', { size: 10 });

    yPosition -= 50;
    drawText('For ' + bankName, { font: boldFont });
    yPosition -= 40;
    drawText('(Authorized Signatory)', { size: 10 });
    drawText('Credit Risk Department', { size: 10 });

    const pdfBytes = await pdfDoc.save();
    const fileName = `sanction_${sessionId}.pdf`;
    const filePath = path.join(__dirname, 'output', fileName);

    fs.writeFileSync(filePath, pdfBytes);
    return fileName;
}

module.exports = { generateSanctionLetter };
