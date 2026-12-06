/* ═══════════════════════════════════════════════════════════════════
   MarCar — Acción de Marca (Versión 2.0 — ADN Digital 2026)
   Control de video accesible, menú móvil, animaciones y WhatsApp
   ═══════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    initAccessibleMobileMenu();
    initHeroVideoController();
    initScrollReveal();
    initWhatsAppForm();
});

/* ─── 1. Estado de barra de navegación al hacer scroll ─── */
function initNavbarScroll() {
    const header = document.getElementById('navbar');
    if (!header) return;

    const updateHeader = () => {
        if (window.scrollY > 36) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
}

/* ─── 2. Menú móvil accesible con soporte de teclado (Escape) ─── */
function initAccessibleMobileMenu() {
    const toggleBtn = document.getElementById('navToggle');
    const navCapsule = document.querySelector('.nav-capsule');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!toggleBtn || !navCapsule) return;

    const closeMenu = () => {
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.setAttribute('aria-label', 'Abrir menú de navegación');
        navCapsule.classList.remove('open');
        document.body.style.overflow = '';
    };

    const openMenu = () => {
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.setAttribute('aria-label', 'Cerrar menú de navegación');
        navCapsule.classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    toggleBtn.addEventListener('click', () => {
        const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (navCapsule.classList.contains('open')) {
                closeMenu();
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navCapsule.classList.contains('open')) {
            closeMenu();
            toggleBtn.focus();
        }
    });
}

/* ─── 3. Controlador del Video Hero (Pausa fuera de pantalla / pestaña oculta / reduced-motion) ─── */
function initHeroVideoController() {
    const video = document.getElementById('heroVideo');
    if (!video) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isInViewport = true;

    const evaluatePlayback = () => {
        // Si el usuario prefiere movimiento reducido, pausar y mostrar el poster
        if (prefersReducedMotion.matches) {
            video.pause();
            video.removeAttribute('autoplay');
            return;
        }

        if (document.hidden || !isInViewport) {
            video.pause();
        } else {
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // El navegador bloqueó autoplay o está ahorrando batería; el poster queda visible
                });
            }
        }
    };

    // Observar si el video está en pantalla
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    isInViewport = entry.isIntersecting;
                    evaluatePlayback();
                });
            },
            { threshold: 0.1 }
        );
        observer.observe(video);
    }

    // Pausar cuando la pestaña queda oculta
    document.addEventListener('visibilitychange', evaluatePlayback);

    // Escuchar cambios en prefers-reduced-motion
    if (typeof prefersReducedMotion.addEventListener === 'function') {
        prefersReducedMotion.addEventListener('change', evaluatePlayback);
    }

    evaluatePlayback();
}

/* ─── 4. Animaciones suaves al entrar en pantalla ─── */
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('revealed'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
}

/* ─── 5. Envío del formulario de Auditoría Express a WhatsApp ─── */
function initWhatsAppForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const serviceLabels = {
        despegue: 'Escalón 1: Despegue Lean (Costo fijo $0)',
        identidad: 'Identidad de Marca (Manual MVP)',
        full: 'Escalón 2: Web Full / eCommerce MercadoPago',
        ia: 'Piloto Automático IA & Chatbots n8n',
        multimedia: 'Fotografía, Video o Audio Institucional',
        asesoria: 'Diagnóstico inicial (No estoy seguro)'
    };

    const modalityLabels = {
        llave_en_mano: 'Proyecto Llave en Mano',
        mentoria: 'Mentoría por Horas (Lo armamos juntos)',
        socio_mensual: 'Socio Tecnológico Mensual (Delegado)'
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const name = (formData.get('name') || '').toString().trim();
        const business = (formData.get('business') || '').toString().trim();
        const serviceKey = (formData.get('service') || '').toString();
        const modalityKey = (formData.get('modality') || '').toString();
        const message = (formData.get('message') || '').toString().trim();

        let text = `🍐⚡ *Solicitud de Auditoría Digital · MarCar*\n\n`;
        text += `👤 *Nombre:* ${name}\n`;
        text += `🏢 *Negocio / Ciudad:* ${business}\n`;
        text += `🎯 *Interés:* ${serviceLabels[serviceKey] || serviceKey}\n`;
        text += `🤝 *Modalidad:* ${modalityLabels[modalityKey] || modalityKey}\n`;
        if (message) {
            text += `💬 *Objetivo / Dolor actual:* ${message}\n`;
        }

        const whatsappUrl = `https://wa.me/542954591782?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
}
