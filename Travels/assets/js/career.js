/* ===================================================================
   CAREER PAGE JAVASCRIPT | SHRISH TRAVELS
   Handles the driver application form submission.
   =================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const driverForm = document.getElementById('driver-application-form');
    const submissionPopup = document.getElementById('submission-popup');

    // Exit if the form doesn't exist on the page
    if (!driverForm) {
        return;
    }

    const submitBtn = driverForm.querySelector('button[type="submit"]');

    // --- 2. Configuration ---
    // IMPORTANT: This is the Google Script URL specifically for the DRIVER HIRING form.
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbybd2RurJw0Laqk1hk5MSppyZwZGeNddfAQeMnbY7PXMAVpINtqEF4Q08Pxj1EzsU0Q4w/exec';


    // --- 3. Core Functions ---

    /**
     * Displays a status popup (success or error).
     * @param {'success' | 'error'} status - The type of message to show.
     * @param {string} title - The main title for the popup.
     * @param {string} message - The detailed message.
     */
    const showPopup = (status, title, message) => {
        const popupContent = submissionPopup.querySelector('.popup-content');
        const iconClass = status === 'success' ? 'ri-checkbox-circle-fill success' : 'ri-error-warning-fill error';

        popupContent.innerHTML = `
            <i class="popup-icon ${iconClass}"></i>
            <h3 class="popup-title">${title}</h3>
            <p class="popup-message">${message}</p>
            <div class="popup-buttons">
                <button id="popup-ok-btn" class="cta-btn primary">OK</button>
            </div>
        `;

        submissionPopup.classList.remove('hidden');
        document.getElementById('popup-ok-btn').addEventListener('click', hidePopup);
    };

    /**
     * Hides the status popup.
     */
    const hidePopup = () => {
        submissionPopup.classList.add('hidden');
    };

    /**
     * Handles the form submission process.
     * @param {Event} e - The form submission event.
     */
    const handleFormSubmit = async (e) => {
        e.preventDefault(); // Prevent default browser submission

        const originalBtnHTML = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="ri-loader-4-line rotating"></i> Submitting...`;

        const formData = new FormData(driverForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // Send the data to the Google Script
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                cache: 'no-cache',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            // If the fetch doesn't throw an error, we assume success
            showPopup('success', 'Application Sent!', 'Thank you for your interest. Our team will review your application and contact you shortly.');
            driverForm.reset();

        } catch (error) {
            console.error('Driver Form Submission Error:', error);
            showPopup('error', 'Submission Failed', 'Something went wrong. Please try again or contact us directly.');

        } finally {
            // Restore the button regardless of the outcome
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
        }
    };


    // --- 4. Event Listeners & Initializations ---
    driverForm.addEventListener('submit', handleFormSubmit);
    submissionPopup.addEventListener('click', (e) => {
        // Close the popup if the dark overlay is clicked
        if (e.target === submissionPopup) {
            hidePopup();
        }
    });

    // NOTE: The FAQ Accordion logic is handled by common.js
});