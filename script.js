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
    'escalon-0': 'escalon0',
    'pack-1': 'pack1',
    'pack-2': 'pack2',
    'pack-3': 'pack3',
    'pack-4': 'pack4',
    full: 'pack3'
});

const CERTIFICATE_ASSET_WHITELIST = Object.freeze([
    'assets/certificados/certif_desarrollo_de_Apps_moviles_Google_activate.webp',
    'assets/certificados/certif_introduccion_al_desarrollo_web_Google_activate.webp',
    'assets/certificados/certif_marketing_digital_Google_activate.webp',
    'assets/certificados/certif_fundamentos_del_desarrollo_web_Linkedin.webp',
    'assets/certificados/certif_JavaScript_esencial_Linkedin.webp',
    'assets/certificados/certif_JavaScript_avanzado_buenas_practicas_Linkedin.webp',
    'assets/certificados/certif_JavaScript_avanzado_expresiones_regulares_Linkedin.webp',
    'assets/certificados/certif_visual_studio_code_Linkedin.webp'
]);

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
    initHeroSpotlight();
    initScrollReveal();
    initPainsAccordion();
    initSegmentedTabs();
    initCatalogSubnavSpy();
    initUrlParamsPreselect();
    initWhatsAppForm();
    initCertificateViewer();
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

