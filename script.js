/* ═══════════════════════════════════════════════════════════════════
   MarCar — Acción de Marca (Versión 2.1 — Arquitectura Web & Catálogo)
   Navegación, video accesible, reveal, WAI-ARIA Tabs, scrollspy,
   preselección segura por URL (?pack=...&modality=...) y WhatsApp
   ═══════════════════════════════════════════════════════════════════ */

const SERVICE_WHITELIST = Object.freeze({
    escalon0: 'Escalón 0 · Despegue Lean ($240.000 ARS)',
    pack1: 'Pack 1 · Inicial Express ($480.000 ARS)',
    pack2: 'Pack 2 · Profesional + SEO ($660.000 ARS)',
    pack3: 'Pack 3 · Institucional Autogestionable ($1.040.000 ARS)',
    pack4: 'Pack 4 · Tienda Online WooCommerce ($1.280.000 ARS)',
    ecommerce_agil: 'Venta Online Ágil (Catálogo WhatsApp / Tiendanube)',
    identidad: 'Motor Adicional · Identidad Visual MVP',
    agenda: 'Motor Adicional · Agenda y Reservas Online',
    ia: 'Motor Adicional · Piloto Automático IA y Chatbots (n8n)',
    multimedia: 'Motor Adicional · Fotografía, Video o Audio (Midnight Studio)',
    modular: 'Presupuesto Modular a Medida / Dominios y Hosting',
    asesoria: 'Diagnóstico inicial (Quiero definir qué me conviene)'
});

const SERVICE_LEGACY_ALIASES = Object.freeze({
    despegue: 'escalon0',
    full: 'pack3'
});

const MODALITY_WHITELIST = Object.freeze({
    llave_en_mano: 'Proyecto Cerrado Llave en Mano ($0/mes obligatorio)',
    abono_basico: 'Abono Mensual Básico ($38.000 ARS/mes)',
    abono_pro: 'Abono Mensual Profesional ($72.000 ARS/mes)',
    capacitacion_hora: 'Capacitación Única o Soporte por Hora'
});

const MODALITY_LEGACY_ALIASES = Object.freeze({
    mentoria: 'capacitacion_hora',
    socio_mensual: 'abono_pro'
});

const WHATSAPP_NUMBER = '542954591782';

document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    initAccessibleMobileMenu();
    initHeroVideoController();
    initScrollReveal();
    initSegmentedTabs();
    initCatalogSubnavSpy();
    initUrlParamsPreselect();
    initWhatsAppForm();
});

function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
}

function resolveValidService(rawSlug) {
    if (!rawSlug) return null;
    const normalized = rawSlug.toString().trim().toLowerCase();
    if (hasOwn(SERVICE_WHITELIST, normalized)) {
        return normalized;
    }
    if (hasOwn(SERVICE_LEGACY_ALIASES, normalized)) {
        return SERVICE_LEGACY_ALIASES[normalized];
    }
    return null;
}

function resolveValidModality(rawSlug) {
    if (!rawSlug) return null;
    const normalized = rawSlug.toString().trim().toLowerCase();
    if (hasOwn(MODALITY_WHITELIST, normalized)) {
        return normalized;
    }
    if (hasOwn(MODALITY_LEGACY_ALIASES, normalized)) {
        return MODALITY_LEGACY_ALIASES[normalized];
    }
    return null;
}

/* ─── 1. Estado de barra de navegación al hacer scroll ─── */
function initNavbarScroll() {
    const header = document.getElementById('navbar');
    if (!header) return;

    // En subpáginas sin Hero 100vh (servicios.html, quien-soy.html) el header permanece sólido
    const isFixedScrolled = header.classList.contains('scrolled') || !document.getElementById('hero');
    if (isFixedScrolled) {
        header.classList.add('scrolled');
        return;
    }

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
                    // Si el navegador bloquea autoplay o ahorra batería, el poster queda visible
                });
            }
        }
    };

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

    document.addEventListener('visibilitychange', evaluatePlayback);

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
        { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
}

/* ─── 5. Control Segmentado / Tabs Accesibles WAI-ARIA (servicios.html#modulos) ─── */
function initSegmentedTabs() {
    const tablists = document.querySelectorAll('.segmented-tablist[role="tablist"]');
    if (!tablists.length) return;

    tablists.forEach((tablist) => {
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
        if (!tabs.length) return;

        const activateTab = (targetTab, shouldFocus) => {
            tabs.forEach((tab) => {
                const isSelected = tab === targetTab;
                tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                tab.setAttribute('tabindex', isSelected ? '0' : '-1');

                const panelId = tab.getAttribute('aria-controls');
                if (panelId) {
                    const panel = document.getElementById(panelId);
                    if (panel) {
                        panel.hidden = !isSelected;
                    }
                }
            });

            if (shouldFocus) {
                targetTab.focus();
            }
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                activateTab(tab, false);
            });

            tab.addEventListener('keydown', (e) => {
                let nextIndex = null;

                switch (e.key) {
                    case 'ArrowRight':
                    case 'ArrowDown':
                        nextIndex = (index + 1) % tabs.length;
                        break;
                    case 'ArrowLeft':
                    case 'ArrowUp':
                        nextIndex = (index - 1 + tabs.length) % tabs.length;
                        break;
                    case 'Home':
                        nextIndex = 0;
                        break;
                    case 'End':
                        nextIndex = tabs.length - 1;
                        break;
                    default:
                        return;
                }

                e.preventDefault();
                activateTab(tabs[nextIndex], true);
            });
        });
    });
}

