/* ===================================================================
   BOOKING PAGE JAVASCRIPT | SHRISH TRAVELS
   Handles form pre-filling, validation, and secure submission.
   =================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const bookingForm = document.getElementById('full-booking-form');
    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    const submissionPopup = document.getElementById('submission-popup');
    const dateInput = document.getElementById('date');

    // --- 2. Configuration ---
    // IMPORTANT: Replace this with your actual Google Script Web App URL
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwY6JLOSO9zZUcBkQ_38EIKMLWMwCZtpotLo61D_rsaRzBltxF5AhK-Mz8y9kST3mQC/exec';


    // --- 3. Core Functions ---

    /**
     * Reads URL parameters and pre-fills the form fields if data is present.
     * This is for users coming from the "Quick Booking" form on the home page.
     */
    const prefillFormFromURL = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const name = urlParams.get('name');
        const mobile = urlParams.get('mobile');
        const pickup = urlParams.get('pickup');

        if (name) document.getElementById('name').value = name;
        if (mobile) document.getElementById('phone').value = mobile;
        if (pickup) document.getElementById('pickup').value = pickup;
    };

    /**
     * Sets the minimum selectable date for the journey to today.
     */
    const setMinDate = () => {
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.setAttribute('min', today);
            dateInput.value = today; // Optional: Default to today's date
        }
    };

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

        // Create a data object from the form
        const formData = new FormData(bookingForm);
        const data = Object.fromEntries(formData.entries());

        try {
            // NOTE: Using 'no-cors' mode means we send the data but cannot read the response.
            // This is a common workaround for simple Google Script submissions.
            // We assume success if the request doesn't throw an error.
            const response = await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors', 
                cache: 'no-cache',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            showPopup('success', 'Request Sent!', 'Our team will contact you shortly to confirm your booking. Thank you!');
            bookingForm.reset();
            setMinDate(); // Reset date to today after clearing the form

        } catch (error) {
            console.error('Form Submission Error:', error);
            showPopup('error', 'Submission Failed', 'Something went wrong. Please try again or call us directly.');

        } finally {
            // Restore the button regardless of outcome
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHTML;
        }
    };


    // --- 4. Event Listeners & Initializations ---
    prefillFormFromURL();
    setMinDate();
    bookingForm.addEventListener('submit', handleFormSubmit);
    submissionPopup.addEventListener('click', (e) => {
        if (e.target === submissionPopup) hidePopup();
    });
});