/* ─── 2. Menú móvil accesible con bloqueo de scroll y soporte de teclado (Escape) ─── */
function initAccessibleMobileMenu() {
    const header = document.getElementById('navbar');
    const toggleBtn = document.getElementById('navToggle');
    const navCapsule = document.querySelector('.nav-capsule');
    const navLinks = document.querySelectorAll('.nav-link');
    const brandPill = header ? header.querySelector('.brand-pill') : null;

    if (!toggleBtn || !navCapsule) return;

    const closeMenu = () => {
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.setAttribute('aria-label', 'Abrir menú de navegación');
        navCapsule.classList.remove('open');
        if (header) header.classList.remove('menu-open');
        document.documentElement.classList.remove('nav-open');
        document.body.classList.remove('nav-open');
    };

    const openMenu = () => {
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.setAttribute('aria-label', 'Cerrar menú de navegación');
        navCapsule.classList.add('open');
        if (header) header.classList.add('menu-open');
        document.documentElement.classList.add('nav-open');
        document.body.classList.add('nav-open');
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

    if (brandPill) {
        brandPill.addEventListener('click', () => {
            if (navCapsule.classList.contains('open')) {
                closeMenu();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navCapsule.classList.contains('open')) {
            closeMenu();
            toggleBtn.focus();
        }
    });

    const desktopMedia = window.matchMedia('(min-width: 769px)');
    const handleViewportChange = (e) => {
        if (e.matches && navCapsule.classList.contains('open')) {
            closeMenu();
        }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
        desktopMedia.addEventListener('change', handleViewportChange);
    }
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

/* ─── 3.5 Efecto Linterna sobre el video Hero (solo Desktop con mouse y sin movimiento reducido) ─── */
function initHeroSpotlight() {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const pointerQuery = window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = null;
    let lastX = 0;
    let lastY = 0;

    const isEnabled = () => pointerQuery.matches && !reducedQuery.matches;

    const writeCoords = () => {
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty('--hero-mx', `${Math.round(lastX - rect.left)}px`);
        hero.style.setProperty('--hero-my', `${Math.round(lastY - rect.top)}px`);
    };

    const commit = () => {
        rafId = null;
        writeCoords();
    };

    const deactivate = () => {
        if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
        hero.classList.remove('is-spot-active');
    };

    const handlePointer = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        if (!isEnabled()) {
            deactivate();
            return;
        }

        lastX = e.clientX;
        lastY = e.clientY;

        if (!hero.classList.contains('is-spot-active')) {
            writeCoords();
            hero.classList.add('is-spot-active');
            return;
        }

        if (rafId === null) {
            rafId = window.requestAnimationFrame(commit);
        }
    };

    const handleMediaChange = () => {
        if (!isEnabled()) {
            deactivate();
        }
    };

    hero.addEventListener('pointerenter', handlePointer, { passive: true });
    hero.addEventListener('pointermove', handlePointer, { passive: true });
    hero.addEventListener('pointerleave', deactivate, { passive: true });
    window.addEventListener('blur', deactivate, { passive: true });

    if (typeof pointerQuery.addEventListener === 'function') {
        pointerQuery.addEventListener('change', handleMediaChange);
    }
    if (typeof reducedQuery.addEventListener === 'function') {
        reducedQuery.addEventListener('change', handleMediaChange);
    }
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

/* ─── 4.5 Acordeón exclusivo en móvil (<= 768px) para los 6 diferenciales (#dolores) ─── */
function initPainsAccordion() {
    const grid = document.querySelector('#dolores .pains-grid');
    if (!grid) return;

    const items = Array.from(grid.querySelectorAll('.pain-card'))
        .map((card) => ({
            card,
            trigger: card.querySelector('.pain-trigger')
        }))
        .filter((item) => item.trigger);

    if (!items.length) return;

    const mobileMedia = window.matchMedia('(max-width: 768px)');

    const setExpanded = (item, expanded) => {
        item.card.classList.toggle('is-open', expanded);
        item.trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    };

    const syncInteractiveMode = () => {
        const isMobile = mobileMedia.matches;
        items.forEach((item) => {
            item.trigger.disabled = !isMobile;
        });
    };

    items.forEach((currentItem) => {
        currentItem.trigger.addEventListener('click', () => {
            if (!mobileMedia.matches) return;

            const isCurrentlyOpen = currentItem.trigger.getAttribute('aria-expanded') === 'true';

            items.forEach((item) => {
                if (item === currentItem) {
                    setExpanded(item, !isCurrentlyOpen);
                } else {
                    setExpanded(item, false);
                }
            });
        });
    });

    syncInteractiveMode();

    if (typeof mobileMedia.addEventListener === 'function') {
        mobileMedia.addEventListener('change', syncInteractiveMode);
    } else if (typeof mobileMedia.addListener === 'function') {
        mobileMedia.addListener(syncInteractiveMode);
    }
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

/* ─── 6. Scrollspy y controles horizontales para Subnavegación Sticky (servicios.html) ─── */
function initCatalogSubnavSpy() {
    const subnav = document.querySelector('.subnav-sticky');
    const subnavList = document.querySelector('.subnav-list');
    if (!subnav || !subnavList) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scroller = subnav.querySelector('.subnav-scroller');
    const prevBtn = scroller ? scroller.querySelector('.subnav-arrow--prev') : null;
    const nextBtn = scroller ? scroller.querySelector('.subnav-arrow--next') : null;
    let controlsRafId = null;

    const updateScrollControls = () => {
        controlsRafId = null;
        if (!scroller) return;

        const maxScrollLeft = subnavList.scrollWidth - subnavList.clientWidth;
        const hasOverflow = maxScrollLeft > 2;
        const canScrollLeft = hasOverflow && subnavList.scrollLeft > 2;
        const canScrollRight = hasOverflow && subnavList.scrollLeft < maxScrollLeft - 2;

        scroller.classList.toggle('can-scroll-left', canScrollLeft);
        scroller.classList.toggle('can-scroll-right', canScrollRight);

        if (prevBtn) prevBtn.hidden = !canScrollLeft;
        if (nextBtn) nextBtn.hidden = !canScrollRight;
    };

    const scheduleControlsUpdate = () => {
        if (controlsRafId !== null) return;
        controlsRafId = window.requestAnimationFrame(updateScrollControls);
    };

    if (scroller) {
        const scrollByStep = (direction) => {
            const step = Math.round(subnavList.clientWidth * 0.7);
            subnavList.scrollBy({
                left: direction * step,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
            });
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', () => scrollByStep(-1));
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => scrollByStep(1));
        }

        subnavList.addEventListener('scroll', scheduleControlsUpdate, { passive: true });
        window.addEventListener('resize', scheduleControlsUpdate, { passive: true });
        window.addEventListener('load', updateScrollControls);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(updateScrollControls);
        }
        updateScrollControls();
    }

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

    let currentActiveId = null;
    let rafId = null;

    const scrollSubnavItemIntoHorizontalView = (activeLink) => {
        if (subnavList.scrollWidth <= subnavList.clientWidth) return;

        const listRect = subnavList.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const padding = 40;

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

/* ─── 9. Visor protegido de constancias académicas (quien-soy.html) ─── */
function initCertificateViewer() {
    const dialog = document.getElementById('certViewerDialog');
    const closeBtn = document.getElementById('certDialogClose');
    const titleEl = document.getElementById('certDialogTitle');
    const metaEl = document.getElementById('certDialogMeta');
    const stageEl = document.getElementById('certStage');
    const statusEl = document.getElementById('certStageStatus');
    const canvasWrap = document.getElementById('certCanvasWrap');
    const canvas = document.getElementById('certCanvas');
    const triggers = document.querySelectorAll('.cert-view-btn[data-cert-src]');

    if (!dialog || !canvas || !triggers.length) return;

    const ctx = canvas.getContext('2d');
    let lastTrigger = null;
    let activeImage = null;
    let loadToken = 0;
    let resizeRafId = null;

    const lockBackgroundScroll = () => {
        document.documentElement.classList.add('modal-open');
        document.body.classList.add('modal-open');
    };

    const unlockBackgroundScroll = () => {
        document.documentElement.classList.remove('modal-open');
        document.body.classList.remove('modal-open');
    };

    const clearCanvas = () => {
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.width = 1;
        canvas.height = 1;
        canvas.style.removeProperty('width');
        canvas.style.removeProperty('height');
        canvas.style.removeProperty('aspect-ratio');
    };

    const renderCertificateToCanvas = (img) => {
        if (!ctx || !img || !img.naturalWidth || !img.naturalHeight) return;

        const naturalW = img.naturalWidth;
        const naturalH = img.naturalHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 3);

        const stageStyles = stageEl ? window.getComputedStyle(stageEl) : null;
        const padX = stageStyles
            ? (parseFloat(stageStyles.paddingLeft) || 0) + (parseFloat(stageStyles.paddingRight) || 0)
            : 32;
        const padY = stageStyles
            ? (parseFloat(stageStyles.paddingTop) || 0) + (parseFloat(stageStyles.paddingBottom) || 0)
            : 32;

        const availW = stageEl && stageEl.clientWidth > padX
            ? stageEl.clientWidth - padX - 4
            : Math.min(window.innerWidth - 56, 880);

        const maxDialogH = Math.floor(window.innerHeight * 0.92);
        const headerEl = dialog.querySelector('.cert-dialog-header');
        const headerH = headerEl ? headerEl.getBoundingClientRect().height : 72;
        const availH = Math.max(
            200,
            Math.min(maxDialogH - 120, Math.floor(maxDialogH - headerH - padY - 6))
        );

        const fitScale = Math.min(1, availW / naturalW, availH / naturalH);
        const cssWidth = Math.max(1, Math.floor(naturalW * fitScale));
        const cssHeight = Math.max(1, Math.floor(naturalH * fitScale));

        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
        canvas.style.aspectRatio = `${naturalW} / ${naturalH}`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        ctx.drawImage(img, 0, 0, cssWidth, cssHeight);
    };

    const closeDialog = () => {
        if (dialog.open) {
            dialog.close();
        }
    };

    const openCertificate = (triggerBtn) => {
        const src = (triggerBtn.getAttribute('data-cert-src') || '').trim();
        if (!CERTIFICATE_ASSET_WHITELIST.includes(src)) return;

        const title = (triggerBtn.getAttribute('data-cert-title') || 'Constancia verificable').trim();
        const issuer = (triggerBtn.getAttribute('data-cert-issuer') || '').trim();

        lastTrigger = triggerBtn;
        activeImage = null;
        loadToken += 1;
        const currentToken = loadToken;

        if (titleEl) titleEl.textContent = title;
        if (metaEl) metaEl.textContent = issuer;
        canvas.setAttribute('aria-label', issuer ? `Constancia de ${title}, ${issuer}` : `Constancia de ${title}`);

        clearCanvas();
        if (canvasWrap) canvasWrap.hidden = true;
        if (statusEl) {
            statusEl.textContent = 'Cargando constancia...';
            statusEl.hidden = false;
        }

        if (!dialog.open) {
            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
        }
        lockBackgroundScroll();

        if (closeBtn) {
            closeBtn.focus();
        }

        const img = new Image();
        img.decoding = 'async';

        img.onload = () => {
            if (currentToken !== loadToken || !dialog.open) return;
            activeImage = img;
            if (statusEl) statusEl.hidden = true;
            if (canvasWrap) canvasWrap.hidden = false;
            window.requestAnimationFrame(() => {
                if (currentToken !== loadToken || !dialog.open) return;
                renderCertificateToCanvas(img);
            });
        };

        img.onerror = () => {
            if (currentToken !== loadToken || !dialog.open) return;
            activeImage = null;
            if (canvasWrap) canvasWrap.hidden = true;
            if (statusEl) {
                statusEl.textContent = 'No se pudo cargar la constancia en este momento.';
                statusEl.hidden = false;
            }
        };

        img.src = src;
    };

    triggers.forEach((btn) => {
        btn.addEventListener('click', () => {
            openCertificate(btn);
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeDialog);
    }

    // Cierre por clic en backdrop (fuera de .cert-dialog-surface)
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) {
            closeDialog();
        }
    });

    // Capas de disuasión dentro del visor
    dialog.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });

    dialog.addEventListener('dragstart', (e) => {
        e.preventDefault();
    });

    dialog.addEventListener('copy', (e) => {
        e.preventDefault();
    });

    // Limpieza, desbloqueo de scroll y restauración de foco al cerrar (botón, backdrop o Escape)
    dialog.addEventListener('close', () => {
        loadToken += 1;
        activeImage = null;
        clearCanvas();
        unlockBackgroundScroll();

        if (lastTrigger && typeof lastTrigger.focus === 'function' && lastTrigger.isConnected) {
            lastTrigger.focus();
        }
        lastTrigger = null;
    });

    // Redibujo nítido al cambiar orientación o ancho de ventana mientras está abierto
    window.addEventListener('resize', () => {
        if (!dialog.open || !activeImage || resizeRafId !== null) return;
        resizeRafId = window.requestAnimationFrame(() => {
            resizeRafId = null;
            if (dialog.open && activeImage) {
                renderCertificateToCanvas(activeImage);
            }
        });
    }, { passive: true });
}
