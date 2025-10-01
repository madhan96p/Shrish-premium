document.addEventListener('DOMContentLoaded', () => {

    // --- Action Confirmation Modal Logic ---
    const actionConfirmModal = document.getElementById('action-confirm-modal');
    const actionConfirmTitle = document.getElementById('action-confirm-title');
    const actionConfirmMessage = document.getElementById('action-confirm-message');
    const actionConfirmButton = document.getElementById('action-confirm-button');
    const actionCancelButton = document.getElementById('action-cancel-button');

    // A reusable function to show the modal
    function showActionConfirmModal(title, message, onConfirm) {
        actionConfirmTitle.textContent = title;
        actionConfirmMessage.textContent = message;

        // Remove existing event listeners
        actionConfirmButton.onclick = null;
        actionCancelButton.onclick = null;

        // Add new event listeners
        actionConfirmButton.onclick = () => {
            actionConfirmModal.classList.remove('active');
            onConfirm(); // Execute the specific action
        };

        actionCancelButton.onclick = () => {
            actionConfirmModal.classList.remove('active');
        };

        actionConfirmModal.classList.add('active');
    }


    // --- Hook up the modal to each action button ---
    // 1. Submit Button
    const submitButton = document.getElementById('submit-button');
    const loadingOverlay = document.getElementById('loading-overlay');
    if (submitButton) {
        submitButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showActionConfirmModal(
                `🚨 Submit Duty Slip #${document.getElementById('ds-no').value}?`,
                '⚠️ Guest signature is mandatory. No changes allowed after submission.',
                () => {
                    const submitBtn = document.getElementById("submit-button");
                    submitBtn.disabled = true;
                    submitBtn.innerText = "Saving...";
                    loadingOverlay.classList.add('active');
                    document.getElementById('dutySlipForm').requestSubmit();
                }
            );
        });
    }

    // 2. WhatsApp Button
    const whatsappButton = document.getElementById('whatsapp-button');
    if (whatsappButton) {
        whatsappButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showActionConfirmModal(
                'Share to Driver via WhatsApp',
                'This will open WhatsApp with a pre-filled message containing the duty details for the driver. Continue?',
                () => {
                    sendToDriverViaWhatsApp();
                }
            );
        });
    }

    // 3. Generate Link Button
    const generateLinkButton = document.getElementById('generate-link-button');
    if (generateLinkButton) {
        generateLinkButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showActionConfirmModal(
                'Generate & Copy Link',
                'A unique shareable link for this duty slip will be generated and copied to your clipboard.',
                () => {
                    generateAndCopyLink();
                }
            );
        });
    }

    // 4. Print Button
    const printButton = document.getElementById('print-button');
    if (printButton) {
        printButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showActionConfirmModal(
                'Print Duty Slip',
                'This will open the print dialog. You can print to paper or save as a PDF for your records or to share.',
                () => {
                    window.print();
                }
            );
        });
    }
    // Add this section to your duty_slip.js
    // 5. Download PDF Button
    const downloadPdfButton = document.getElementById('download-pdf-button');
    if (downloadPdfButton) {
        downloadPdfButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showActionConfirmModal(
                'Download Duty Slip as PDF',
                'This will open the print dialog. Please select "Save as PDF" to download the file.',
                () => {
                    window.print();
                }
            );
        });
    }

    // --- Driver Data Store ---
    const driverData = {
        "AjithKumar": { mobile: "9047382896", signatureUrl: "assets/Sign/Ajithkumar.jpg" },
        "Raja": { mobile: "8838750975", signatureUrl: "assets/Sign/jeganraj.jpg" },
        "Jeganraj": { mobile: "8883451668", signatureUrl: "assets/sign/jeganraj01.jpg" },
    };

    // --- DOM Element References ---
    const modal = document.getElementById("signature-modal");
    const canvas = document.getElementById("signature-canvas");
    const signaturePad = new SignaturePad(canvas, { backgroundColor: 'rgb(255, 255, 255)' });
    let currentSignatureTarget = null;

    // --- Populate Driver Datalist ---
    const driverDatalist = document.getElementById('driver-list');
    for (const driverName in driverData) {
        const option = document.createElement('option');
        option.value = driverName;
        driverDatalist.appendChild(option);
    }

    // --- Driver Auto-fill Logic ---
    document.getElementById('driver-name').addEventListener('input', function () {
        const name = this.value;
        const driver = driverData[name];
        const driverMobileInput = document.getElementById('driver-mobile');
        const authSignatureImage = document.getElementById('auth-signature-image');
        const authSigPlaceholder = document.getElementById('auth-sig-placeholder');

        if (driver) {
            driverMobileInput.value = driver.mobile;
            authSignatureImage.src = driver.signatureUrl;
            authSignatureImage.style.display = 'block';
            authSigPlaceholder.style.display = 'none';
        } else {
            driverMobileInput.value = '';
            authSignatureImage.src = '';
            authSignatureImage.style.display = 'none';
            authSigPlaceholder.style.display = 'block';
        }
    });

    // --- Signature Box Click Listeners ---
    const authSigBox = document.getElementById('auth-signature-box');
    if (authSigBox) {
        authSigBox.addEventListener('click', () => {
            openSignaturePad('auth-signature-image');
        });
    }

    const guestSigBox = document.getElementById('guest-signature-box');
    if (guestSigBox) {
        guestSigBox.addEventListener('click', () => {
            openSignaturePad('guest-signature-image');
        });
    }

    // --- GUEST MOBILE NUMBER VALIDATION ---
    const guestMobileInput = document.getElementById('guest-mobile');
    const mobileError = document.getElementById('mobile-error');

    if (guestMobileInput && mobileError) {
        guestMobileInput.addEventListener('input', function () {
            // Remove non-numeric characters as the user types
            this.value = this.value.replace(/[^0-9]/g, '').substring(0, 10);

            // Show or hide the error message based on length
            if (this.value.length > 0 && this.value.length !== 10) {
                mobileError.style.display = 'inline';
            } else {
                mobileError.style.display = 'none';
            }
        });
    }
    // --- END GUEST MOBILE NUMBER VALIDATION ---

    // --- DRIVER MOBILE NUMBER VALIDATION ---
    const driverMobileInput = document.getElementById('driver-mobile');
    if (driverMobileInput) {
        driverMobileInput.addEventListener('input', function () {
            // Remove non-numeric characters as the user types
            this.value = this.value.replace(/[^0-9]/g, '').substring(0, 10);
        });
    }
    // --- END DRIVER MOBILE NUMBER VALIDATION ---

    document.getElementById('rep-time').addEventListener('input', function () {
        const repTimeValue = this.value;
        const opTimeInput = document.getElementById('time-out');

        if (repTimeValue) {
            // Split the time string (HH:MM) into hours and minutes
            const [hours, minutes] = repTimeValue.split(':').map(Number);

            // Create a date object to perform time calculations
            const date = new Date();
            date.setHours(hours, minutes, 0, 0);

            // Add 45 minutes
            date.setMinutes(date.getMinutes() + 45);

            // Format the new time back to HH:MM string format
            const newHours = String(date.getHours()).padStart(2, '0');
            const newMinutes = String(date.getMinutes()).padStart(2, '0');

            // Set the value of the Op.Time input
            opTimeInput.value = `${newHours}:${newMinutes}`;

            // Trigger the input event on opTimeInput to recalculate total hours
            opTimeInput.dispatchEvent(new Event('input'));

        } else {
            // If reporting time is cleared, clear op time as well
            opTimeInput.value = '';
            opTimeInput.dispatchEvent(new Event('input'));
        }
    });

    document.getElementById('ds-no').addEventListener('input', function () {
        const bookingIdInput = document.getElementById('booking-id');
        bookingIdInput.value = this.value;
    });

    // --- Signature Pad Logic (Global) ---
    function openSignaturePad(targetImageId) {
        if (targetImageId === 'auth-signature-image' && driverData[document.getElementById('driver-name').value]) {
            alert("Clear the driver name to sign manually for Authorised Signatory.");
            return;
        }
        currentSignatureTarget = document.getElementById(targetImageId);
        modal.style.opacity = '1';
        modal.style.display = "flex";
        modal.classList.add('active');
        modal.style.visibility = 'visible';
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        canvas.getContext("2d").scale(ratio, ratio);
        signaturePad.clear();
    }
    function closeSignaturePad() {
        modal.style.opacity = '0';
        modal.style.visibility = 'hidden';
        modal.classList.remove('active');
        modal.style.display = "none";
        signaturePad.clear();
    }
    function clearSignature() { signaturePad.clear(); }
    function saveSignature() {
        if (signaturePad.isEmpty()) { alert("Please provide a signature first."); return; }
        const dataURL = signaturePad.toDataURL("image/png");
        if (currentSignatureTarget) {
            currentSignatureTarget.src = dataURL;
            currentSignatureTarget.style.display = 'block';
            const placeholderId = currentSignatureTarget.id.startsWith('guest') ? 'guest-sig-placeholder' : 'auth-sig-placeholder';
            document.getElementById(placeholderId).style.display = 'none';
        }
        closeSignaturePad();
    }
    window.openSignaturePad = openSignaturePad;
    window.closeSignaturePad = closeSignaturePad;
    window.clearSignature = clearSignature;
    window.saveSignature = saveSignature;

    // --- Auto-Calculation for Driver's Totals ---
    function calculateDriverTotals() {

        // 2. Calculate Total Hours
        const timeOutVal = document.getElementById('driver-time-out').value;
        const timeInVal = document.getElementById('driver-time-in').value;
        if (timeOutVal && timeInVal) {
            const timeOut = new Date(`1970-01-01T${timeOutVal}`);
            let timeIn = new Date(`1970-01-01T${timeInVal}`);
            // Handle overnight trips
            if (timeIn < timeOut) {
                timeIn.setDate(timeIn.getDate() + 1);
            }
            const diffMs = timeIn - timeOut;
            const diffHrs = Math.floor(diffMs / 3600000);
            const diffMins = Math.round((diffMs % 3600000) / 60000);
            document.getElementById('driver-total-hrs').value = `${diffHrs} hrs ${diffMins} mins`;
        } else {
            document.getElementById('driver-total-hrs').value = '';
        }

        // 3. Calculate Total Kilometers
        const kmOut = parseFloat(document.getElementById('driver-km-out').value) || 0;
        const kmIn = parseFloat(document.getElementById('driver-km-in').value) || 0;
        if (kmIn > kmOut) {
            const totalKms = (kmIn - kmOut).toFixed(1);
            document.getElementById('driver-total-kms').value = `${totalKms} Kms`;
        } else {
            document.getElementById('driver-total-kms').value = '';
        }
    }

    // --- Attach Event Listeners ---
    // List of all driver inputs that should trigger a recalculation
    const driverInputs = [
        'date-out', 'date-in',
        'driver-time-out', 'driver-time-in',
        'driver-km-out', 'driver-km-in'
    ];
    driverInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', calculateDriverTotals);
        }
    });

    // ====================================================================
    // --- NEW (V3): COMPLETE LOGICAL VALIDATION & REAL-TIME FEEDBACK ---
    // ====================================================================

    function validateAllInputs() {
        // 1. GATHER ALL RELEVANT FIELDS
        const fields = {
            headerDate: document.getElementById('date'),
            dateOut: document.getElementById('date-out'),
            dateIn: document.getElementById('date-in'),
            driverTimeOut: document.getElementById('driver-time-out'),
            driverTimeIn: document.getElementById('driver-time-in'),
            driverKmOut: document.getElementById('driver-km-out'),
            driverKmIn: document.getElementById('driver-km-in'),
            customerTimeOut: document.getElementById('time-out'),
            customerTimeIn: document.getElementById('time-in'),
            customerKmOut: document.getElementById('km-out'),
            customerKmIn: document.getElementById('km-in')
        };

        // 2. HELPER FUNCTIONS FOR SETTING/CLEARING ERRORS
        const clearError = (el) => el.classList.remove('input-error');
        const setError = (el, message) => {
            el.classList.add('input-error');
            console.error(`Validation Error on #${el.id}: ${message}`);
        };

        // 3. CLEAR ALL PREVIOUS ERRORS
        Object.values(fields).forEach(clearError);

        // 4. HELPER TO CREATE FULL DATETIME OBJECTS
        const createDateTime = (dateEl, timeEl) => {
            const dateVal = dateEl.value;
            const timeVal = timeEl.value;
            return (dateVal && timeVal) ? new Date(`${dateVal}T${timeVal}`) : null;
        };

        // 5. GET ALL VALUES FOR VALIDATION
        const headerDate = fields.headerDate.valueAsDate;
        const driverStartDateTime = createDateTime(fields.dateOut, fields.driverTimeOut);
        const driverEndDateTime = createDateTime(fields.dateIn, fields.driverTimeIn);
        const customerStartDateTime = createDateTime(fields.dateOut, fields.customerTimeOut);
        const customerEndDateTime = createDateTime(fields.dateIn, fields.customerTimeIn);

        const drKmOut = parseFloat(fields.driverKmOut.value) || 0;
        const drKmIn = parseFloat(fields.driverKmIn.value) || 0;
        const custKmOut = parseFloat(fields.customerKmOut.value) || 0;
        const custKmIn = parseFloat(fields.customerKmIn.value) || 0;

        // --- BEGIN ALL VALIDATION CHECKS ---

        // RULE A: HEADER DATE IS THE LIMIT
        if (headerDate) {
            if (fields.dateOut.valueAsDate && fields.dateOut.valueAsDate > headerDate) {
                setError(fields.dateOut, "Date Out cannot be after the main Duty Slip Date.");
            }
            if (fields.dateIn.valueAsDate && fields.dateIn.valueAsDate > headerDate) {
                setError(fields.dateIn, "Date In cannot be after the main Duty Slip Date.");
            }
        }

        // RULE B: END CANNOT BE BEFORE START (CHRONOLOGY)
        if (driverEndDateTime && driverStartDateTime && driverEndDateTime < driverStartDateTime) {
            setError(fields.driverTimeIn, "Driver's end date/time cannot be before their start date/time.");
            setError(fields.dateIn, "Driver's end date/time cannot be before their start date/time.");
        }
        if (customerEndDateTime && customerStartDateTime && customerEndDateTime < customerStartDateTime) {
            setError(fields.customerTimeIn, "Customer's end date/time cannot be before their start date/time.");
            setError(fields.dateIn, "Customer's end date/time cannot be before their start date/time.");
        }

        // RULE C: KILOMETER LOGIC
        if (drKmIn > 0 && drKmIn < drKmOut) {
            setError(fields.driverKmIn, "Driver's Closing KM cannot be less than Opening KM.");
        }
        if (custKmIn > 0 && custKmIn < custKmOut) {
            setError(fields.customerKmIn, "Customer's Closing KM cannot be less than Opening KM.");
        }

        // RULE D: TRIP SEQUENCE LOGIC (DRIVER VS CUSTOMER)
        if (customerStartDateTime && driverStartDateTime && customerStartDateTime < driverStartDateTime) {
            setError(fields.customerTimeOut, "Customer trip cannot start before the driver's duty starts.");
        }
        if (driverEndDateTime && customerEndDateTime && driverEndDateTime < customerEndDateTime) {
            setError(fields.driverTimeIn, "Driver's duty cannot end before the customer's trip ends.");
        }
        if (custKmOut > 0 && custKmOut < drKmOut) {
            setError(fields.customerKmOut, "Customer's Opening KM cannot be less than Driver's Opening KM.");
        }
        if (drKmIn > 0 && drKmIn < custKmIn) {
            setError(fields.driverKmIn, "Driver's Closing KM cannot be less than Customer's Closing KM.");
        }
    }

    // --- ATTACH THE VALIDATION FUNCTION TO ALL RELEVANT FIELDS ---
    const fieldsToValidate = [
        'date', 'date-out', 'date-in',
        'driver-time-out', 'driver-time-in',
        'driver-km-out', 'driver-km-in',
        'time-out', 'time-in',
        'km-out', 'km-in'
    ];

    fieldsToValidate.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', validateAllInputs);
        }
    });

    // --- Link Generation & Form Population ---
    window.generateAndCopyLink = () => {
        const params = new URLSearchParams();
        document.querySelectorAll('.duty-slip-screen input, .duty-slip-screen textarea').forEach(el => {
            if (el.value && el.id && !el.readOnly && !el.disabled) {
                params.append(el.id, el.value);
            }
        });

        // Add signature data to the URL parameters
        const authSig = document.getElementById('auth-signature-image').src;
        const guestSig = document.getElementById('guest-signature-image').src;

        if (authSig && authSig !== window.location.origin + '/assets/images/sh1.png') { // Check if a signature exists
            params.append('auth-signature-data', authSig);
        }
        if (guestSig && guestSig !== '') {
            params.append('guest-signature-data', guestSig);
        }

        const shareableLink = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
        navigator.clipboard.writeText(shareableLink).then(() => alert('Link copied to clipboard!'), () => window.prompt('Failed to copy. Please copy this link manually:', shareableLink));
    };

    function populateFormFromURL() {
        const params = new URLSearchParams(window.location.search);
        params.forEach((value, key) => {
            const element = document.getElementById(key);
            if (element) {
                element.value = value;
            } else if (key === 'auth-signature-data') {
                const img = document.getElementById('auth-signature-image');
                img.src = value;
                img.style.display = 'block';
                document.getElementById('auth-sig-placeholder').style.display = 'none';
            } else if (key === 'guest-signature-data') {
                const img = document.getElementById('guest-signature-image');
                img.src = value;
                img.style.display = 'block';
                document.getElementById('guest-sig-placeholder').style.display = 'none';
            }
        });

        if (params.has('driver-name')) {
            document.getElementById('driver-name').dispatchEvent(new Event('input'));
        }
        calculateDriverTotals();
    }


    window.sendToDriverViaWhatsApp = () => {
        // 1. Get Driver's Mobile Number and Validate
        const driverMobile = document.getElementById('driver-mobile').value.trim();
        if (!driverMobile) {
            alert('Please enter a driver mobile number first.');
            return;
        }
        // Format for WhatsApp URL (removes non-digits, assumes country code if not present)
        const whatsappNumber = driverMobile.replace(/\D/g, '');

        // 2. Helper to get field value or return 'NA'
        const getValue = (id) => document.getElementById(id).value.trim() || 'NA';

        // 3. Generate the shareable link first to include it in the message
        const params = new URLSearchParams();
        document.querySelectorAll('.duty-slip-screen input, .duty-slip-screen textarea').forEach(el => {
            if (el.value && el.id && !el.readOnly && !el.disabled) {
                params.append(el.id, el.value);
            }
        });
        const shareableLink = `${window.location.origin}${window.location.pathname}?${params.toString()}`;


        // 4. Construct the message payload
        const message = `
        Booking ID: *${getValue('booking-id')}*
        Passenger: ${getValue('guest-name')} (+91 ${getValue('guest-mobile')})
        City: Chennai
        Vehicle: ${getValue('vehicle-type')} (${getValue('vehicle-no')})
        Date: ${getValue('date')}
        Reporting time: ${getValue('rep-time')}
        Reporting address: ${getValue('rep-address')}
        Flight/Train Number: NA
        Drop address: ${getValue('routing')}
        Garage start at: NA
        Remarks: ${getValue('spl-ins')}

        Close link: ${shareableLink}

        Regards SHRISH
        Contact 8883451668
        - Sent via shrishgroup
    `.trim();

        // 5. Encode the message for the URL
        const encodedMessage = encodeURIComponent(message);

        // 6. Create and open the WhatsApp URL
        const whatsappUrl = `https://wa.me/+91${whatsappNumber}?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
    };

    // --- Sync data to print layout before printing ---
    function syncDataToPrintLayout() {
        // Helper to get value from form
        const getValue = (id) => document.getElementById(id)?.value || "";

        // --- Sync simple text fields ---
        const idsToSync = [
            'ds-no', 'date', 'org', 'guest-name', 'guest-mobile', 'booked-by',
            'rep-time', 'booking-id', 'cc-no', 'emp-no', 'dept-code',
            'vehicle-type', 'vehicle-no', 'driver-name', 'driver-mobile', 'routing'
        ];
        idsToSync.forEach(id => {
            const printEl = document.getElementById(`print-${id}`);
            if (printEl) printEl.textContent = getValue(id);
        });

        // --- Sync textareas ---
        const textAreasToSync = ['rep-address', 'spl-ins', 'assignment', 'next-req'];
        textAreasToSync.forEach(id => {
            const printEl = document.getElementById(`print-${id}`);
            if (printEl) printEl.value = getValue(id);
        });

        // --- Sync DRIVER'S "Shed to Shed" Data (The Main Fix) ---
        document.getElementById('print-date-out').textContent = getValue('date-out');
        document.getElementById('print-date-in').textContent = getValue('date-in');
        document.getElementById('print-total-days').textContent = getValue('total-days');

        document.getElementById('print-time-out-display').textContent = getValue('driver-time-out');
        document.getElementById('print-time-in-display').textContent = getValue('driver-time-in');
        document.getElementById('print-total-hrs').textContent = getValue('driver-total-hrs');

        document.getElementById('print-km-out-total').textContent = getValue('driver-km-out');
        document.getElementById('print-km-in-total').textContent = getValue('driver-km-in');
        document.getElementById('print-total-kms').textContent = getValue('driver-total-kms');

        // --- Sync CUSTOMER'S Usage Data ---
        document.getElementById('print-time-out').textContent = getValue('time-out');
        document.getElementById('print-time-in').textContent = getValue('time-in');
        document.getElementById('print-km-out').textContent = getValue('km-out');
        document.getElementById('print-km-in').textContent = getValue('km-in');

        // --- Sync Signatures ---
        document.getElementById('print-auth-signature-image').src = document.getElementById('auth-signature-image').src;
        document.getElementById('print-guest-signature-image').src = document.getElementById('guest-signature-image').src;
    }

    // --- Event Listeners ---
    window.addEventListener('beforeprint', syncDataToPrintLayout);
    document.getElementById('date').valueAsDate = new Date();
    // --- Updated Submit Listener ---
    document.getElementById("dutySlipForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        const getValue = (id) => document.getElementById(id)?.value || "";
        const getSignatureSrc = (id) => document.getElementById(id)?.src || "";

        const formData = {
            Timestamp: new Date().toISOString(),
            DS_No: getValue("ds-no"),
            Booking_ID: getValue("booking-id"),
            Date: getValue("date"),
            Organisation: getValue("org"),
            Guest_Name: getValue("guest-name"),
            Guest_Mobile: getValue("guest-mobile"),
            Booked_By: getValue("booked-by"),
            Reporting_Time: getValue("rep-time"),
            Reporting_Address: getValue("rep-address"),
            Spl_Instruction: getValue("spl-ins"),
            CC_No: getValue("cc-no"),
            Emp_No: getValue("emp-no"),
            Dept_Code: getValue("dept-code"),
            Vehicle_Type: getValue("vehicle-type"),
            Vehicle_No: getValue("vehicle-no"),
            Driver_Name: getValue("driver-name"),
            Driver_Mobile: getValue("driver-mobile"),
            Assignment: getValue("assignment"),
            Next_Requirement: getValue("next-req"),
            Routing: getValue("routing"),
            Date_Out: getValue("date-out"),
            Date_In: getValue("date-in"),
            Total_Days: getValue("total-days"),
            Time_Out: getValue("time-out"),
            Time_In: getValue("time-in"),
            Km_Out: getValue("km-out"),
            Km_In: getValue("km-in"),
            Driver_Time_Out: getValue("driver-time-out"),
            Driver_Time_In: getValue("driver-time-in"),
            Driver_Km_Out: getValue("driver-km-out"),
            Driver_Km_In: getValue("driver-km-in"),
            Driver_Total_Hrs: getValue("driver-total-hrs"),
            Driver_Total_Kms: getValue("driver-total-kms"),
            Auth_Signature_Link: getSignatureSrc("auth-signature-image"),
            Guest_Signature_Link: getSignatureSrc("guest-signature-image"),
        };

        const submitBtn = document.getElementById("submit-button");
        const loadingOverlay = document.getElementById('loading-overlay');

        try {
            const scriptURL = "https://script.google.com/macros/s/AKfycbwI1UY_EEu6t1ggDuWy2MC_WjcCJk_qpag2WYA0Oiyfff8ZJk2WVuP0BDrM3wzHG-Gx/exec";

            await fetch(scriptURL, {
                method: "POST",
                mode: 'no-cors',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            alert("✅ Duty Slip saved successfully. You can close this window now.");

        } catch (err) {
            alert("❌ Error: Could not save data. Please check your connection and try again.");
            console.error("Duty Slip Save Error:", err);
        } finally {
            submitBtn.disabled = false;
            try {
                const textElement = submitBtn.querySelector('.text');
                if (textElement) {
                    textElement.innerText = "Submit Duty Slip";
                }
            } catch (e) {
                console.error("Failed to reset button text:", e);
            }
            loadingOverlay.classList.remove('active');
        }
    });

    populateFormFromURL();

    // --- Floating Action Button (FAB) Logic for Mobile ---
    const fabContainer = document.querySelector('.action-buttons-container');
    const fabMainToggle = document.getElementById('fab-main-toggle');

    if (fabMainToggle) {
        fabMainToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            fabContainer.classList.toggle('active');
        });
    }

    document.addEventListener('click', (e) => {
        if (!fabContainer.contains(e.target)) {
            fabContainer.classList.remove('active');
        }
    });
});