/* ─── 6. Scrollspy para Subnavegación Sticky (servicios.html) ─── */
function initCatalogSubnavSpy() {
    const subnav = document.querySelector('.subnav-sticky');
    const subnavList = document.querySelector('.subnav-list');
    if (!subnav || !subnavList) return;

    const links = Array.from(subnavList.querySelectorAll('.subnav-link[href^="#"]'));
    if (!links.length) return;

    const targets = links
        .map((link) => {
            const id = link.getAttribute('href').slice(1);
            const element = document.getElementById(id);
            return element ? { id, link, element } : null;
        })
        .filter(Boolean);

    if (!targets.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentActiveId = null;
    let rafId = null;

    const scrollSubnavItemIntoHorizontalView = (activeLink) => {
        if (subnavList.scrollWidth <= subnavList.clientWidth) return;

        const listRect = subnavList.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const padding = 16;

        if (linkRect.left < listRect.left + padding) {
            const targetLeft = subnavList.scrollLeft + (linkRect.left - listRect.left) - padding;
            subnavList.scrollTo({
                left: Math.max(0, targetLeft),
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
        } else if (linkRect.right > listRect.right - padding) {
            const targetLeft = subnavList.scrollLeft + (linkRect.right - listRect.right) + padding;
            subnavList.scrollTo({
                left: targetLeft,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
        }
    };

    const setActiveLink = (activeId) => {
        if (!activeId || activeId === currentActiveId) return;
        currentActiveId = activeId;

        targets.forEach(({ id, link }) => {
            const isActive = id === activeId;
            link.classList.toggle('is-active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', 'true');
                scrollSubnavItemIntoHorizontalView(link);
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    const evaluateActiveSection = () => {
        rafId = null;

        const header = document.getElementById('navbar');
        const headerHeight = header ? header.offsetHeight : 72;
        const subnavHeight = subnav.offsetHeight || 52;
        const threshold = headerHeight + subnavHeight + 48;

        let active = targets[0].id;

        for (let i = 0; i < targets.length; i += 1) {
            const rect = targets[i].element.getBoundingClientRect();
            if (rect.top <= threshold) {
                active = targets[i].id;
            }
        }

        // Al llegar al final absoluto de la página, activar la última sección
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
            active = targets[targets.length - 1].id;
        }

        setActiveLink(active);
    };

    const scheduleEvaluation = () => {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(evaluateActiveSection);
    };

    evaluateActiveSection();
    window.addEventListener('scroll', scheduleEvaluation, { passive: true });
    window.addEventListener('resize', scheduleEvaluation, { passive: true });

    targets.forEach(({ id, link }) => {
        link.addEventListener('click', () => {
            setActiveLink(id);
        });
    });
}

/* ─── 7. Preselección segura vía parámetros URL (?pack=...&modality=...) ─── */
function initUrlParamsPreselect() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const serviceSelect = document.getElementById('service');
    const modalitySelect = document.getElementById('modality');
    const notice = document.getElementById('formPreselectNotice');
    const contactSection = document.getElementById('contacto');

    const showPreselectNotice = () => {
        if (!notice) return;
        notice.textContent = 'Seleccionamos tu opción del catálogo en el formulario. Podés ajustarla antes de enviar.';
        notice.hidden = false;
    };

    // 7.1 Lectura inicial desde window.location.search
    const params = new URLSearchParams(window.location.search);
    const validPack = resolveValidService(params.get('pack'));
    const validModality = resolveValidModality(params.get('modality'));

    let appliedFromUrl = false;

    if (validPack && serviceSelect) {
        serviceSelect.value = validPack;
        appliedFromUrl = true;
    }

    if (validModality && modalitySelect) {
        modalitySelect.value = validModality;
        appliedFromUrl = true;
    }

    if (appliedFromUrl) {
        showPreselectNotice();
    }

    // 7.2 Delegación de clics en enlaces internos [data-select-pack] dentro de index.html
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-select-pack]');
        if (!trigger) return;

        const slug = resolveValidService(trigger.getAttribute('data-select-pack'));
        if (!slug) return;

        e.preventDefault();

        if (serviceSelect) {
            serviceSelect.value = slug;
        }

        const href = trigger.getAttribute('href') || '';
        const queryIndex = href.indexOf('?');
        if (queryIndex !== -1 && modalitySelect) {
            const hashIndex = href.indexOf('#', queryIndex);
            const rawQuery = hashIndex !== -1 ? href.slice(queryIndex + 1, hashIndex) : href.slice(queryIndex + 1);
            const linkParams = new URLSearchParams(rawQuery);
            const linkModality = resolveValidModality(linkParams.get('modality'));
            if (linkModality) {
                modalitySelect.value = linkModality;
            }
        }

        try {
            window.history.replaceState(null, '', `?pack=${slug}#contacto`);
        } catch (_err) {
            // Ignorar si se navega desde file:// donde replaceState puede estar restringido
        }

        showPreselectNotice();

        if (contactSection) {
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            contactSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        }
    });
}

/* ─── 8. Envío del formulario de Auditoría a WhatsApp ─── */
function initWhatsAppForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const name = (formData.get('name') || '').toString().trim();
        const business = (formData.get('business') || '').toString().trim();
        const serviceKey = resolveValidService(formData.get('service')) || 'asesoria';
        const modalityKey = resolveValidModality(formData.get('modality')) || 'llave_en_mano';
        const message = (formData.get('message') || '').toString().trim();

        const serviceText = SERVICE_WHITELIST[serviceKey];
        const modalityText = MODALITY_WHITELIST[modalityKey];

        const lines = [
            'Solicitud de Auditoría Digital · MarCar',
            '',
            `Nombre: ${name}`,
            `Negocio / Ciudad: ${business}`,
            `Solución de interés: ${serviceText}`,
            `Operación post-entrega: ${modalityText}`
        ];

        if (message) {
            lines.push(`Objetivo / consulta: ${message}`);
        }

        const text = lines.join('\n');
        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });
}
