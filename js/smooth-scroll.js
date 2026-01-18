/**
 * TVLINK - Smooth Scroll System
 * @description: Sistema de scroll suave com animações avançadas e detecção inteligente
 * @version: 1.0.0
 * @author: TVLINK Team
 */

// ===== CONFIGURAÇÃO DO SMOOTH SCROLL =====
const SMOOTH_SCROLL_CONFIG = {
    // Configurações gerais
    enabled: true,
    behavior: 'smooth',
    block: 'start',
    inline: 'nearest',
    
    // Timing e easing
    duration: 800,
    easing: 'easeInOutCubic',
    maxDuration: 1500,
    minDuration: 300,
    
    // Offsets e margens
    headerOffset: 80,
    mobileHeaderOffset: 60,
    sectionOffset: 20,
    viewportOffset: 100,
    
    // Comportamento
    updateURL: true,
    scrollToTopButton: true,
    scrollProgress: true,
    inertia: true,
    touchInertia: true,
    
    // Performance
    throttleDelay: 100,
    debounceDelay: 50,
    rafEnabled: true,
    
    // Animações
    parallaxEnabled: true,
    revealAnimations: true,
    onScrollEffects: true
};

// ===== EASING FUNCTIONS =====
const EasingFunctions = {
    linear: (t) => t,
    easeInQuad: (t) => t * t,
    easeOutQuad: (t) => t * (2 - t),
    easeInOutQuad: (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
    easeInCubic: (t) => t * t * t,
    easeOutCubic: (t) => (--t) * t * t + 1,
    easeInOutCubic: (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
    easeInQuart: (t) => t * t * t * t,
    easeOutQuart: (t) => 1 - (--t) * t * t * t,
    easeInOutQuart: (t) => t < 0.5 ? 8 * t * t * t * t : 1 - 8 * (--t) * t * t * t,
    easeInQuint: (t) => t * t * t * t * t,
    easeOutQuint: (t) => 1 + (--t) * t * t * t * t,
    easeInOutQuint: (t) => t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * (--t) * t * t * t * t,
    easeInExpo: (t) => t === 0 ? 0 : Math.pow(2, 10 * (t - 1)),
    easeOutExpo: (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
    easeInOutExpo: (t) => {
        if (t === 0) return 0;
        if (t === 1) return 1;
        if ((t /= 0.5) < 1) return 0.5 * Math.pow(2, 10 * (t - 1));
        return 0.5 * (-Math.pow(2, -10 * --t) + 2);
    },
    easeInCirc: (t) => 1 - Math.sqrt(1 - t * t),
    easeOutCirc: (t) => Math.sqrt(1 - (--t) * t),
    easeInOutCirc: (t) => t < 0.5 
        ? (1 - Math.sqrt(1 - 4 * t * t)) / 2
        : (Math.sqrt(1 - 4 * (--t) * t) + 1) / 2,
    easeInBack: (t) => {
        const s = 1.70158;
        return t * t * ((s + 1) * t - s);
    },
    easeOutBack: (t) => {
        const s = 1.70158;
        return --t * t * ((s + 1) * t + s) + 1;
    },
    easeInOutBack: (t) => {
        let s = 1.70158;
        if ((t /= 0.5) < 1) {
            s *= 1.525;
            return 0.5 * (t * t * ((s + 1) * t - s));
        }
        s *= 1.525;
        return 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2);
    },
    easeInElastic: (t) => {
        if (t === 0) return 0;
        if (t === 1) return 1;
        
        const p = 0.3;
        const s = p / 4;
        
        return -Math.pow(2, 10 * (t -= 1)) * Math.sin((t - s) * (2 * Math.PI) / p);
    },
    easeOutElastic: (t) => {
        if (t === 0) return 0;
        if (t === 1) return 1;
        
        const p = 0.3;
        const s = p / 4;
        
        return Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1;
    },
    easeInOutElastic: (t) => {
        if (t === 0) return 0;
        if ((t /= 0.5) === 2) return 1;
        
        const p = 0.45;
        const s = p / 4;
        
        if (t < 1) {
            return -0.5 * (Math.pow(2, 10 * (t -= 1)) * Math.sin((t - s) * (2 * Math.PI) / p));
        }
        
        return Math.pow(2, -10 * (t -= 1)) * Math.sin((t - s) * (2 * Math.PI) / p) * 0.5 + 1;
    },
    spring: (t) => {
        // Simulação de mola
        return 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 5);
    }
};

// ===== GERENCIADOR DE SCROLL SUAVE =====
const SmoothScrollManager = {
    // Estado interno
    isScrolling: false,
    scrollTarget: null,
    scrollStartPosition: 0,
    scrollStartTime: 0,
    scrollAnimationId: null,
    currentEasing: null,
    
    // Cache de elementos
    headerHeight: 0,
    sections: [],
    links: [],
    
    // Histórico
    scrollHistory: [],
    maxHistoryLength: 10,
    
    /**
     * Inicializa o sistema de scroll suave
     */
    init: () => {
        if (!SMOOTH_SCROLL_CONFIG.enabled) {
            console.log('[SmoothScroll] Desabilitado por configuração');
            return;
        }
        
        // Verifica suporte do navegador
        if (!SmoothScrollManager.checkBrowserSupport()) {
            console.warn('[SmoothScroll] Navegador não suporta scroll suave nativo, usando polyfill');
            SMOOTH_SCROLL_CONFIG.enabled = false;
            return;
        }
        
        try {
            // Configura easing
            SmoothScrollManager.currentEasing = EasingFunctions[SMOOTH_SCROLL_CONFIG.easing] || EasingFunctions.easeInOutCubic;
            
            // Cache de elementos
            SmoothScrollManager.cacheElements();
            
            // Configura eventos
            SmoothScrollManager.setupEventListeners();
            
            // Inicializa componentes
            SmoothScrollManager.initScrollToTop();
            SmoothScrollManager.initScrollProgress();
            SmoothScrollManager.initParallax();
            
            // Configura Intersection Observer para animações
            SmoothScrollManager.setupIntersectionObserver();
            
            console.log('[SmoothScroll] Inicializado com sucesso');
            
        } catch (error) {
            console.error('[SmoothScroll] Erro na inicialização:', error);
        }
    },
    
    /**
     * Verifica suporte do navegador
     */
    checkBrowserSupport: () => {
        // Verifica se o navegador suporta scrollBehavior
        if ('scrollBehavior' in document.documentElement.style) {
            return true;
        }
        
        // Fallback para navegadores antigos
        return typeof window.requestAnimationFrame === 'function';
    },
    
    /**
     * Cache de elementos importantes
     */
    cacheElements: () => {
        // Altura do header
        const header = document.querySelector('#header');
        SmoothScrollManager.headerHeight = header ? header.offsetHeight : 80;
        
        // Seções da página
        SmoothScrollManager.sections = Array.from(document.querySelectorAll('section[id]'));
        
        // Links de navegação
        SmoothScrollManager.links = Array.from(document.querySelectorAll('a[href^="#"]'));
        
        console.log(`[SmoothScroll] Cache: ${SmoothScrollManager.sections.length} seções, ${SmoothScrollManager.links.length} links`);
    },
    
    /**
     * Configura event listeners
     */
    setupEventListeners: () => {
        // Links de navegação
        SmoothScrollManager.links.forEach(link => {
            link.addEventListener('click', SmoothScrollManager.handleLinkClick);
        });
        
        // Botões com data-scroll
        document.querySelectorAll('[data-scroll]').forEach(button => {
            button.addEventListener('click', SmoothScrollManager.handleButtonClick);
        });
        
        // Scroll manual (teclado, mouse wheel)
        if (SMOOTH_SCROLL_CONFIG.inertia) {
            window.addEventListener('wheel', SmoothScrollManager.handleWheel, { passive: false });
            window.addEventListener('keydown', SmoothScrollManager.handleKeydown);
        }
        
        // Touch devices
        if (SMOOTH_SCROLL_CONFIG.touchInertia) {
            window.addEventListener('touchstart', SmoothScrollManager.handleTouchStart, { passive: true });
            window.addEventListener('touchmove', SmoothScrollManager.handleTouchMove, { passive: false });
            window.addEventListener('touchend', SmoothScrollManager.handleTouchEnd, { passive: true });
        }
        
        // Resize e scroll
        window.addEventListener('resize', SmoothScrollManager.handleResize);
        window.addEventListener('scroll', SmoothScrollManager.handleScroll);
        
        // History API
        window.addEventListener('popstate', SmoothScrollManager.handlePopState);
    },
    
    /**
     * Manipula clique em links
     */
    handleLinkClick: (event) => {
        const link = event.currentTarget;
        const href = link.getAttribute('href');
        
        // Verifica se é âncora
        if (href === '#' || href === '#!') {
            event.preventDefault();
            SmoothScrollManager.scrollToTop();
            return;
        }
        
        if (href.startsWith('#')) {
            event.preventDefault();
            const targetId = href.substring(1);
            SmoothScrollManager.scrollToElement(targetId, link);
        }
    },
    
    /**
     * Manipula clique em botões com data-scroll
     */
    handleButtonClick: (event) => {
        const button = event.currentTarget;
        const target = button.getAttribute('data-scroll');
        
        if (target === 'top') {
            SmoothScrollManager.scrollToTop();
        } else if (target === 'next') {
            SmoothScrollManager.scrollToNextSection();
        } else if (target === 'prev') {
            SmoothScrollManager.scrollToPrevSection();
        } else if (target.startsWith('#')) {
            SmoothScrollManager.scrollToElement(target.substring(1));
        }
        
        event.preventDefault();
    },
    
    /**
     * Manipula wheel do mouse
     */
    handleWheel: (event) => {
        if (!SMOOTH_SCROLL_CONFIG.inertia || SmoothScrollManager.isScrolling) {
            return;
        }
        
        // Previne scroll padrão durante animação
        if (SmoothScrollManager.isScrolling) {
            event.preventDefault();
        }
        
        // Inertia scrolling
        SmoothScrollManager.handleInertiaScroll(event.deltaY);
    },
    
    /**
     * Manipula teclas de navegação
     */
    handleKeydown: (event) => {
        if (!SMOOTH_SCROLL_CONFIG.inertia) return;
        
        switch (event.key) {
            case 'ArrowUp':
            case 'PageUp':
                event.preventDefault();
                SmoothScrollManager.scrollBy(-window.innerHeight * 0.8);
                break;
                
            case 'ArrowDown':
            case 'PageDown':
                event.preventDefault();
                SmoothScrollManager.scrollBy(window.innerHeight * 0.8);
                break;
                
            case 'Home':
                event.preventDefault();
                SmoothScrollManager.scrollToTop();
                break;
                
            case 'End':
                event.preventDefault();
                SmoothScrollManager.scrollToBottom();
                break;
        }
    },
    
    /**
     * Manipula touch events para inertia
     */
    touchStartY: 0,
    touchStartTime: 0,
    velocity: 0,
    
    handleTouchStart: (event) => {
        if (!SMOOTH_SCROLL_CONFIG.touchInertia) return;
        
        SmoothScrollManager.touchStartY = event.touches[0].clientY;
        SmoothScrollManager.touchStartTime = Date.now();
        SmoothScrollManager.velocity = 0;
    },
    
    handleTouchMove: (event) => {
        if (!SMOOTH_SCROLL_CONFIG.touchInertia || SmoothScrollManager.isScrolling) {
            event.preventDefault();
            return;
        }
        
        const currentY = event.touches[0].clientY;
        const deltaY = SmoothScrollManager.touchStartY - currentY;
        const currentTime = Date.now();
        const timeDelta = currentTime - SmoothScrollManager.touchStartTime;
        
        if (timeDelta > 0) {
            SmoothScrollManager.velocity = deltaY / timeDelta;
        }
        
        // Scroll manual durante touch
        window.scrollBy(0, deltaY);
        SmoothScrollManager.touchStartY = currentY;
        SmoothScrollManager.touchStartTime = currentTime;
    },
    
    handleTouchEnd: () => {
        if (!SMOOTH_SCROLL_CONFIG.touchInertia || Math.abs(SmoothScrollManager.velocity) < 0.1) {
            return;
        }
        
        // Aplica inertia baseada na velocidade
        const inertiaDistance = SmoothScrollManager.velocity * 500;
        SmoothScrollManager.scrollBy(inertiaDistance, 300);
    },
    
    /**
     * Manipula inertia scroll
     */
    handleInertiaScroll: (deltaY) => {
        if (Math.abs(deltaY) < 5) return;
        
        const duration = Math.min(
            SMOOTH_SCROLL_CONFIG.maxDuration,
            Math.max(
                SMOOTH_SCROLL_CONFIG.minDuration,
                Math.abs(deltaY) * 2
            )
        );
        
        SmoothScrollManager.scrollBy(deltaY * 2, duration);
    },
    
    /**
     * Manipula resize
     */
    handleResize: () => {
        SmoothScrollManager.cacheElements();
        SmoothScrollManager.updateScrollToTopButton();
    },
    
    /**
     * Manipula scroll manual
     */
    handleScroll: SmoothScrollManager.debounce(() => {
        SmoothScrollManager.updateScrollToTopButton();
        SmoothScrollManager.updateScrollProgress();
        SmoothScrollManager.updateActiveSection();
        SmoothScrollManager.applyParallax();
        
        // Adiciona ao histórico
        SmoothScrollManager.addToHistory(window.scrollY);
    }, SMOOTH_SCROLL_CONFIG.debounceDelay),
    
    /**
     * Manipula popstate (navegação do histórico)
     */
    handlePopState: (event) => {
        if (event.state && event.state.scrollY !== undefined) {
            SmoothScrollManager.scrollTo(event.state.scrollY, 300);
        }
    },
    
    /**
     * Adiciona posição ao histórico
     */
    addToHistory: (scrollY) => {
        SmoothScrollManager.scrollHistory.push({
            y: scrollY,
            time: Date.now()
        });
        
        // Mantém histórico limitado
        if (SmoothScrollManager.scrollHistory.length > SmoothScrollManager.maxHistoryLength) {
            SmoothScrollManager.scrollHistory.shift();
        }
    },
    
    /**
     * Scroll para elemento específico
     */
    scrollToElement: (elementId, triggerElement = null) => {
        const element = document.getElementById(elementId);
        if (!element) {
            console.warn(`[SmoothScroll] Elemento #${elementId} não encontrado`);
            return;
        }
        
        // Calcula offset
        const offset = SmoothScrollManager.calculateOffset(element);
        const targetPosition = SmoothScrollManager.getElementPosition(element) - offset;
        
        // Animação personalizada
        SmoothScrollManager.animateScroll(targetPosition, triggerElement);
        
        // Atualiza URL
        if (SMOOTH_SCROLL_CONFIG.updateURL) {
            SmoothScrollManager.updateURL(elementId);
        }
        
        // Atualiza link ativo
        if (triggerElement) {
            SmoothScrollManager.updateActiveLink(triggerElement);
        }
        
        console.log(`[SmoothScroll] Scroll para #${elementId}`);
    },
    
    /**
     * Scroll para topo
     */
    scrollToTop: () => {
        SmoothScrollManager.animateScroll(0);
        SmoothScrollManager.updateURL('');
        console.log('[SmoothScroll] Scroll para topo');
    },
    
    /**
     * Scroll para fundo
     */
    scrollToBottom: () => {
        const targetPosition = document.documentElement.scrollHeight - window.innerHeight;
        SmoothScrollManager.animateScroll(targetPosition);
        console.log('[SmoothScroll] Scroll para fundo');
    },
    
    /**
     * Scroll para próxima seção
     */
    scrollToNextSection: () => {
        const currentScroll = window.scrollY;
        const currentSection = SmoothScrollManager.getCurrentSection();
        
        if (currentSection) {
            const nextSection = currentSection.nextElementSibling;
            if (nextSection && nextSection.tagName === 'SECTION') {
                SmoothScrollManager.scrollToElement(nextSection.id);
            } else {
                SmoothScrollManager.scrollToBottom();
            }
        }
    },
    
    /**
     * Scroll para seção anterior
     */
    scrollToPrevSection: () => {
        const currentSection = SmoothScrollManager.getCurrentSection();
        
        if (currentSection) {
            const prevSection = currentSection.previousElementSibling;
            if (prevSection && prevSection.tagName === 'SECTION') {
                SmoothScrollManager.scrollToElement(prevSection.id);
            } else {
                SmoothScrollManager.scrollToTop();
            }
        }
    },
    
    /**
     * Scroll por quantidade específica
     */
    scrollBy: (amount, customDuration = null) => {
        const startPosition = window.scrollY;
        const targetPosition = startPosition + amount;
        
        const duration = customDuration || 
            Math.min(
                SMOOTH_SCROLL_CONFIG.maxDuration,
                Math.max(
                    SMOOTH_SCROLL_CONFIG.minDuration,
                    Math.abs(amount) * 0.5
                )
            );
        
        SmoothScrollManager.animateScroll(targetPosition, null, duration);
    },
    
    /**
     * Scroll para posição específica
     */
    scrollTo: (position, duration = SMOOTH_SCROLL_CONFIG.duration) => {
        SmoothScrollManager.animateScroll(position, null, duration);
    },
    
    /**
     * Calcula offset baseado no header
     */
    calculateOffset: (element) => {
        // Offset fixo do header
        let offset = SmoothScrollManager.headerHeight + SMOOTH_SCROLL_CONFIG.sectionOffset;
        
        // Offset adicional para elementos específicos
        const dataOffset = element.getAttribute('data-scroll-offset');
        if (dataOffset) {
            offset += parseInt(dataOffset, 10);
        }
        
        // Ajuste para mobile
        if (window.innerWidth <= 768) {
            offset = SMOOTH_SCROLL_CONFIG.mobileHeaderOffset + SMOOTH_SCROLL_CONFIG.sectionOffset;
        }
        
        return offset;
    },
    
    /**
     * Obtém posição do elemento
     */
    getElementPosition: (element) => {
        let position = 0;
        
        while (element) {
            position += element.offsetTop;
            element = element.offsetParent;
        }
        
        return position;
    },
    
    /**
     * Obtém seção atual baseada no scroll
     */
    getCurrentSection: () => {
        const currentScroll = window.scrollY + SmoothScrollManager.headerHeight + SMOOTH_SCROLL_CONFIG.viewportOffset;
        
        for (let i = SmoothScrollManager.sections.length - 1; i >= 0; i--) {
            const section = SmoothScrollManager.sections[i];
            const sectionTop = SmoothScrollManager.getElementPosition(section);
            
            if (currentScroll >= sectionTop) {
                return section;
            }
        }
        
        return null;
    },
    
    /**
     * Animação de scroll personalizada
     */
    animateScroll: (targetPosition, triggerElement = null, customDuration = null) => {
        // Cancela animação em andamento
        if (SmoothScrollManager.scrollAnimationId) {
            if (SMOOTH_SCROLL_CONFIG.rafEnabled) {
                cancelAnimationFrame(SmoothScrollManager.scrollAnimationId);
            } else {
                clearInterval(SmoothScrollManager.scrollAnimationId);
            }
        }
        
        // Valida posição
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        targetPosition = Math.max(0, Math.min(targetPosition, maxScroll));
        
        // Verifica se já está na posição
        const currentPosition = window.scrollY;
        if (Math.abs(currentPosition - targetPosition) < 1) {
            return;
        }
        
        // Configura animação
        SmoothScrollManager.isScrolling = true;
        SmoothScrollManager.scrollTarget = targetPosition;
        SmoothScrollManager.scrollStartPosition = currentPosition;
        SmoothScrollManager.scrollStartTime = Date.now();
        
        const duration = customDuration || SMOOTH_SCROLL_CONFIG.duration;
        
        // Animação usando requestAnimationFrame
        const animate = () => {
            const currentTime = Date.now();
            const timeElapsed = currentTime - SmoothScrollManager.scrollStartTime;
            const progress = Math.min(timeElapsed / duration, 1);
            
            // Aplica easing
            const easedProgress = SmoothScrollManager.currentEasing(progress);
            
            // Calcula posição atual
            const currentScroll = SmoothScrollManager.scrollStartPosition + 
                (targetPosition - SmoothScrollManager.scrollStartPosition) * easedProgress;
            
            // Aplica scroll
            window.scrollTo(0, currentScroll);
            
            // Continua animação ou finaliza
            if (progress < 1) {
                SmoothScrollManager.scrollAnimationId = requestAnimationFrame(animate);
            } else {
                SmoothScrollManager.finishScroll();
            }
        };
        
        // Inicia animação
        if (SMOOTH_SCROLL_CONFIG.rafEnabled) {
            SmoothScrollManager.scrollAnimationId = requestAnimationFrame(animate);
        } else {
            // Fallback para setInterval
            const startTime = Date.now();
            SmoothScrollManager.scrollAnimationId = setInterval(() => {
                const timeElapsed = Date.now() - startTime;
                const progress = Math.min(timeElapsed / duration, 1);
                const easedProgress = SmoothScrollManager.currentEasing(progress);
                
                const currentScroll = SmoothScrollManager.scrollStartPosition + 
                    (targetPosition - SmoothScrollManager.scrollStartPosition) * easedProgress;
                
                window.scrollTo(0, currentScroll);
                
                if (progress >= 1) {
                    clearInterval(SmoothScrollManager.scrollAnimationId);
                    SmoothScrollManager.finishScroll();
                }
            }, 16); // ≈60fps
        }
        
        // Adiciona classe durante scroll
        document.body.classList.add('smooth-scrolling');
        
        // Ativa estado no elemento trigger
        if (triggerElement) {
            triggerElement.classList.add('scrolling-active');
        }
    },
    
    /**
     * Finaliza animação de scroll
     */
    finishScroll: () => {
        SmoothScrollManager.isScrolling = false;
        SmoothScrollManager.scrollTarget = null;
        SmoothScrollManager.scrollAnimationId = null;
        
        // Remove classes
        document.body.classList.remove('smooth-scrolling');
        document.querySelectorAll('.scrolling-active').forEach(el => {
            el.classList.remove('scrolling-active');
        });
        
        // Dispara evento customizado
        window.dispatchEvent(new CustomEvent('smoothScrollComplete', {
            detail: { position: window.scrollY }
        }));
    },
    
    /**
     * Atualiza URL no histórico
     */
    updateURL: (hash) => {
        if (!SMOOTH_SCROLL_CONFIG.updateURL) return;
        
        const url = hash ? `#${hash}` : window.location.pathname;
        
        // Usa replaceState para não adicionar muitas entradas no histórico
        window.history.replaceState(
            { scrollY: window.scrollY },
            document.title,
            url
        );
    },
    
    /**
     * Atualiza link ativo
     */
    updateActiveLink: (activeLink) => {
        // Remove classe ativa de todos os links
        SmoothScrollManager.links.forEach(link => {
            link.classList.remove('active');
        });
        
        // Adiciona classe ao link ativo
        activeLink.classList.add('active');
    },
    
    /**
     * Atualiza seção ativa
     */
    updateActiveSection: () => {
        const currentSection = SmoothScrollManager.getCurrentSection();
        
        if (currentSection) {
            // Remove classe ativa de todas as seções
            SmoothScrollManager.sections.forEach(section => {
                section.classList.remove('active');
            });
            
            // Adiciona classe à seção atual
            currentSection.classList.add('active');
            
            // Atualiza link correspondente
            const correspondingLink = document.querySelector(`a[href="#${currentSection.id}"]`);
            if (correspondingLink) {
                SmoothScrollManager.updateActiveLink(correspondingLink);
            }
        }
    },
    
    /**
     * Inicializa botão "voltar ao topo"
     */
    initScrollToTop: () => {
        if (!SMOOTH_SCROLL_CONFIG.scrollToTopButton) return;
        
        // Cria botão se não existir
        if (!document.getElementById('scroll-to-top')) {
            const button = document.createElement('button');
            button.id = 'scroll-to-top';
            button.className = 'scroll-to-top';
            button.innerHTML = '<i class="fas fa-chevron-up"></i>';
            button.setAttribute('aria-label', 'Voltar ao topo');
            button.setAttribute('title', 'Voltar ao topo');
            
            document.body.appendChild(button);
            
            // Event listener
            button.addEventListener('click', SmoothScrollManager.scrollToTop);
        }
        
        // Atualiza visibilidade inicial
        SmoothScrollManager.updateScrollToTopButton();
    },
    
    /**
     * Atualiza visibilidade do botão "voltar ao topo"
     */
    updateScrollToTopButton: () => {
        const button = document.getElementById('scroll-to-top');
        if (!button) return;
        
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        
        // Mostra após 500px de scroll
        if (scrollY > 500) {
            button.classList.add('visible');
            button.style.opacity = '1';
            button.style.transform = 'translateY(0)';
        } else {
            button.classList.remove('visible');
            button.style.opacity = '0';
            button.style.transform = 'translateY(20px)';
        }
        
        // Esconde se estiver no fundo da página
        const isAtBottom = scrollY + windowHeight >= document.documentElement.scrollHeight - 100;
        if (isAtBottom) {
            button.classList.add('at-bottom');
        } else {
            button.classList.remove('at-bottom');
        }
    },
    
    /**
     * Inicializa barra de progresso do scroll
     */
    initScrollProgress: () => {
        if (!SMOOTH_SCROLL_CONFIG.scrollProgress) return;
        
        // Cria barra de progresso se não existir
        if (!document.getElementById('scroll-progress')) {
            const progressBar = document.createElement('div');
            progressBar.id = 'scroll-progress';
            progressBar.className = 'scroll-progress';
            progressBar.setAttribute('role', 'progressbar');
            progressBar.setAttribute('aria-valuemin', '0');
            progressBar.setAttribute('aria-valuemax', '100');
            
            const progressFill = document.createElement('div');
            progressFill.className = 'scroll-progress-fill';
            progressBar.appendChild(progressFill);
            
            document.body.appendChild(progressBar);
        }
        
        // Atualiza inicialmente
        SmoothScrollManager.updateScrollProgress();
    },
    
    /**
     * Atualiza barra de progresso do scroll
     */
    updateScrollProgress: () => {
        const progressBar = document.getElementById('scroll-progress');
        if (!progressBar) return;
        
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        
        // Calcula progresso
        const scrollableHeight = documentHeight - windowHeight;
        const progress = scrollableHeight > 0 ? (scrollY / scrollableHeight) * 100 : 0;
        
        // Atualiza barra
        const progressFill = progressBar.querySelector('.scroll-progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
            progressBar.setAttribute('aria-valuenow', Math.round(progress));
        }
        
        // Adiciona/remove classe baseado no progresso
        if (progress > 5) {
            progressBar.classList.add('active');
        } else {
            progressBar.classList.remove('active');
        }
    },
    
    /**
     * Inicializa efeitos parallax
     */
    initParallax: () => {
        if (!SMOOTH_SCROLL_CONFIG.parallaxEnabled) return;
        
        // Encontra elementos com parallax
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        parallaxElements.forEach(element => {
            const speed = parseFloat(element.getAttribute('data-parallax-speed')) || 0.5;
            const direction = element.getAttribute('data-parallax-direction') || 'vertical';
            
            element.setAttribute('data-parallax-initialized', 'true');
            element.setAttribute('data-parallax-speed', speed.toString());
            element.setAttribute('data-parallax-direction', direction);
        });
        
        console.log(`[SmoothScroll] Parallax: ${parallaxElements.length} elementos inicializados`);
    },
    
    /**
     * Aplica efeitos parallax
     */
    applyParallax: () => {
        if (!SMOOTH_SCROLL_CONFIG.parallaxEnabled || SmoothScrollManager.isScrolling) {
            return;
        }
        
        const scrollY = window.scrollY;
        const parallaxElements = document.querySelectorAll('[data-parallax-initialized="true"]');
        
        parallaxElements.forEach(element => {
            const speed = parseFloat(element.getAttribute('data-parallax-speed'));
            const direction = element.getAttribute('data-parallax-direction');
            const rect = element.getBoundingClientRect();
            
            // Calcula transform baseado na direção
            let transform = '';
            
            if (direction === 'vertical') {
                const translateY = scrollY * speed * 0.1;
                transform = `translateY(${translateY}px)`;
            } else if (direction === 'horizontal') {
                const translateX = scrollY * speed * 0.1;
                transform = `translateX(${translateX}px)`;
            } else if (direction === 'both') {
                const translate = scrollY * speed * 0.05;
                transform = `translate(${translate}px, ${translate}px)`;
            }
            
            // Aplica transform
            element.style.transform = transform;
        });
    },
    
    /**
     * Configura Intersection Observer para animações
     */
    intersectionObserver: null,
    
    setupIntersectionObserver: () => {
        if (!SMOOTH_SCROLL_CONFIG.revealAnimations) return;
        
        SmoothScrollManager.intersectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        
                        // Dispara evento customizado
                        entry.target.dispatchEvent(new CustomEvent('elementInView', {
                            detail: { entry }
                        }));
                    }
                });
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 0.1
            }
        );
        
        // Observa elementos com data-animate-on-scroll
        const animatedElements = document.querySelectorAll('[data-animate-on-scroll]');
        animatedElements.forEach(element => {
            SmoothScrollManager.intersectionObserver.observe(element);
        });
    },
    
    /**
     * Debounce helper
     */
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Throttle helper
     */
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    /**
     * Destrói o sistema de scroll suave
     */
    destroy: () => {
        // Remove event listeners
        SmoothScrollManager.links.forEach(link => {
            link.removeEventListener('click', SmoothScrollManager.handleLinkClick);
        });
        
        window.removeEventListener('wheel', SmoothScrollManager.handleWheel);
        window.removeEventListener('keydown', SmoothScrollManager.handleKeydown);
        window.removeEventListener('touchstart', SmoothScrollManager.handleTouchStart);
        window.removeEventListener('touchmove', SmoothScrollManager.handleTouchMove);
        window.removeEventListener('touchend', SmoothScrollManager.handleTouchEnd);
        window.removeEventListener('resize', SmoothScrollManager.handleResize);
        window.removeEventListener('scroll', SmoothScrollManager.handleScroll);
        window.removeEventListener('popstate', SmoothScrollManager.handlePopState);
        
        // Remove Intersection Observer
        if (SmoothScrollManager.intersectionObserver) {
            SmoothScrollManager.intersectionObserver.disconnect();
        }
        
        // Cancela animação em andamento
        if (SmoothScrollManager.scrollAnimationId) {
            if (SMOOTH_SCROLL_CONFIG.rafEnabled) {
                cancelAnimationFrame(SmoothScrollManager.scrollAnimationId);
            } else {
                clearInterval(SmoothScrollManager.scrollAnimationId);
            }
        }
        
        // Remove elementos criados
        const scrollToTop = document.getElementById('scroll-to-top');
        if (scrollToTop) scrollToTop.remove();
        
        const scrollProgress = document.getElementById('scroll-progress');
        if (scrollProgress) scrollProgress.remove();
        
        console.log('[SmoothScroll] Destruído com sucesso');
    },
    
    /**
     * Atualiza configurações
     */
    updateConfig: (newConfig) => {
        Object.assign(SMOOTH_SCROLL_CONFIG, newConfig);
        
        // Atualiza easing se mudou
        if (newConfig.easing) {
            SmoothScrollManager.currentEasing = EasingFunctions[newConfig.easing] || EasingFunctions.easeInOutCubic;
        }
        
        console.log('[SmoothScroll] Configurações atualizadas');
    },
    
    /**
     * Obtém estatísticas
     */
    getStats: () => {
        return {
            enabled: SMOOTH_SCROLL_CONFIG.enabled,
            isScrolling: SmoothScrollManager.isScrolling,
            sectionsCount: SmoothScrollManager.sections.length,
            linksCount: SmoothScrollManager.links.length,
            scrollPosition: window.scrollY,
            scrollHistory: SmoothScrollManager.scrollHistory.length,
            currentEasing: SMOOTH_SCROLL_CONFIG.easing
        };
    }
};

