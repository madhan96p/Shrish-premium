/* ===================================================================
   SERVICES PAGE JAVASCRIPT | SHRISH TRAVELS
   Contains scripts for the interactive FAQ section on the services page.
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- FAQ Accordion Logic ---
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', () => {
                const content = item.querySelector('.faq-content');
                const isActive = item.classList.contains('active');

                // --- Optional: Close all other items ---
                // This makes it a true accordion where only one item is open at a time.
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        otherItem.querySelector('.faq-content').style.maxHeight = null;
                    }
                });
                // --- End Optional ---

                // Toggle the clicked item
                if (isActive) {
                    item.classList.remove('active');
                    content.style.maxHeight = null;
                } else {
                    item.classList.add('active');
                    // Set max-height to the content's actual scrollable height
                    content.style.maxHeight = content.scrollHeight + 'px';
                }
            });
        }
    });
});