/* ===================================================================
   PROJECTS.JS | SHRISH GROUP
   - Handles the filtering logic for the project showcase page.
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    const filterBar = document.querySelector('.filter-bar');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterBar) {
        return; // Exit if the filter bar doesn't exist on the page
    }

    filterBar.addEventListener('click', (e) => {
        // Only run if a button was clicked
        if (!e.target.matches('.filter-btn')) {
            return;
        }

        const clickedButton = e.target;

        // Remove 'active' class from all buttons
        filterButtons.forEach(button => button.classList.remove('active'));
        // Add 'active' class to the clicked button
        clickedButton.classList.add('active');

        const filterValue = clickedButton.dataset.filter;

        // Show or hide project cards based on the filter
        projectCards.forEach(card => {
            const cardCategory = card.dataset.category;

            if (filterValue === 'all' || filterValue === cardCategory) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    });
});