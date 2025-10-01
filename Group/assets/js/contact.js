/* ===================================================================
   CONTACT.JS | SHRISH GROUP
   - Handles the main contact form submission and user feedback popup.
   =================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const contactForm = document.getElementById('contact-form-group');
    const submissionPopup = document.getElementById('submission-popup');

    // Exit if the form doesn't exist on the page
    if (!contactForm) {
        return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');

    // --- 2. Configuration ---
    // IMPORTANT: This URL points to a specific Google Sheet. 
    // You may need to create a NEW Google Script for this form.
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzk09WF78UuXkuASyzrDzHcv25yO8cRNg_IsGVYYMnknUndv0NmX2qP5UCLrHtqGL8O/exec';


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
                <button id="popup-ok-btn" class="btn primary">OK</button>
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
        submitBtn.innerHTML = `<i class="ri-loader-4-line rotating"></i> Sending...`;

        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // Send the data to the Google Script
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', // Important for Google Script submissions
                cache: 'no-cache',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            // If the fetch doesn't throw an error, we assume success
            showPopup('success', 'Message Sent!', 'Thank you for reaching out. We will get back to you as soon as possible.');
            contactForm.reset();

        } catch (error) {
            console.error('Contact Form Submission Error:', error);
            showPopup('error', 'Submission Failed', 'Something went wrong. Please try again or contact us directly.');

        } finally {
            // Restore the button regardless of the outcome
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
        }
    };


    // --- 4. Event Listeners & Initializations ---
    contactForm.addEventListener('submit', handleFormSubmit);
    submissionPopup.addEventListener('click', (e) => {
        // Close the popup if the dark overlay is clicked
        if (e.target === submissionPopup) {
            hidePopup();
        }
    });
});