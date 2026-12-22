// Carrusel: siempre una tarjeta completa visible, con botones, puntos y autoplay.
    const carousel = document.querySelector('.carousel');
    if (carousel) {
        const track = carousel.querySelector('.carousel-inner');
        const slides = Array.from(carousel.querySelectorAll('.carousel-item'));
        const viewport = carousel.querySelector('.carousel-viewport');
        const previousButton = carousel.querySelector('.carousel-prev');
        const nextButton = carousel.querySelector('.carousel-next');
        const dotsContainer = document.querySelector('.carousel-dots');
        const currentCount = document.querySelector('.current-slide');
        let currentIndex = 0;
        let autoPlayId = null;
        let touchStartX = null;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (track && viewport && slides.length) {
            const dots = slides.map((slide, index) => {
                slide.setAttribute('aria-roledescription', 'diapositiva');
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'carousel-dot';
                dot.setAttribute('aria-label', `Mostrar producto ${index + 1}`);
                dot.addEventListener('click', () => showSlide(index));
                dotsContainer?.appendChild(dot);
                return dot;
            });



            function showSlide(index) {
                currentIndex = (index + slides.length) % slides.length;
                track.style.transform = `translateX(-${currentIndex * 100}%)`;
                slides.forEach((slide, slideIndex) => {
                    const isActive = slideIndex === currentIndex;
                    slide.classList.toggle('active', isActive);
                    slide.setAttribute('aria-hidden', String(!isActive));
                    if ('inert' in slide) slide.inert = !isActive;
                });
                dots.forEach((dot, dotIndex) => {
                    if (dotIndex === currentIndex) dot.setAttribute('aria-current', 'true');
                    else dot.removeAttribute('aria-current');
                });
                if (currentCount) currentCount.textContent = String(currentIndex + 1).padStart(2, '0');
            }

            function stopAutoPlay() {
                if (autoPlayId !== null) window.clearInterval(autoPlayId);
                autoPlayId = null;
            }

            function startAutoPlay() {
                stopAutoPlay();
                if (!reducedMotion && slides.length > 1 && !document.hidden) {
                    autoPlayId = window.setInterval(() => showSlide(currentIndex + 1), 5000);
                }
            }

            previousButton?.addEventListener('click', () => {
                showSlide(currentIndex - 1);
                startAutoPlay();
            });
            nextButton?.addEventListener('click', () => {
                showSlide(currentIndex + 1);
                startAutoPlay();
            });

            carousel.addEventListener('mouseenter', stopAutoPlay);
            carousel.addEventListener('mouseleave', startAutoPlay);
            carousel.addEventListener('focusin', stopAutoPlay);
            carousel.addEventListener('focusout', (event) => {
                if (!carousel.contains(event.relatedTarget)) startAutoPlay();
            });
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) stopAutoPlay();
                else startAutoPlay();
            });
            viewport.addEventListener('touchstart', (event) => {
                touchStartX = event.changedTouches[0]?.clientX ?? null;
                stopAutoPlay();
            }, { passive: true });
            viewport.addEventListener('touchend', (event) => {
                if (touchStartX === null) return;
                const deltaX = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
                if (Math.abs(deltaX) > 45) showSlide(currentIndex + (deltaX < 0 ? 1 : -1));
                touchStartX = null;
                startAutoPlay();
            }, { passive: true });

            showSlide(0);
            startAutoPlay();
        }
    }