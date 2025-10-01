'use strict';
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzru33MjgEi3RL3NZJNt8xtL6IlcT50iY7C8_gbRyHJQFh47rebNNsc2oS5XpM42WGy/exec";


document.addEventListener('DOMContentLoaded', () => {

    // --- Employee Data Store ---
    const employeeDataStore = {
        "Ajith Kumar B": { id: "SH007", designation: "Senior", monthlySalary: 21000, joinedDate: "25/09/2023", signaturePath: "assets/sign/ajithkumar.jpg" },
        // "Raja": { id: "SH004", designation: "Driver", monthlySalary: 19000, joinedDate: "01/03/2024" }
    };

    // --- DOM Element References ---
    const form = document.getElementById('salarySlipForm');
    const signatureModal = document.getElementById("signature-modal");
    const confirmModal = document.getElementById('action-confirm-modal');
    const canvas = document.getElementById("signature-canvas");
    const signaturePad = new SignaturePad(canvas, { backgroundColor: 'rgb(255, 255, 255)' });
    let currentSignatureTarget = null;

    /**
     * Initializes the application by setting up event listeners,
     * populating default values, and performing the first calculation.
     */
    function initializeApp() {
        populateDatalist();
        setupEventListeners();

        // Set defaults for a fresh form
        setDefaultPayPeriod();
        document.getElementById('outstation-rate').value = 300;
        document.getElementById('extraduty-rate').value = 100;

        calculateAndDisplaySalary();
    }
    /**
     * Populates the employee name datalist from the data store.
     */
    function populateDatalist() {
        const driverDatalist = document.getElementById('driver-list');
        driverDatalist.innerHTML = '';
        for (const name in employeeDataStore) {
            const option = document.createElement('option');
            option.value = name;
            driverDatalist.appendChild(option);
        }
    }

    /**
     * Sets up all necessary event listeners for the form and buttons.
     */
    function setupEventListeners() {
        form.addEventListener('input', handleFormInput);

        // NEW: Event listener for the Share button
        document.getElementById('share-button').addEventListener('click', (e) => {
            e.stopPropagation();
            generateShareCode();
        });

        // NEW: Event listener for the "Load from Code" button.
        document.getElementById('load-code-button').addEventListener('click', () => {
            loadFromCode();
        });

        // REPLACE the existing 'print-button' listener with this corrected one.
        document.getElementById('print-button').addEventListener('click', (e) => {
            e.stopPropagation();
            const employeeSignatureSrc = document.getElementById('employee-signature-image').src;
            const authSignatureSrc = document.getElementById('auth-signature-image').src;

            // --- UPDATED VALIDATION LOGIC ---
            // The employee signature is valid if it's a drawn signature OR a loaded image file.
            const isEmployeeSigValid = employeeSignatureSrc.includes('data:image') || employeeSignatureSrc.includes('.jpg') || employeeSignatureSrc.includes('.png');

            // The authorised signature must be drawn.
            const isAuthSigValid = authSignatureSrc.includes('data:image');

            if (!isAuthSigValid || !isEmployeeSigValid) {
                showToast('Both signatures are required to save and print.');
                return;
            }

            const onConfirmAction = async () => {
                const modal = document.getElementById('action-confirm-modal');
                const content = modal.querySelector('.modal-content');
                const originalHTML = content.innerHTML;

                content.innerHTML = `<h3><i class="fas fa-spinner fa-spin"></i> Saving...</h3><p>Please wait, saving data to the sheet.</p>`;

                const success = await saveToSheet();

                if (success) {
                    content.innerHTML = `
                        <h3>✅ Success!</h3>
                        <p>Data saved. Click OK to print the salary slip.</p>
                        <div class="modal-actions">
                            <button class="modal-button confirm" id="final-print-btn">OK</button>
                        </div>`;
                    document.getElementById('final-print-btn').onclick = () => {
                        modal.classList.remove('active');
                        content.innerHTML = originalHTML;
                        window.print();
                    };
                } else {
                    content.innerHTML = `
                        <h3>❌ Error!</h3>
                        <p>Failed to save data. Please check the console and try again.</p>
                        <div class="modal-actions">
                            <button class="modal-button cancel" id="error-close-btn">Close</button>
                        </div>`;
                    document.getElementById('error-close-btn').onclick = () => {
                        modal.classList.remove('active');
                        content.innerHTML = originalHTML;
                    };
                }
            };

            showActionConfirm('Save & Print Slip', 'This will save the record to Google Sheets. Proceed?', onConfirmAction);
        });
        
        document.getElementById('reset-button').addEventListener('click', (e) => {
            e.stopPropagation();
            showActionConfirm('Reset Form', 'Are you sure you want to clear all fields? This action cannot be undone.', resetForm);
        });

        const fabToggle = document.getElementById('fab-main-toggle');
        fabToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            fabToggle.parentElement.classList.toggle('active');
        });
        document.addEventListener('click', () => {
            fabToggle.parentElement.classList.remove('active');
        });
    }

    /**
     * NEW: Generates a shareable link with all form data and copies it to the clipboard.
     */
    /**
 * NEW & IMPROVED: Generates a shorter, shareable code by excluding image data
 * for a smoother "share for approval" workflow.
 */
    /**
 * NEW & IMPROVED: Generates a shorter, shareable code by excluding image data
 * for a smoother "share for approval" workflow.
 */
    function generateShareCode() {
        // 1. Create a JSON object with all form data (NOW WITH EMPLOYEE SIGNATURE).
        const dataToShare = {};
        const fieldIds = [
            'employee-name', 'pay-period', 'employee-id', 'monthly-salary', 'outstation-qty',
            'outstation-rate', 'extraduty-qty', 'extraduty-rate', 'advance-deduction',
            'lop-days', 'total-month-days'
        ];

        const employeeName = document.getElementById('employee-name').value;
        if (!employeeName) {
            showToast('Please select an employee before sharing the code.');
            return;
        }

        fieldIds.forEach(id => {
            dataToShare[id] = document.getElementById(id).value;
        });

        // ADDED: Include the employee signature in the share code
        const employeeSignature = document.getElementById('employee-signature-image').src;
        if (employeeSignature && employeeSignature.startsWith('data:image')) {
            dataToShare.employeeSignature = employeeSignature;
        }


        // 2. Compress the JSON string.
        const jsonString = JSON.stringify(dataToShare);
        const compressedCode = LZString.compressToEncodedURIComponent(jsonString);

        // 3. Copy the compressed code to the clipboard.
        navigator.clipboard.writeText(compressedCode).then(() => {
            showToast('Share Code copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy code: ', err);
            showToast('Error: Could not copy the code.');
        });
    }
    // REPLACE your old function with this corrected one.
    function loadFromCode() {
        const inputElement = document.getElementById('share-code-input');
        const compressedCode = inputElement.value;
        const loadButton = document.getElementById('load-code-button');

        if (!compressedCode) {
            showToast('Please paste a share code into the box first.');
            return;
        }

        loadButton.classList.add('loading');

        setTimeout(() => {
            try {
                const jsonString = LZString.decompressFromEncodedURIComponent(compressedCode);
                if (!jsonString) throw new Error("Invalid or corrupted code.");

                const data = JSON.parse(jsonString);

                // Populate all regular form fields
                for (const id in data) {
                    if (id !== 'employeeSignature') {
                        const element = document.getElementById(id);
                        if (element) {
                            element.value = data[id];
                            // Trigger label animation for pre-filled fields
                            element.placeholder = ' ';
                        }
                    }
                }

                // Populate the employee signature if it exists in the code
                const targetImage = document.getElementById('employee-signature-image');
                const placeholder = document.getElementById('employee-sig-placeholder');
                if (targetImage && data.employeeSignature) {
                    targetImage.src = data.employeeSignature;
                    targetImage.style.display = 'block';
                    if (placeholder) placeholder.style.display = 'none';
                }

                calculateAndDisplaySalary();
                inputElement.value = '';
                showToast('Data loaded successfully!');

            } catch (error) {
                console.error('Failed to load from code:', error);
                showToast('The provided code is invalid. Please check and try again.');
            } finally {
                loadButton.classList.remove('loading');
            }
        }, 100);
    }


    function handleFormInput(e) {
        if (e.target.id === 'employee-name') {
            handleEmployeeSelection(e.target.value);
        }
        if (e.target.id === 'pay-period') {
            updateDaysInMonth(e.target.value);
        }
        calculateAndDisplaySalary();
    }

    function setDefaultPayPeriod() {
        const payPeriodInput = document.getElementById('pay-period');
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const year = today.getFullYear();
        const currentMonth = `${year}-${month}`;
        payPeriodInput.value = currentMonth;
        updateDaysInMonth(currentMonth);
    }

    // REPLACE calculateAndDisplaySalary with this new version
    function calculateAndDisplaySalary() {
        const monthlySalary = parseFloat(document.getElementById('monthly-salary').value) || 0;
        const outstationRate = parseFloat(document.getElementById('outstation-rate').value) || 300;
        const extradutyRate = parseFloat(document.getElementById('extraduty-rate').value) || 100;
        const outstationQty = parseFloat(document.getElementById('outstation-qty').value) || 0;
        const extradutyQty = parseFloat(document.getElementById('extraduty-qty').value) || 0;
        const advanceDeduction = parseFloat(document.getElementById('advance-deduction').value) || 0;
        const lopDays = parseFloat(document.getElementById('lop-days').value) || 0;
        const totalMonthDays = parseFloat(document.getElementById('total-month-days').value) || 0;
        const adjustment = parseFloat(document.getElementById('adjustment-amount').value) || 0;

        // --- Base Calculations ---
        const perDaySalary = totalMonthDays > 0 ? monthlySalary / totalMonthDays : 0;
        const outstationTotal = outstationQty * outstationRate;
        const extraDutyTotal = extradutyQty * extradutyRate;

        // --- Formal Payslip Calculations (Gross-to-Net) ---
        // 1. Gross Earnings = Full Salary + All Allowances
        const grossEarningsForPrint = monthlySalary + outstationTotal + extraDutyTotal + adjustment;

        // 2. All Deductions = LOP + Advance
        const lopDeduction = perDaySalary * lopDays;
        const totalDeductionsForPrint = lopDeduction + advanceDeduction;

        // 3. Final Net Pay = Gross Earnings - All Deductions
        const actualNetPayable = grossEarningsForPrint - totalDeductionsForPrint;
        const roundedNetPayable = Math.round(actualNetPayable);

        // --- Update UI ---
        updatePrintableSlip({
            monthlySalary,
            outstationQty, outstationRate, outstationTotal,
            extradutyQty, extradutyRate, extraDutyTotal,
            advanceDeduction, lopDays, lopDeduction,
            totalMonthDays, payableDays: totalMonthDays - lopDays, // Keep for display
            grossEarningsForPrint, // Pass this new value
            totalDeductionsForPrint, // Pass this new value
            actualNetPayable,
            roundedNetPayable
        });
    }

    // REPLACE updatePrintableSlip with this new version
    function updatePrintableSlip(data) {
        const setText = (id, value) => document.getElementById(id).textContent = value;
        const payPeriodValue = document.getElementById('pay-period').value;
        const formattedPayPeriod = payPeriodValue ? new Date(payPeriodValue + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '-';

        setText('print-pay-period', formattedPayPeriod);
        setText('print-employee-name', document.getElementById('employee-name').value || '-');
        setText('print-employee-id', document.getElementById('employee-id').value || '-');
        setText('print-designation', document.getElementById('designation').value || '-');
        setText('print-joined-date', document.getElementById('joined-date').value || '-');
        setText('print-pay-date', new Date().toLocaleDateString('en-GB'));
        setText('print-total-month-days', data.totalMonthDays || '-');
        setText('print-lop-days', data.lopDays || '-');
        setText('print-payable-days', data.payableDays);

        // Earnings Column
        setText('print-monthly-salary', data.monthlySalary.toFixed(2));
        setText('print-outstation-calc', `${data.outstationQty} x ${data.outstationRate}`);
        setText('print-outstation-total', data.outstationTotal.toFixed(2));
        setText('print-extraduty-calc', `${data.extradutyQty} x ${data.extradutyRate}`);
        setText('print-extraduty-total', data.extraDutyTotal.toFixed(2));

        // Deductions Column
        setText('print-lop-deduction', data.lopDeduction.toFixed(2));
        setText('print-advance-deduction', data.advanceDeduction.toFixed(2));

        // Totals Section
        // THIS IS THE KEY FIX FOR DISPLAY
        setText('print-total-earnings', data.grossEarningsForPrint.toFixed(2));
        setText('print-total-deductions', data.totalDeductionsForPrint.toFixed(2));

        // Final Net Pay Section
        setText('print-net-payable', `₹ ${data.roundedNetPayable.toFixed(2)}`);
        setText('screen-net-payable', `₹ ${data.actualNetPayable.toFixed(2)}`);
        setText('print-net-payable-words', `(In Words: ${numberToWords(data.roundedNetPayable)} Rupees Only)`);

        // if (data.actualNetPayable !== data.roundedNetPayable) {
        //     document.getElementById('print-net-payable-note').textContent = `(Rounded from actual amount of ₹${data.actualNetPayable.toFixed(2)})`;
        // } else {
        //     document.getElementById('print-net-payable-note').textContent = '';
        // }

        document.getElementById('print-auth-signature-image').src = document.getElementById('auth-signature-image').src;
        document.getElementById('print-employee-signature-image').src = document.getElementById('employee-signature-image').src;
    }

    function updateDaysInMonth(payPeriodValue) {
        if (payPeriodValue) {
            const [year, month] = payPeriodValue.split('-');
            const daysInMonth = new Date(year, month, 0).getDate();
            document.getElementById('total-month-days').value = daysInMonth;
        }
    }

    function resetForm() {
        form.reset();
        document.querySelectorAll('.signature-image').forEach(img => {
            img.src = '';
            img.style.display = 'none';
        });
        document.querySelectorAll('.signature-box span').forEach(span => {
            span.style.display = 'block';
        });
        initializeApp();
    }

    function numberToWords(num) {
        if (num === 0) return 'Zero';
        const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
        const n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (!n) return '';
        let str = '';
        str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
        str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
        str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
        str += (n[4] != 0) ? (a[Number(n[4])] + ' Hundred ') : '';
        str += (n[5] != 0) ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
        return str.trim();
    }

    function showActionConfirm(title, message, onConfirm) {
        document.getElementById('action-confirm-title').textContent = title;
        document.getElementById('action-confirm-message').textContent = message;
        const confirmButton = document.getElementById('action-confirm-button');
        const cancelButton = document.getElementById('action-cancel-button');

        const confirmHandler = () => {
            // confirmModal.classList.remove('active');
            onConfirm();
            cleanup();
        };
        const cancelHandler = () => {
            confirmModal.classList.remove('active');
            cleanup();
        };
        const cleanup = () => {
            confirmButton.removeEventListener('click', confirmHandler);
            cancelButton.removeEventListener('click', cancelHandler);
        };

        confirmButton.addEventListener('click', confirmHandler);
        cancelButton.addEventListener('click', cancelHandler);
        confirmModal.classList.add('active');
    }

    window.openSignaturePad = (targetImageId) => {
        currentSignatureTarget = document.getElementById(targetImageId);
        signatureModal.classList.add('active');
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        canvas.getContext("2d").scale(ratio, ratio);
        signaturePad.clear();
    };

    window.closeSignaturePad = () => signatureModal.classList.remove('active');
    window.clearSignature = () => signaturePad.clear();
    window.saveSignature = () => {
        if (signaturePad.isEmpty()) {
            alert("Please provide a signature first.");
            return;
        }
        const dataURL = signaturePad.toDataURL("image/png");
        if (currentSignatureTarget) {
            currentSignatureTarget.src = dataURL;
            currentSignatureTarget.style.display = 'block';
            currentSignatureTarget.previousElementSibling.style.display = 'none';
        }
        closeSignaturePad();
        calculateAndDisplaySalary();
    };

    // REPLACE the entire function with this version
    function handleEmployeeSelection(employeeName) {
        const employee = employeeDataStore[employeeName];
        const employeeSigImg = document.getElementById('employee-signature-image');
        const employeeSigPlaceholder = document.getElementById('employee-sig-placeholder');

        // First, reset all fields
        document.getElementById('employee-id').value = '';
        document.getElementById('designation').value = '';
        document.getElementById('monthly-salary').value = '';
        document.getElementById('joined-date').value = '';
        employeeSigImg.src = '';
        employeeSigImg.style.display = 'none';
        employeeSigPlaceholder.style.display = 'block';

        // If a valid employee is selected, populate their data
        if (employee) {
            document.getElementById('employee-id').value = employee.id || '';
            document.getElementById('designation').value = employee.designation || '';
            document.getElementById('monthly-salary').value = employee.monthlySalary || '';
            document.getElementById('joined-date').value = employee.joinedDate || '';

            // NEW: Check for and apply the default signature
            if (employee.signaturePath) {
                employeeSigImg.src = employee.signaturePath;
                employeeSigImg.style.display = 'block';
                employeeSigPlaceholder.style.display = 'none';
            }
        }

        // Finally, recalculate the salary with the new data
        calculateAndDisplaySalary();
    }
    // --- NEW Toast Notification Function ---
    function showToast(message) {
        const toast = document.getElementById('toast-notification');
        const toastMessage = document.getElementById('toast-message');

        toastMessage.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000); // The message will disappear after 3 seconds
    }

    // ADD THIS ENTIRE FUNCTION
    async function saveToSheet() {
        const dataToShare = {};
        const fieldIds = ['employee-name', 'pay-period', 'employee-id', 'monthly-salary'];
        fieldIds.forEach(id => dataToShare[id] = document.getElementById(id).value);
        const shareCode = LZString.compressToEncodedURIComponent(JSON.stringify(dataToShare));

        const payload = {
            payPeriod: document.getElementById('pay-period').value,
            employeeName: document.getElementById('employee-name').value,
            employeeId: document.getElementById('employee-id').value,
            designation: document.getElementById('designation').value,
            monthlySalary: document.getElementById('monthly-salary').value,
            payableDays: document.getElementById('print-payable-days').textContent,
            totalEarnings: document.getElementById('print-total-earnings').textContent.replace('₹ ', ''),
            totalDeductions: document.getElementById('print-total-deductions').textContent.replace('₹ ', ''),
            netPayableAmount: document.getElementById('screen-net-payable').textContent.replace('₹ ', ''),
            authSignature: document.getElementById('auth-signature-image').src,
            employeeSignature: document.getElementById('employee-signature-image').src,
            shareCode: shareCode
        };

        try {
            await fetch(SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // bypasses CORS check
                body: JSON.stringify(payload),
                headers: { 'Content-Type': 'application/json' },
            });

            // Can't read result here in no-cors mode
            console.log('Data sent (no-cors mode, response unreadable)');
            return true;

        } catch (error) {
            console.error('Error sending data to sheet:', error);
            showToast('❌ Network error. Failed to save data.');
            return false;
        }

    }
    // --- START THE APPLICATION ---
    initializeApp();
});