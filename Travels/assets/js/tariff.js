/* ===================================================================
   TARIFF PAGE JAVASCRIPT | SHRISH TRAVELS
   Handles tab switching, fare estimation, and quotation generation.
   =================================================================== */

'use strict';

// --- 1. Data Store & Global State ---
const PRIMARY_BOOKING_NUMBER = '+918883451668';
const vehicleData = {
    'local-sedan': { type: 'local', name: '4+1 Sedan', baseFare: 1300, kmRate: 14, hrRate: 260, baseKm: 50, baseHr: 5 },
    'local-innova': { type: 'local', name: '7+1 Innova', baseFare: 1900, kmRate: 19, hrRate: 300, baseKm: 50, baseHr: 5 },
    'local-crysta': { type: 'local', name: '7+1 Innova Crysta', baseFare: 2200, kmRate: 22, hrRate: 440, baseKm: 50, baseHr: 5 },
    'local-tempo': { type: 'local', name: '12+1 Tempo Traveller', baseFare: 3000, kmRate: 24, hrRate: 550, baseKm: 50, baseHr: 5 },
    'outstation-sedan': { type: 'outstation', name: '4+1 Sedan', kmRate: 14, bata: 700, minKm: 250 },
    'outstation-innova': { type: 'outstation', name: '7+1 Innova', kmRate: 19, bata: 800, minKm: 250 },
    'outstation-crysta': { type: 'outstation', name: '7+1 Crysta', kmRate: 22, bata: 800, minKm: 250 },
    'outstation-tempo': { type: 'outstation', name: '12+1 Tempo Traveller', kmRate: 24, bata: 1000, minKm: 300 }
};

let currentVehicle = null;
let currentEstimate = null;

// --- 2. Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initializeTabs();
    initializeEstimatorButtons();

    // The FAQ accordion is now handled by common.js, so no need for a separate initializer here.
});


// --- 3. Core UI Functions ---
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            // Update button active state
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Show the target tab content
            tabContents.forEach(content => {
                if (content.id === `${targetTab}-tab`) {
                    content.classList.add('active');
                } else {
                    content.classList.remove('active');
                }
            });
        });
    });
}

function initializeEstimatorButtons() {
    document.querySelectorAll('.btn-estimate').forEach(button => {
        button.addEventListener('click', function() {
            const card = this.closest('.package-card');
            if (card) {
                const vehicleId = card.dataset.vehicle;
                if (vehicleId) openModal(vehicleId);
            }
        });
    });
}


// --- 4. Unified Modal Logic ---
function openModal(vehicleId) {
    currentVehicle = vehicleData[vehicleId];
    if (!currentVehicle) return;

    const estimatorModal = document.getElementById('estimatorModal');
    const modalTitle = document.getElementById('modalTitle');

    modalTitle.textContent = `Estimate for ${currentVehicle.name}`;
    renderEstimatorView(); // Build the form inside the modal
    estimatorModal.classList.add('active');
    document.body.classList.add('no-scroll');

    // Attach close event listener
    estimatorModal.querySelector('.modal-close').addEventListener('click', closeModal);
}

function closeModal() {
    const estimatorModal = document.getElementById('estimatorModal');
    estimatorModal.classList.remove('active');
    document.body.classList.remove('no-scroll');
    currentVehicle = null;
    currentEstimate = null;
}

