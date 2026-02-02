document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navUrl = document.querySelector('.main-nav ul');

    if (mobileBtn && navUrl) {
        mobileBtn.addEventListener('click', () => {
            // Toggle display for now, could be a class for better animation
            const isVisible = navUrl.style.display === 'flex';
            navUrl.style.display = isVisible ? 'none' : 'flex';
            
            // Simple mobile style injection if not already in CSS (or rely on CSS class)
            // Ideally we toggle a class like 'active'
            navUrl.classList.toggle('active');
        });
    }

    // Smooth Scrolling for Anchors
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
                // Close mobile menu if open
                if (navUrl.classList.contains('active')) {
                    navUrl.classList.remove('active');
                    navUrl.style.display = 'none'; // fallback
                }
            }
        });
    });

    // Simple entrance animation for game cards
    const cards = document.querySelectorAll('.game-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(50px)';
        card.style.transition = `opacity 0.6s ease-out ${index * 0.2}s, transform 0.6s ease-out ${index * 0.2}s`;
        observer.observe(card);
    });
    // Game Logic Integration
    const playBtn = document.getElementById('play-asteroid-blaster');
    const modal = document.getElementById('game-modal');
    const closeBtn = document.getElementById('close-modal');
    let gameInstance = null;

    if (playBtn && modal && closeBtn) {
        playBtn.addEventListener('click', () => {
            modal.classList.add('active');
            // Prevent scrolling on body when game is open
            document.body.style.overflow = 'hidden';
            
            if (!gameInstance) {
                gameInstance = new window.AsteroidBlaster('game-canvas');
            } else {
                gameInstance.reset();
            }
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
            if (gameInstance) {
                gameInstance.gameOver = true; // Stop logic if necessary
            }
        });

        // Close on escape key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeBtn.click();
            }
        });
    }
});
