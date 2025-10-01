'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. SLIDESHOW LOGIC ---
    const slideshowContainer = document.querySelector('.slideshow-container');
    if (slideshowContainer && typeof routeImages !== 'undefined' && routeImages.length > 0) {
        // If there's only one image, just set it and stop. No slideshow needed.
        if (routeImages.length === 1) {
            const slide = document.createElement('div');
            slide.className = 'slide active';
            slide.style.backgroundImage = `url('../assets/images/routes/${routeImages[0]}')`;
            slideshowContainer.appendChild(slide);
        } else {
            let currentImageIndex = 0;
            // Preload images for smoother transitions
            routeImages.forEach(src => { new Image().src = `../assets/images/routes/${src}`; });

            // Create two slide elements to swap between for the fade effect
            const slide1 = document.createElement('div');
            const slide2 = document.createElement('div');
            slide1.className = 'slide';
            slide2.className = 'slide';
            slideshowContainer.appendChild(slide1);
            slideshowContainer.appendChild(slide2);

            let currentSlide = slide1;
            let nextSlide = slide2;

            function changeImage() {
                currentImageIndex = (currentImageIndex + 1) % routeImages.length;
                nextSlide.style.backgroundImage = `url('../assets/images/routes/${routeImages[currentImageIndex]}')`;
                nextSlide.classList.add('active');
                currentSlide.classList.remove('active');
                // Swap the roles of current and next for the next cycle
                [currentSlide, nextSlide] = [nextSlide, currentSlide];
            }

            // Set the very first image
            currentSlide.style.backgroundImage = `url('../assets/images/routes/${routeImages[0]}')`;
            currentSlide.classList.add('active');
            
            // Start the slideshow, changing every 2 seconds
            setInterval(changeImage, 2000);
        }
    }

    // --- 2. SIDEBAR FORM HANDLING ---
    const routeBookingForm = document.getElementById('route-booking-form');
    if (routeBookingForm) {
        routeBookingForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent the form from reloading the page
            
            // The showPopup function is available globally from common.js
            if (typeof showPopup === 'function') {
                showPopup();
                routeBookingForm.reset(); // Clear the form fields after submission
            } else {
                // Fallback alert if the popup function isn't found
                alert('Callback requested! Our team will call you shortly.');
            }
        });
    }
});