function renderEstimatorView() {
    const modalBody = document.getElementById('modalBody');
    const modalFooter = document.getElementById('modalFooter');
    modalBody.innerHTML = '';
    modalFooter.innerHTML = '';

    const form = document.createElement('form');
    form.className = 'estimator-form';
    form.onsubmit = (e) => e.preventDefault(); // Prevent form from submitting

    if (currentVehicle.type === 'local') {
        form.innerHTML = `
            <div class="form-group">
                <label for="extraKm">Extra Kilometers (beyond ${currentVehicle.baseKm} KMs)</label>
                <input type="number" class="form-input" id="extraKm" min="0" placeholder="e.g., 20">
            </div>
            <div class="form-group">
                <label for="extraHr">Extra Hours (beyond ${currentVehicle.baseHr} Hrs)</label>
                <input type="number" class="form-input" id="extraHr" min="0" placeholder="e.g., 2">
            </div>
        `;
    } else { // Outstation
        form.innerHTML = `
            <div class="form-group">
                <label for="totalDays">Number of Days</label>
                <input type="number" class="form-input" id="totalDays" min="1" value="1">
            </div>
            <div class="form-group">
                <label for="totalKm">Total Kilometers (Approx.)</label>
                <input type="number" class="form-input" id="totalKm" min="0" placeholder="Min. ${currentVehicle.minKm} KMs/day">
            </div>
        `;
    }
    modalBody.appendChild(form);

    const resultDiv = document.createElement('div');
    resultDiv.className = 'estimate-result';
    resultDiv.innerHTML = `
        <div class="result-label">Estimated Total</div>
        <div id="estimatedTotal" class="result-value">₹0</div>
        <div id="estimateBreakdown" class="result-breakdown">Enter details to see cost.</div>
    `;
    modalBody.appendChild(resultDiv);
    
    // Add event listeners for real-time calculation
    form.querySelectorAll('input').forEach(input => input.addEventListener('input', calculateEstimate));

    modalFooter.innerHTML = `
        <button id="generateQuoteBtn" class="cta-btn primary" disabled>Generate Quotation</button>
    `;

    document.getElementById('generateQuoteBtn').addEventListener('click', renderQuotationView);

    calculateEstimate(); // Initial calculation
}

function renderQuotationView() { 
    if (!currentEstimate) return;

    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalFooter = document.getElementById('modalFooter');
    
    modalTitle.textContent = 'Travel Quotation';
    modalBody.innerHTML = generateModalQuotationHTML(currentEstimate);

    modalFooter.innerHTML = `
        <div class="quotation-footer-actions">
            <a href="tel:${PRIMARY_BOOKING_NUMBER}" class="cta-btn primary"><i class="ri-phone-fill"></i> Call to Book</a>
            <div class="secondary-actions">
                <button class="btn-secondary-action" id="shareBtn"><i class="ri-whatsapp-fill"></i> Share</button>
                <button class="btn-secondary-action" id="downloadBtn"><i class="ri-download-2-fill"></i> Download</button>
            </div>
        </div>
    `;
    
    document.getElementById('shareBtn').addEventListener('click', shareQuotation);
    document.getElementById('downloadBtn').addEventListener('click', downloadQuotation);
}


// --- 5. Calculation Logic ---
function calculateEstimate() {
    if (!currentVehicle) return;

    let total = 0;
    let breakdown = '';
    const generateQuoteBtn = document.getElementById('generateQuoteBtn');

    if (currentVehicle.type === 'local') {
        const extraKm = parseInt(document.getElementById('extraKm')?.value) || 0;
        const extraHr = parseInt(document.getElementById('extraHr')?.value) || 0;

        const extraKmCost = extraKm * currentVehicle.kmRate;
        const extraHrCost = extraHr * currentVehicle.hrRate;
        total = currentVehicle.baseFare + extraKmCost + extraHrCost;

        breakdown = `Base (₹${currentVehicle.baseFare.toLocaleString()}) + KMs (₹${extraKmCost.toLocaleString()}) + Hours (₹${extraHrCost.toLocaleString()})`;
        currentEstimate = { vehicleType: currentVehicle.name, packageType: 'Local Package', basePackage: `${currentVehicle.baseHr} Hours & ${currentVehicle.baseKm} KMs`, baseCost: currentVehicle.baseFare, extraKm, extraKmCost, extraHr, extraHrCost, total };
    
    } else { // Outstation
        const totalDays = parseInt(document.getElementById('totalDays')?.value) || 1;
        const totalKm = parseInt(document.getElementById('totalKm')?.value) || 0;

        const minKmRequired = totalDays * currentVehicle.minKm;
        const chargedKm = Math.max(totalKm, minKmRequired);
        const kmCost = chargedKm * currentVehicle.kmRate;
        const bataCost = totalDays * currentVehicle.bata;
        total = kmCost + bataCost;

        breakdown = `(${chargedKm.toLocaleString()} KMs × ₹${currentVehicle.kmRate}) + (Driver BATA × ${totalDays} Day/s)`;
        currentEstimate = { vehicleType: currentVehicle.name, packageType: 'Outstation Package', totalDays, totalKm, chargedKm, kmCost, bataCost, total, kmRate: currentVehicle.kmRate, bata: currentVehicle.bata };
    }

    document.getElementById('estimatedTotal').textContent = `₹${total.toLocaleString()}`;
    document.getElementById('estimateBreakdown').innerHTML = breakdown;
    generateQuoteBtn.disabled = total <= 0;
}