// ===== INICIALIZAÇÃO AUTOMÁTICA =====
document.addEventListener('DOMContentLoaded', () => {
    // Aguarda um pouco para não bloquear carregamento
    setTimeout(() => {
        SmoothScrollManager.init();
    }, 100);
});

// ===== API PÚBLICA =====
window.TVLINKSmoothScroll = {
    // Controle básico
    init: () => SmoothScrollManager.init(),
    destroy: () => SmoothScrollManager.destroy(),
    
    // Navegação
    toElement: (elementId) => SmoothScrollManager.scrollToElement(elementId),
    toTop: () => SmoothScrollManager.scrollToTop(),
    toBottom: () => SmoothScrollManager.scrollToBottom(),
    toNextSection: () => SmoothScrollManager.scrollToNextSection(),
    toPrevSection: () => SmoothScrollManager.scrollToPrevSection(),
    by: (amount, duration) => SmoothScrollManager.scrollBy(amount, duration),
    to: (position, duration) => SmoothScrollManager.scrollTo(position, duration),
    
    // Informações
    getCurrentSection: () => SmoothScrollManager.getCurrentSection(),
    getStats: () => SmoothScrollManager.getStats(),
    getConfig: () => ({ ...SMOOTH_SCROLL_CONFIG }),
    
    // Configuração
    updateConfig: (config) => SmoothScrollManager.updateConfig(config),
    setEasing: (easingName) => {
        if (EasingFunctions[easingName]) {
            SmoothScrollManager.updateConfig({ easing: easingName });
        }
    },
    
    // Utilitários
    getOffset: () => SmoothScrollManager.calculateOffset(document.body),
    
    // Easing functions disponíveis
    easingFunctions: Object.keys(EasingFunctions)
};

