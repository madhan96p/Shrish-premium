/* ===================================================================
   INDEX PAGE JAVASCRIPT (FINAL V3) | SHRISH TRAVELS
   Contains scripts ONLY for the home page's unique interactive elements.
   =================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM Element Selection ---
    const quickBookingForm = document.getElementById('quick-booking-form');
    const bookingPopup = document.getElementById('booking-popup');
    const popupOkBtn = document.getElementById('popup-ok');
    const popupBookInstantBtn = document.getElementById('popup-book-instant');
    const serviceCards = document.querySelectorAll('.service-card');
    const marqueeContent = document.querySelector('.marquee-content');


    // --- 2. Quick Booking Form & Pop-up Logic ---

    /**
     * Shows the confirmation popup and builds the URL for the "Book Instantly" button.
     * @param {string} name - The user's name.
     * @param {string} mobile - The user's mobile number.
     * @param {string} pickup - The user's pickup location or trip details.
     */
    function showPopup(name, mobile, pickup) {
        if (bookingPopup) {
            // This is the key part: Build the URL with the data from the form
            popupBookInstantBtn.href = `booking.html?name=${encodeURIComponent(name)}&mobile=${encodeURIComponent(mobile)}&pickup=${encodeURIComponent(pickup)}`;

            // Make the popup visible with a smooth transition
            bookingPopup.classList.remove('hidden');
            setTimeout(() => {
                bookingPopup.style.opacity = '1';
                bookingPopup.querySelector('.popup-content').style.transform = 'scale(1)';
            }, 10); // A small delay ensures the transition triggers
        }
    }

    /**
     * Hides the confirmation popup with a smooth transition.
     */
    function hidePopup() {
        if (bookingPopup) {
            bookingPopup.style.opacity = '0';
            bookingPopup.querySelector('.popup-content').style.transform = 'scale(0.9)';
            setTimeout(() => {
                bookingPopup.classList.add('hidden');
            }, 300); // Wait for the CSS transition to finish before hiding
        }
    }

    // Attach submit event listener to the quick booking form
    if (quickBookingForm) {
        quickBookingForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop the form from reloading the page

            // **FIXED:** Using the correct IDs from the form
            const name = document.getElementById('quick-name').value;
            const mobile = document.getElementById('quick-mobile').value;
            const pickup = document.getElementById('quick-pickup').value;

            showPopup(name, mobile, pickup);
        });
    }

    // Attach click listeners to the popup buttons and overlay
    if (popupOkBtn) {
        popupOkBtn.addEventListener('click', hidePopup);
    }
    if (bookingPopup) {
        bookingPopup.addEventListener('click', (e) => {
            // Close only if the dark overlay (the popup itself) is clicked
            if (e.target === bookingPopup) {
                hidePopup();
            }
        });
    }


    // --- 3. 3D Tilt Effect for Service Cards ---
    serviceCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10; // Adjust divisor for sensitivity
            const rotateY = (centerX - x) / 10;

            card.style.transition = 'transform 0.1s linear';
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });


    // --- 4. Pause Scrolling Marquee on Hover ---
    if (marqueeContent) {
        const marqueeContainer = document.querySelector('.scrolling-routes-section');
        marqueeContainer.addEventListener('mouseenter', () => {
            marqueeContent.style.animationPlayState = 'paused';
        });
        marqueeContainer.addEventListener('mouseleave', () => {
            marqueeContent.style.animationPlayState = 'running';
        });
    }

    // NOTE: The FAQ Accordion logic is now correctly handled by common.js
    // and has been removed from this file to avoid duplication.
});