// --- 6. Sharing & Downloading ---
function shareQuotation() {
    if (!currentEstimate) return;
    let message = `*Your Travel Quotation from Shrish Travels*\n\n`;
    message += `*Vehicle:* ${currentEstimate.vehicleType}\n`;
    message += `*Trip Type:* ${currentEstimate.packageType}\n\n`;
    message += `*ESTIMATED COST BREAKDOWN*\n`;
    if (currentEstimate.packageType === 'Local Package') {
        message += `• Base (${currentEstimate.basePackage}): *₹${currentEstimate.baseCost.toLocaleString()}*\n`;
        if (currentEstimate.extraKm > 0) message += `• Extra KMs (${currentEstimate.extraKm} km): *₹${currentEstimate.extraKmCost.toLocaleString()}*\n`;
        if (currentEstimate.extraHr > 0) message += `• Extra Hours (${currentEstimate.extraHr} hr): *₹${currentEstimate.extraHrCost.toLocaleString()}*\n`;
    } else {
        message += `• KM Charges (${currentEstimate.chargedKm} km): *₹${currentEstimate.kmCost.toLocaleString()}*\n`;
        message += `• Driver BATA (${currentEstimate.totalDays} day/s): *₹${currentEstimate.bataCost.toLocaleString()}*\n`;
    }
    message += `----------------------------------\n`;
    message += `*ESTIMATED TOTAL:* \`₹${currentEstimate.total.toLocaleString()}\`\n\n`;
    message += `_Note: Excludes tolls, parking, and state permits._\n\n`;
    message += `*Ready to book?*\nCall us at: ${PRIMARY_BOOKING_NUMBER}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}

function downloadQuotation() {
    if (!currentEstimate) return;
    const printContent = generatePrintableQuotationHTML(currentEstimate);
    const printFrame = document.createElement('iframe');
    printFrame.style.position = 'fixed';
    printFrame.style.top = '-9999px'; // Hide the iframe off-screen
    document.body.appendChild(printFrame);

    const frameDoc = printFrame.contentWindow.document;
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();

    // Wait for content to load before printing
    printFrame.onload = function() {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
        // Optional: remove the frame after printing
        setTimeout(() => { document.body.removeChild(printFrame); }, 1000);
    };
}

// ADD THIS NEW HELPER FUNCTION TO tariff.js
function generatePrintableQuotationHTML(estimate) {
    const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    let detailsHTML = '';

    if (estimate.packageType === 'Local Package') {
        detailsHTML += `<tr><td>Base Package (${estimate.basePackage})</td><td class="amount">₹${estimate.baseCost.toLocaleString()}</td></tr>`;
        if (estimate.extraKm > 0) detailsHTML += `<tr><td>Extra KMs (${estimate.extraKm} km)</td><td class="amount">₹${estimate.extraKmCost.toLocaleString()}</td></tr>`;
        if (estimate.extraHr > 0) detailsHTML += `<tr><td>Extra Hours (${estimate.extraHr} hr)</td><td class="amount">₹${estimate.extraHrCost.toLocaleString()}</td></tr>`;
    } else { // Outstation
        detailsHTML += `<tr><td>Kilometer Charges (${estimate.chargedKm} km × ₹${estimate.kmRate})</td><td class="amount">₹${estimate.kmCost.toLocaleString()}</td></tr>`;
        detailsHTML += `<tr><td>Driver BATA (${estimate.totalDays} day/s × ₹${estimate.bata})</td><td class="amount">₹${estimate.bataCost.toLocaleString()}</td></tr>`;
    }

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <title>Shrish Travels - Quotation</title>
            <style>
                body { font-family: 'Poppins', sans-serif; margin: 0; padding: 20px; color: #1f2937; }
                .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, 0.15); font-size: 16px; line-height: 24px; }
                .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
                .header img { max-width: 80px; }
                .header .brand-info { text-align: right; }
                .details { display: flex; justify-content: space-between; margin-bottom: 40px; }
                table { width: 100%; line-height: inherit; text-align: left; border-collapse: collapse; }
                table th, table td { padding: 10px; border-bottom: 1px solid #eee; }
                table th { background: #f9fafb; font-weight: 600; }
                .amount { text-align: right; font-weight: 700; }
                .total { margin-top: 20px; text-align: right; font-size: 1.2em; font-weight: 700; color: #1e3a8a; }
                .disclaimer { font-size: 0.8em; color: #6b7280; margin-top: 20px; border-top: 1px solid #eee; padding-top: 10px; }
            </style>
            <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
        </head>
        <body>
            <div class="invoice-box">
                <div class="header">
                    <img src="https://travels.shrishgroup.com/assets/images/sh1.webp" alt="Shrish Travels Logo">
                    <div class="brand-info">
                        <strong>Shrish Travels</strong><br>
                        Chennai, Tamil Nadu<br>
                        +91 888 345 1668
                    </div>
                </div>
                <div class="details">
                    <div>
                        <strong>Quotation For:</strong><br>
                        Valued Customer
                    </div>
                    <div>
                        <strong>Date:</strong> ${currentDate}<br>
                        <strong>Vehicle:</strong> ${estimate.vehicleType}
                    </div>
                </div>
                <table>
                    <thead><tr><th>Description</th><th class="amount">Amount</th></tr></thead>
                    <tbody>${detailsHTML}</tbody>
                </table>
                <div class="total">Estimated Total: ₹${estimate.total.toLocaleString()}</div>
                <div class="disclaimer"><strong>Please Note:</strong> This estimate excludes tolls, parking, and state permits, which are charged as per actuals.</div>
            </div>
        </body>
        </html>
    `;
}

