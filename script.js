document.addEventListener('DOMContentLoaded', function() {
    // Debounce function to limit the rate at which a function can fire
    function debounce(func, wait) {
        let timeout;
        return function() {
            const context = this;
            const args = arguments;
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(context, args), wait);
        };
    }
    // Initialize Swiper carousel for brand reels section if on projects page
    if (document.querySelector('.reelsSwiper1')) {
        const reelsSwiper1 = new Swiper('.reelsSwiper1', {
            slidesPerView: 1,
            spaceBetween: 20,
            loop: true,
            pagination: {
                el: '.reelsSwiper1 .swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.reelsSwiper1 .swiper-button-next',
                prevEl: '.reelsSwiper1 .swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 2,
                    spaceBetween: 20,
                },
                992: {
                    slidesPerView: 3,
                    spaceBetween: 30,
                },
                1200: {
                    slidesPerView: 4,
                    spaceBetween: 30,
                },
            },
            autoplay: {
                delay: 3500,
                disableOnInteraction: false,
            },
            effect: 'coverflow',
            coverflowEffect: {
                rotate: 5,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: false,
            },
        });
    }
    
    // Lazy load images for better performance
    if ('IntersectionObserver' in window) {
        const imgObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.getAttribute('data-src') || img.getAttribute('src');
                    if (src) {
                        img.src = src;
                        img.removeAttribute('data-src');
                        // Add fade-in effect
                        img.style.opacity = 0;
                        img.onload = function() {
                            img.style.transition = 'opacity 0.3s ease-in';
                            img.style.opacity = 1;
                        };
                    }
                    observer.unobserve(img);
                }
            });
        }, { rootMargin: '100px 0px', threshold: 0.1 });

        document.querySelectorAll('img[loading="lazy"]').forEach(img => {
            imgObserver.observe(img);
        });
    }
    
    // Add passive flag to scroll events for better performance
    const scrollHandler = debounce(function() {
        // Apply will-change property to elements that will be animated during scroll
        const sections = document.querySelectorAll('section');
        const currentSection = Array.from(sections).find(section => {
            const rect = section.getBoundingClientRect();
            return rect.top <= 100 && rect.bottom >= 100;
        });
        
        if (currentSection) {
            currentSection.style.willChange = 'transform';
            // Reset will-change for other sections to improve memory usage
            sections.forEach(section => {
                if (section !== currentSection) {
                    section.style.willChange = 'auto';
                }
            });
        }
    }, 100);
    

    window.addEventListener('scroll', scrollHandler, { passive: true });

    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
});