// ===== ESTILOS DINÂMICOS =====
const smoothScrollStyles = document.createElement('style');
smoothScrollStyles.textContent = `
    /* Botão voltar ao topo */
    .scroll-to-top {
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: linear-gradient(45deg, #ff00ff, #00ffff);
        color: #000;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        z-index: 1000;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.3s ease;
        box-shadow: 0 5px 15px rgba(255, 0, 255, 0.3);
    }
    
    .scroll-to-top.visible {
        opacity: 1;
        transform: translateY(0);
    }
    
    .scroll-to-top:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 20px rgba(255, 0, 255, 0.5);
    }
    
    .scroll-to-top.at-bottom {
        bottom: 100px;
    }
    
    /* Barra de progresso */
    .scroll-progress {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 3px;
        background: rgba(255, 255, 255, 0.1);
        z-index: 1001;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .scroll-progress.active {
        opacity: 1;
    }
    
    .scroll-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #ff00ff, #00ffff);
        transition: width 0.1s ease;
    }
    
    /* Estados durante scroll */
    .smooth-scrolling {
        pointer-events: none;
    }
    
    .smooth-scrolling * {
        pointer-events: none !important;
    }
    
    .scrolling-active {
        color: #ff00ff !important;
    }
    
    /* Animações on scroll */
    [data-animate-on-scroll] {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    [data-animate-on-scroll].in-view {
        opacity: 1;
        transform: translateY(0);
    }
    
    /* Parallax containers */
    [data-parallax] {
        will-change: transform;
        transition: transform 0.1s linear;
    }
    
    /* Ajustes para mobile */
    @media (max-width: 768px) {
        .scroll-to-top {
            bottom: 20px;
            right: 20px;
            width: 45px;
            height: 45px;
            font-size: 18px;
        }
        
        .scroll-to-top.at-bottom {
            bottom: 80px;
        }
    }
    
    /* Ajustes para impressão */
    @media print {
        .scroll-to-top,
        .scroll-progress {
            display: none !important;
        }
    }
    
    /* Classes de easing para demonstração */
    .easing-demo {
        width: 100px;
        height: 100px;
        background: linear-gradient(45deg, #ff00ff, #00ffff);
        margin: 20px;
        border-radius: 10px;
    }
`;