// Helper to generate the quotation HTML for the modal
function generateModalQuotationHTML(estimate) {
    let detailsHTML = '';
    if (estimate.packageType === 'Local Package') {
        detailsHTML += `<div class="preview-item"><span>Base Package (${estimate.basePackage})</span><span class="amount">₹${estimate.baseCost.toLocaleString()}</span></div>`;
        if (estimate.extraKm > 0) detailsHTML += `<div class="preview-item"><span>Extra KMs (${estimate.extraKm} km)</span><span class="amount">₹${estimate.extraKmCost.toLocaleString()}</span></div>`;
        if (estimate.extraHr > 0) detailsHTML += `<div class="preview-item"><span>Extra Hours (${estimate.extraHr} hr)</span><span class="amount">₹${estimate.extraHrCost.toLocaleString()}</span></div>`;
    } else {
        detailsHTML += `<div class="preview-item"><span>KM Charges (${estimate.chargedKm} km)</span><span class="amount">₹${estimate.kmCost.toLocaleString()}</span></div>`;
        detailsHTML += `<div class="preview-item"><span>Driver BATA (${estimate.totalDays} day/s)</span><span class="amount">₹${estimate.bataCost.toLocaleString()}</span></div>`;
    }

    return `
    <div class="quotation-preview-card">
        <div class="preview-header">
            <h4>Quotation for ${estimate.vehicleType}</h4>
        </div>
        <div class="preview-line-items">${detailsHTML}</div>
        <div class="preview-total">
            <span>Estimated Total</span>
            <span class="total-amount">₹${estimate.total.toLocaleString()}</span>
        </div>
        <p class="preview-disclaimer">Excludes tolls, parking, and permits.</p>
    </div>`;
}