document.head.appendChild(smoothScrollStyles);

// ===== POLYFILL PARA NAVEGADORES ANTIGOS =====
if (!('scrollBehavior' in document.documentElement.style)) {
    console.log('[SmoothScroll] Aplicando polyfill para scrollBehavior');
    
    // Polyfill simples para scrollBehavior
    const originalScrollTo = window.scrollTo;
    window.scrollTo = function(options) {
        if (typeof options === 'object' && options.behavior === 'smooth') {
            const x = options.left || window.scrollX;
            const y = options.top || window.scrollY;
            
            SmoothScrollManager.scrollTo(y);
            if (x !== undefined) {
                // Horizontal scroll (se necessário)
                window.scrollTo(x, window.scrollY);
            }
            return;
        }
        
        return originalScrollTo.apply(this, arguments);
    };
}

// ===== LOG INICIAL =====
console.log(`
╔══════════════════════════════════════════╗
║   TVLINK Smooth Scroll System v1.0.0     ║
║         Plataforma Digital do Futuro     ║
╚══════════════════════════════════════════╝
🎮 Use window.TVLINKSmoothScroll para controlar
⚡ ${SMOOTH_SCROLL_CONFIG.easing} easing ativo
🎯 ${EasingFunctions.length} funções de easing disponíveis
`);

// ===== EXPORTAÇÃO PARA MÓDULOS =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SmoothScrollManager,
        SMOOTH_SCROLL_CONFIG,
        EasingFunctions,
        TVLINKSmoothScroll: window.TVLINKSmoothScroll
    };
}