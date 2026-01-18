/**
 * TVLINK - Main JavaScript File
 * @description: Contém toda a lógica principal do site TVLINK
 * @version: 1.0.0
 * @author: TVLINK Team
 */

// ===== CONFIGURAÇÕES GLOBAIS =====
const CONFIG = {
    debug: false,
    particlesEnabled: true,
    smoothScrollEnabled: true,
    animationsEnabled: true,
    mobileBreakpoint: 768,
    tabletBreakpoint: 992,
};

// ===== ESTADO DO APLICATIVO =====
const AppState = {
    isMobile: window.innerWidth < CONFIG.mobileBreakpoint,
    isTablet: window.innerWidth < CONFIG.tabletBreakpoint && window.innerWidth >= CONFIG.mobileBreakpoint,
    isDesktop: window.innerWidth >= CONFIG.tabletBreakpoint,
    isMenuOpen: false,
    currentSection: 'inicio',
    scrollPosition: 0,
    animations: new Map(),
};

// ===== UTILITÁRIOS =====
const Utils = {
    /**
     * Log condicional para debug
     */
    log: (...args) => {
        if (CONFIG.debug) {
            console.log('[TVLINK]', ...args);
        }
    },

    /**
     * Verifica se um elemento está visível na viewport
     */
    isElementInViewport: (element, offset = 100) => {
        const rect = element.getBoundingClientRect();
        return (
            rect.top <= (window.innerHeight || document.documentElement.clientHeight) - offset &&
            rect.bottom >= offset &&
            rect.left <= (window.innerWidth || document.documentElement.clientWidth) &&
            rect.right >= 0
        );
    },

    /**
     * Debounce para otimizar performance
     */
    debounce: (func, wait = 100) => {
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
     * Throttle para limitar execução
     */
    throttle: (func, limit = 100) => {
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
     * Formata preços em Reais
     */
    formatPrice: (price) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2
        }).format(price);
    },

    /**
     * Gera um ID único
     */
    generateId: (prefix = 'id') => {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Detecta o dispositivo atual
     */
    detectDevice: () => {
        const ua = navigator.userAgent;
        if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
            return "tablet";
        } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
            return "mobile";
        }
        return "desktop";
    },

    /**
     * Previne comportamento padrão e propaga evento
     */
    preventAndStop: (event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
    },
};

// ===== GERENCIAMENTO DE EVENTOS =====
const EventManager = {
    events: new Map(),

    /**
     * Registra um evento
     */
    on: (element, event, handler, options = {}) => {
        if (!element) return;
        
        const eventId = Utils.generateId('event');
        const wrappedHandler = (e) => {
            try {
                handler(e);
            } catch (error) {
                console.error(`Error in event handler for ${event}:`, error);
            }
        };

        element.addEventListener(event, wrappedHandler, options);
        this.events.set(eventId, { element, event, handler: wrappedHandler });
        
        Utils.log(`Event registered: ${event} on`, element);
        return eventId;
    },

    /**
     * Remove um evento
     */
    off: (eventId) => {
        const eventData = this.events.get(eventId);
        if (eventData) {
            eventData.element.removeEventListener(eventData.event, eventData.handler);
            this.events.delete(eventId);
            Utils.log(`Event removed: ${eventData.event}`);
        }
    },

    /**
     * Remove todos os eventos
     */
    cleanup: () => {
        this.events.forEach((eventData, eventId) => {
            this.off(eventId);
        });
    },
};

// ===== GERENCIAMENTO DE ANIMAÇÕES =====
const AnimationManager = {
    /**
     * Inicializa animações na página
     */
    init: () => {
        if (!CONFIG.animationsEnabled) return;

        // Animações de entrada para elementos
        this.setupScrollAnimations();
        this.setupHoverAnimations();
        this.setupButtonAnimations();
        
        Utils.log('Animations initialized');
    },

    /**
     * Configura animações baseadas em scroll
     */
    setupScrollAnimations: () => {
        const animatedElements = document.querySelectorAll('.scroll-reveal, [data-animate]');
        
        const checkAnimations = Utils.throttle(() => {
            animatedElements.forEach(element => {
                if (Utils.isElementInViewport(element, 150)) {
                    this.animateElement(element);
                }
            });
        }, 100);

        // Verifica inicialmente
        checkAnimations();
        
        // Verifica durante o scroll
        EventManager.on(window, 'scroll', checkAnimations);
        
        // Verifica após resize
        EventManager.on(window, 'resize', checkAnimations);
    },

    /**
     * Anima um elemento individual
     */
    animateElement: (element) => {
        const animationId = element.getAttribute('data-animate') || 'fade-in-up';
        
        if (element.classList.contains('animated')) return;
        
        element.classList.add('animated', animationId);
        
        // Remove classe após animação
        const duration = parseInt(element.getAttribute('data-duration') || 1000);
        setTimeout(() => {
            element.classList.remove(animationId);
        }, duration);
        
        Utils.log(`Animated element: ${animationId}`, element);
    },

    /**
     * Configura animações de hover
     */
    setupHoverAnimations: () => {
        const hoverElements = document.querySelectorAll('.card-hover, .interactive-animation');
        
        hoverElements.forEach(element => {
            EventManager.on(element, 'mouseenter', () => {
                element.classList.add('hover-active');
            });
            
            EventManager.on(element, 'mouseleave', () => {
                element.classList.remove('hover-active');
            });
        });
    },

    /**
     * Configura animações de botões
     */
    setupButtonAnimations: () => {
        const buttons = document.querySelectorAll('.btn-animated, .btn-primary, .btn-secondary');
        
        buttons.forEach(button => {
            EventManager.on(button, 'click', (e) => {
                this.createRippleEffect(e, button);
                
                // Efeito de clique
                button.classList.add('clicked');
                setTimeout(() => {
                    button.classList.remove('clicked');
                }, 300);
            });
        });
    },

    /**
     * Cria efeito ripple em botões
     */
    createRippleEffect: (event, button) => {
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;
        
        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
        circle.classList.add('ripple');
        
        const ripple = button.getElementsByClassName('ripple')[0];
        if (ripple) {
            ripple.remove();
        }
        
        button.appendChild(circle);
        
        // Remove após animação
        setTimeout(() => {
            circle.remove();
        }, 600);
    },

    /**
     * Anima contadores numéricos
     */
    animateCounters: () => {
        const counters = document.querySelectorAll('.counter');
        
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target') || 0);
            const duration = parseInt(counter.getAttribute('data-duration') || 2000);
            const increment = target / (duration / 16); // 60fps
            
            let current = 0;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                counter.textContent = Math.floor(current).toLocaleString();
            }, 16);
        });
    },
};

// ===== GERENCIAMENTO DE NAVEGAÇÃO =====
const NavigationManager = {
    /**
     * Inicializa navegação
     */
    init: () => {
        this.setupMenuToggle();
        this.setupSmoothScroll();
        this.setupActiveSection();
        this.setupDropdowns();
        
        Utils.log('Navigation initialized');
    },

    /**
     * Configura toggle do menu mobile
     */
    setupMenuToggle: () => {
        const menuToggle = document.querySelector('.menu-toggle');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = document.querySelectorAll('.nav-link');
        
        if (!menuToggle || !navMenu) return;
        
        // Toggle do menu
        EventManager.on(menuToggle, 'click', () => {
            this.toggleMenu(menuToggle, navMenu);
        });
        
        // Fecha menu ao clicar em link
        navLinks.forEach(link => {
            EventManager.on(link, 'click', () => {
                if (AppState.isMobile && AppState.isMenuOpen) {
                    this.toggleMenu(menuToggle, navMenu, false);
                }
            });
        });
        
        // Fecha menu ao clicar fora
        EventManager.on(document, 'click', (e) => {
            if (AppState.isMenuOpen && 
                !navMenu.contains(e.target) && 
                !menuToggle.contains(e.target)) {
                this.toggleMenu(menuToggle, navMenu, false);
            }
        });
        
        // Fecha menu na tecla ESC
        EventManager.on(document, 'keydown', (e) => {
            if (e.key === 'Escape' && AppState.isMenuOpen) {
                this.toggleMenu(menuToggle, navMenu, false);
            }
        });
    },

    /**
     * Alterna estado do menu
     */
    toggleMenu: (toggle, menu, state = null) => {
        const isOpen = state !== null ? state : !AppState.isMenuOpen;
        
        if (isOpen) {
            menu.classList.add('active');
            toggle.innerHTML = '<i class="fas fa-times"></i>';
            document.body.style.overflow = 'hidden';
        } else {
            menu.classList.remove('active');
            toggle.innerHTML = '<i class="fas fa-bars"></i>';
            document.body.style.overflow = '';
        }
        
        AppState.isMenuOpen = isOpen;
        Utils.log(`Menu ${isOpen ? 'opened' : 'closed'}`);
    },

    /**
     * Configura scroll suave
     */
    setupSmoothScroll: () => {
        if (!CONFIG.smoothScrollEnabled) return;
        
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            EventManager.on(link, 'click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    Utils.preventAndStop(e);
                    
                    const headerHeight = document.querySelector('#header')?.offsetHeight || 80;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Atualiza URL sem recarregar
                    history.pushState(null, null, targetId);
                    
                    Utils.log(`Smooth scroll to: ${targetId}`);
                }
            });
        });
    },

    /**
     * Configura seção ativa baseada no scroll
     */
    setupActiveSection: () => {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        const updateActiveSection = Utils.throttle(() => {
            const scrollPosition = window.scrollY + 100;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    AppState.currentSection = sectionId;
                    
                    // Atualiza links ativos
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                    
                    Utils.log(`Active section: ${sectionId}`);
                }
            });
        }, 100);
        
        EventManager.on(window, 'scroll', updateActiveSection);
        updateActiveSection(); // Verifica inicialmente
    },

    /**
     * Configura dropdowns
     */
    setupDropdowns: () => {
        const dropdowns = document.querySelectorAll('.dropdown');
        
        dropdowns.forEach(dropdown => {
            const toggle = dropdown.querySelector('.dropdown-toggle');
            const menu = dropdown.querySelector('.dropdown-menu');
            
            if (!toggle || !menu) return;
            
            EventManager.on(toggle, 'click', (e) => {
                Utils.preventAndStop(e);
                
                // Fecha outros dropdowns
                dropdowns.forEach(other => {
                    if (other !== dropdown) {
                        other.classList.remove('open');
                    }
                });
                
                // Alterna dropdown atual
                dropdown.classList.toggle('open');
            });
            
            // Fecha ao clicar fora
            EventManager.on(document, 'click', (e) => {
                if (!dropdown.contains(e.target)) {
                    dropdown.classList.remove('open');
                }
            });
        });
    },

    /**
     * Atualiza header no scroll
     */
    updateHeaderOnScroll: () => {
        const header = document.querySelector('#header');
        if (!header) return;
        
        const updateHeader = Utils.throttle(() => {
            AppState.scrollPosition = window.scrollY;
            
            if (AppState.scrollPosition > 100) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, 100);
        
        EventManager.on(window, 'scroll', updateHeader);
        updateHeader(); // Verifica inicialmente
    },
};

// ===== GERENCIAMENTO DE FORMULÁRIOS =====
const FormManager = {
    /**
     * Inicializa formulários
     */
    init: () => {
        this.setupFormValidation();
        this.setupNewsletterForm();
        this.setupContactForm();
        
        Utils.log('Forms initialized');
    },

    /**
     * Configura validação de formulários
     */
    setupFormValidation: () => {
        const forms = document.querySelectorAll('form[data-validate]');
        
        forms.forEach(form => {
            EventManager.on(form, 'submit', (e) => {
                if (!this.validateForm(form)) {
                    Utils.preventAndStop(e);
                }
            });
            
            // Validação em tempo real
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                EventManager.on(input, 'blur', () => {
                    this.validateField(input);
                });
                
                EventManager.on(input, 'input', () => {
                    this.clearFieldError(input);
                });
            });
        });
    },

    /**
     * Valida um formulário completo
     */
    validateForm: (form) => {
        let isValid = true;
        const inputs = form.querySelectorAll('[required], [data-validate]');
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            this.showFormError(form, 'Por favor, preencha todos os campos obrigatórios corretamente.');
        }
        
        return isValid;
    },

    /**
     * Valida um campo individual
     */
    validateField: (field) => {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Campo obrigatório
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = field.getAttribute('data-error-required') || 'Este campo é obrigatório.';
        }
        
        // Validação de email
        if (field.type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = field.getAttribute('data-error-email') || 'Por favor, insira um email válido.';
            }
        }
        
        // Validação de telefone
        if (field.type === 'tel' && value) {
            const phoneRegex = /^\(?\d{2}\)?[\s-]?\d{4,5}-?\d{4}$/;
            if (!phoneRegex.test(value)) {
                isValid = false;
                errorMessage = field.getAttribute('data-error-phone') || 'Por favor, insira um telefone válido.';
            }
        }
        
        // Comprimento mínimo
        const minLength = field.getAttribute('minlength');
        if (minLength && value.length < parseInt(minLength)) {
            isValid = false;
            errorMessage = field.getAttribute('data-error-minlength') || 
                          `Mínimo de ${minLength} caracteres.`;
        }
        
        // Comprimento máximo
        const maxLength = field.getAttribute('maxlength');
        if (maxLength && value.length > parseInt(maxLength)) {
            isValid = false;
            errorMessage = field.getAttribute('data-error-maxlength') || 
                          `Máximo de ${maxLength} caracteres.`;
        }
        
        // Exibe ou remove erro
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        } else {
            this.clearFieldError(field);
        }
        
        return isValid;
    },

    /**
     * Exibe erro em um campo
     */
    showFieldError: (field, message) => {
        field.classList.add('error');
        
        let errorElement = field.parentElement.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            field.parentElement.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    },

    /**
     * Limpa erro de um campo
     */
    clearFieldError: (field) => {
        field.classList.remove('error');
        
        const errorElement = field.parentElement.querySelector('.field-error');
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    },

    /**
     * Exibe erro geral no formulário
     */
    showFormError: (form, message) => {
        let errorElement = form.querySelector('.form-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'form-error';
            form.prepend(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Remove após alguns segundos
        setTimeout(() => {
            errorElement.style.display = 'none';
        }, 5000);
    },

    /**
     * Configura formulário de newsletter
     */
    setupNewsletterForm: () => {
        const newsletterForm = document.getElementById('newsletter-form');
        if (!newsletterForm) return;
        
        EventManager.on(newsletterForm, 'submit', async (e) => {
            Utils.preventAndStop(e);
            
            if (!this.validateForm(newsletterForm)) return;
            
            const formData = new FormData(newsletterForm);
            const email = formData.get('email');
            
            try {
                // Simula envio para API
                await this.subscribeNewsletter(email);
                
                // Mostra sucesso
                this.showSuccessMessage(newsletterForm, 'Inscrição realizada com sucesso!');
                newsletterForm.reset();
                
            } catch (error) {
                this.showFormError(newsletterForm, 'Erro ao realizar inscrição. Tente novamente.');
            }
        });
    },

    /**
     * Simula inscrição na newsletter
     */
    subscribeNewsletter: async (email) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simula validação
                if (email && email.includes('@')) {
                    Utils.log(`Newsletter subscription: ${email}`);
                    resolve({ success: true });
                } else {
                    reject(new Error('Email inválido'));
                }
            }, 1000);
        });
    },

    /**
     * Configura formulário de contato
     */
    setupContactForm: () => {
        const contactForm = document.getElementById('contact-form');
        if (!contactForm) return;
        
        EventManager.on(contactForm, 'submit', async (e) => {
            Utils.preventAndStop(e);
            
            if (!this.validateForm(contactForm)) return;
            
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);
            
            // Mostra loading
            const submitBtn = contactForm.querySelector('[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Enviando...';
            submitBtn.disabled = true;
            
            try {
                // Simula envio para API
                await this.sendContactForm(data);
                
                // Mostra sucesso
                this.showSuccessMessage(contactForm, 'Mensagem enviada com sucesso! Entraremos em contato em breve.');
                contactForm.reset();
                
            } catch (error) {
                this.showFormError(contactForm, 'Erro ao enviar mensagem. Tente novamente.');
            } finally {
                // Restaura botão
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    },

    /**
     * Simula envio de formulário de contato
     */
    sendContactForm: async (data) => {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                Utils.log('Contact form submitted:', data);
                
                // Simula resposta aleatória
                if (Math.random() > 0.1) { // 90% de sucesso
                    resolve({ success: true, message: 'Formulário enviado com sucesso' });
                } else {
                    reject(new Error('Erro de servidor'));
                }
            }, 1500);
        });
    },

    /**
     * Exibe mensagem de sucesso
     */
    showSuccessMessage: (form, message) => {
        const successElement = document.createElement('div');
        successElement.className = 'form-success';
        successElement.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        form.prepend(successElement);
        
        // Remove após alguns segundos
        setTimeout(() => {
            successElement.remove();
        }, 5000);
    },
};

// ===== GERENCIAMENTO DE ASSINATURAS =====
const SubscriptionManager = {
    /**
     * Inicializa gerenciamento de assinaturas
     */
    init: () => {
        this.setupPlanSelection();
        this.setupPaymentSimulation();
        this.setupPlanComparison();
        
        Utils.log('Subscription manager initialized');
    },

    /**
     * Configura seleção de planos
     */
    setupPlanSelection: () => {
        const planCards = document.querySelectorAll('.plan-card');
        const planButtons = document.querySelectorAll('.btn-plan, [data-plan-select]');
        
        planCards.forEach(card => {
            EventManager.on(card, 'click', (e) => {
                // Evita disparar quando clica no botão
                if (e.target.closest('.btn-plan')) return;
                
                this.selectPlan(card);
            });
        });
        
        planButtons.forEach(button => {
            EventManager.on(button, 'click', (e) => {
                const planId = button.getAttribute('data-plan') || 
                              button.closest('.plan-card')?.getAttribute('data-plan') ||
                              'premium';
                
                this.showSubscriptionModal(planId);
            });
        });
    },

    /**
     * Seleciona um plano
     */
    selectPlan: (planCard) => {
        // Remove seleção anterior
        document.querySelectorAll('.plan-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Adiciona seleção atual
        planCard.classList.add('selected');
        
        // Anima seleção
        planCard.style.animation = 'none';
        setTimeout(() => {
            planCard.style.animation = 'pulse 0.5s ease';
        }, 10);
        
        const planName = planCard.querySelector('.plan-name')?.textContent || 'Plano';
        Utils.log(`Plan selected: ${planName}`);
    },

    /**
     * Mostra modal de assinatura
     */
    showSubscriptionModal: (planId) => {
        // Cria modal dinamicamente
        const modal = document.createElement('div');
        modal.className = 'subscription-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close">&times;</button>
                <h3>Assinar ${this.getPlanName(planId)}</h3>
                <div class="modal-body">
                    <p>Você está prestes a assinar o plano <strong>${this.getPlanName(planId)}</strong>.</p>
                    <p>Valor: <strong>${this.getPlanPrice(planId)}</strong></p>
                    
                    <form class="payment-form">
                        <div class="form-group">
                            <label for="card-number">Número do Cartão</label>
                            <input type="text" id="card-number" placeholder="1234 5678 9012 3456" maxlength="19">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="card-expiry">Validade</label>
                                <input type="text" id="card-expiry" placeholder="MM/AA" maxlength="5">
                            </div>
                            <div class="form-group">
                                <label for="card-cvv">CVV</label>
                                <input type="text" id="card-cvv" placeholder="123" maxlength="3">
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label for="card-name">Nome no Cartão</label>
                            <input type="text" id="card-name" placeholder="Nome completo">
                        </div>
                        
                        <button type="submit" class="btn-primary">Confirmar Assinatura</button>
                    </form>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Configura eventos do modal
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');
        const form = modal.querySelector('.payment-form');
        
        const closeModal = () => {
            modal.classList.add('closing');
            setTimeout(() => {
                modal.remove();
            }, 300);
        };
        
        EventManager.on(closeBtn, 'click', closeModal);
        EventManager.on(overlay, 'click', closeModal);
        
        EventManager.on(form, 'submit', (e) => {
            Utils.preventAndStop(e);
            this.processPayment(planId, form);
        });
        
        // Fecha modal com ESC
        EventManager.on(document, 'keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        });
        
        // Anima entrada
        setTimeout(() => {
            modal.classList.add('open');
        }, 10);
        
        Utils.log(`Subscription modal shown for plan: ${planId}`);
    },

    /**
     * Processa pagamento simulado
     */
    processPayment: async (planId, form) => {
        const submitBtn = form.querySelector('[type="submit"]');
        const originalText = submitBtn.textContent;
        
        // Mostra loading
        submitBtn.textContent = 'Processando...';
        submitBtn.disabled = true;
        
        try {
            // Simula processamento
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Simula sucesso (80% chance)
            if (Math.random() > 0.2) {
                this.showPaymentSuccess(planId);
            } else {
                throw new Error('Pagamento recusado');
            }
            
        } catch (error) {
            this.showPaymentError(error.message);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    },

    /**
     * Mostra sucesso no pagamento
     */
    showPaymentSuccess: (planId) => {
        const modal = document.querySelector('.subscription-modal');
        if (!modal) return;
        
        const modalContent = modal.querySelector('.modal-content');
        modalContent.innerHTML = `
            <button class="modal-close">&times;</button>
            <div class="success-content">
                <i class="fas fa-check-circle"></i>
                <h3>Assinatura Confirmada!</h3>
                <p>Seu plano <strong>${this.getPlanName(planId)}</strong> foi ativado com sucesso.</p>
                <p>Bem-vindo(a) à TVLINK!</p>
                <button class="btn-primary close-success">Começar a Usar</button>
            </div>
        `;
        
        const closeBtn = modal.querySelector('.modal-close');
        const actionBtn = modal.querySelector('.close-success');
        
        EventManager.on(closeBtn, 'click', () => modal.remove());
        EventManager.on(actionBtn, 'click', () => {
            modal.remove();
            // Redireciona para dashboard (simulado)
            setTimeout(() => {
                alert('Redirecionando para sua área de membros...');
            }, 300);
        });
        
        Utils.log(`Payment successful for plan: ${planId}`);
    },

    /**
     * Mostra erro no pagamento
     */
    showPaymentError: (message) => {
        const form = document.querySelector('.payment-form');
        if (!form) return;
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'payment-error';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message || 'Erro ao processar pagamento. Tente novamente.'}</span>
        `;
        
        form.prepend(errorDiv);
        
        // Remove após alguns segundos
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    },

    /**
     * Obtém nome do plano pelo ID
     */
    getPlanName: (planId) => {
        const plans = {
            'basic': 'Básico',
            'premium': 'Premium',
            'ultra': 'Ultra',
            'basic-pro': 'Básico Pro',
            'premium-pro': 'Premium Pro',
            'ultra-pro': 'Ultra Pro'
        };
        
        return plans[planId] || 'Plano Premium';
    },

    /**
     * Obtém preço do plano pelo ID
     */
    getPlanPrice: (planId) => {
        const prices = {
            'basic': 'R$ 19,90/mês',
            'premium': 'R$ 39,90/mês',
            'ultra': 'R$ 59,90/mês',
            'basic-pro': 'R$ 29,90/mês',
            'premium-pro': 'R$ 49,90/mês',
            'ultra-pro': 'R$ 79,90/mês'
        };
        
        return prices[planId] || 'R$ 39,90/mês';
    },

    /**
     * Configura simulação de pagamento
     */
    setupPaymentSimulation: () => {
        // Formatação de campos de cartão
        const cardNumberInputs = document.querySelectorAll('input[type="text"][id*="card"]');
        
        cardNumberInputs.forEach(input => {
            EventManager.on(input, 'input', (e) => {
                this.formatCardField(e.target);
            });
        });
    },

    /**
     * Formata campo de cartão
     */
    formatCardField: (input) => {
        let value = input.value.replace(/\D/g, '');
        
        if (input.id.includes('number')) {
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            value = value.substring(0, 19);
        } else if (input.id.includes('expiry')) {
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            value = value.substring(0, 5);
        } else if (input.id.includes('cvv')) {
            value = value.substring(0, 3);
        }
        
        input.value = value;
    },

    /**
     * Configura comparação de planos
     */
    setupPlanComparison: () => {
        const compareToggle = document.querySelector('[data-compare-toggle]');
        if (!compareToggle) return;
        
        EventManager.on(compareToggle, 'click', () => {
            document.querySelectorAll('.plan-card').forEach(card => {
                card.classList.toggle('compare-mode');
            });
            
            // Mostra/oculta detalhes de comparação
            document.querySelectorAll('.plan-features li').forEach(item => {
                item.classList.toggle('show-detail');
            });
        });
    },
};

// ===== GERENCIAMENTO DE UI =====
const UIManager = {
    /**
     * Inicializa componentes de UI
     */
    init: () => {
        this.setupThemeToggle();
        this.setupTooltips();
        this.setupModals();
        this.setupToasts();
        this.setupLoadingStates();
        
        Utils.log('UI manager initialized');
    },

    /**
     * Configura toggle de tema
     */
    setupThemeToggle: () => {
        const themeToggle = document.querySelector('[data-theme-toggle]');
        if (!themeToggle) return;
        
        // Verifica preferência salva
        const savedTheme = localStorage.getItem('tvlink-theme') || 'dark';
        this.setTheme(savedTheme);
        
        EventManager.on(themeToggle, 'click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            this.setTheme(newTheme);
            localStorage.setItem('tvlink-theme', newTheme);
        });
    },

    /**
     * Define tema da aplicação
     */
    setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        
        // Atualiza ícone do toggle
        const themeToggle = document.querySelector('[data-theme-toggle]');
        if (themeToggle) {
            const icon = theme === 'dark' ? 'fa-sun' : 'fa-moon';
            themeToggle.innerHTML = `<i class="fas ${icon}"></i>`;
        }
        
        Utils.log(`Theme changed to: ${theme}`);
    },

    /**
     * Configura tooltips
     */
    setupTooltips: () => {
        const tooltipElements = document.querySelectorAll('[data-tooltip]');
        
        tooltipElements.forEach(element => {
            const tooltipText = element.getAttribute('data-tooltip');
            
            EventManager.on(element, 'mouseenter', (e) => {
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = tooltipText;
                
                document.body.appendChild(tooltip);
                
                // Posiciona tooltip
                const rect = element.getBoundingClientRect();
                tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
                tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
                
                element._tooltip = tooltip;
            });
            
            EventManager.on(element, 'mouseleave', () => {
                if (element._tooltip) {
                    element._tooltip.remove();
                    delete element._tooltip;
                }
            });
        });
    },

    /**
     * Configura modais
     */
    setupModals: () => {
        const modalTriggers = document.querySelectorAll('[data-modal]');
        
        modalTriggers.forEach(trigger => {
            EventManager.on(trigger, 'click', () => {
                const modalId = trigger.getAttribute('data-modal');
                this.openModal(modalId);
            });
        });
        
        // Fecha modais com ESC
        EventManager.on(document, 'keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    },

    /**
     * Abre um modal
     */
    openModal: (modalId) => {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        
        // Configura botão de fechar
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            EventManager.on(closeBtn, 'click', () => this.closeModal(modal));
        }
        
        // Fecha ao clicar no overlay
        const overlay = modal.querySelector('.modal-overlay');
        if (overlay) {
            EventManager.on(overlay, 'click', () => this.closeModal(modal));
        }
        
        Utils.log(`Modal opened: ${modalId}`);
    },

    /**
     * Fecha um modal
     */
    closeModal: (modal) => {
        modal.classList.remove('open');
        document.body.style.overflow = '';
        
        setTimeout(() => {
            modal.classList.add('closing');
            setTimeout(() => {
                modal.classList.remove('closing');
            }, 300);
        }, 10);
        
        Utils.log(`Modal closed`);
    },

    /**
     * Fecha todos os modais
     */
    closeAllModals: () => {
        document.querySelectorAll('.modal.open').forEach(modal => {
            this.closeModal(modal);
        });
    },

    /**
     * Configura toasts/notificações
     */
    setupToasts: () => {
        // Função global para mostrar toasts
        window.showToast = (message, type = 'info', duration = 5000) => {
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.innerHTML = `
                <div class="toast-content">
                    <i class="fas fa-${this.getToastIcon(type)}"></i>
                    <span>${message}</span>
                </div>
                <button class="toast-close">&times;</button>
            `;
            
            document.body.appendChild(toast);
            
            // Anima entrada
            setTimeout(() => {
                toast.classList.add('show');
            }, 10);
            
            // Configura fechamento
            const closeBtn = toast.querySelector('.toast-close');
            EventManager.on(closeBtn, 'click', () => {
                this.removeToast(toast);
            });
            
            // Remove automaticamente
            setTimeout(() => {
                this.removeToast(toast);
            }, duration);
            
            Utils.log(`Toast shown: ${type} - ${message}`);
        };
    },

    /**
     * Obtém ícone para toast
     */
    getToastIcon: (type) => {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        
        return icons[type] || 'info-circle';
    },

    /**
     * Remove toast
     */
    removeToast: (toast) => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    },

    /**
     * Configura estados de loading
     */
    setupLoadingStates: () => {
        // Intercepta clicks em botões com data-loading
        document.addEventListener('click', (e) => {
            const button = e.target.closest('[data-loading]');
            if (button && !button.disabled) {
                this.showButtonLoading(button);
            }
        });
    },

    /**
     * Mostra loading em botão
     */
    showButtonLoading: (button) => {
        const originalText = button.innerHTML;
        const loadingText = button.getAttribute('data-loading-text') || 'Processando...';
        
        button.innerHTML = `
            <span class="loading-spinner"></span>
            ${loadingText}
        `;
        button.disabled = true;
        
        // Restaura após 3 segundos (simulação)
        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 3000);
    },
};

// ===== INICIALIZAÇÃO DA APLICAÇÃO =====
const App = {
    /**
     * Inicializa a aplicação
     */
    init: () => {
        Utils.log('Initializing TVLINK application...');
        
        // Atualiza estado do dispositivo
        this.updateDeviceState();
        
        // Inicializa módulos
        NavigationManager.init();
        AnimationManager.init();
        FormManager.init();
        SubscriptionManager.init();
        UIManager.init();
        
        // Configura eventos globais
        this.setupGlobalEvents();
        
        // Inicializa componentes após DOM carregado
        this.initComponents();
        
        // Mostra mensagem de boas-vindas
        setTimeout(() => {
            this.showWelcomeMessage();
        }, 1000);
        
        Utils.log('TVLINK application initialized successfully');
    },

    /**
     * Atualiza estado do dispositivo
     */
    updateDeviceState: () => {
        AppState.isMobile = window.innerWidth < CONFIG.mobileBreakpoint;
        AppState.isTablet = window.innerWidth < CONFIG.tabletBreakpoint && window.innerWidth >= CONFIG.mobileBreakpoint;
        AppState.isDesktop = window.innerWidth >= CONFIG.tabletBreakpoint;
        
        // Adiciona classe no body para CSS
        document.body.classList.remove('is-mobile', 'is-tablet', 'is-desktop');
        if (AppState.isMobile) {
            document.body.classList.add('is-mobile');
        } else if (AppState.isTablet) {
            document.body.classList.add('is-tablet');
        } else {
            document.body.classList.add('is-desktop');
        }
        
        Utils.log(`Device state updated: ${Utils.detectDevice()}`);
    },

    /**
     * Configura eventos globais
     */
    setupGlobalEvents: () => {
        // Atualiza estado do dispositivo no resize
        EventManager.on(window, 'resize', Utils.debounce(() => {
            this.updateDeviceState();
        }, 250));
        
        // Atualiza header no scroll
        NavigationManager.updateHeaderOnScroll();
        
        // Previne comportamento padrão de formulários vazios
        EventManager.on(document, 'submit', (e) => {
            if (e.target.tagName === 'FORM' && !e.target.checkValidity()) {
                Utils.preventAndStop(e);
            }
        });
        
        // Melhora acessibilidade do foco
        EventManager.on(document, 'keyup', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('user-is-tabbing');
            }
        });
        
        EventManager.on(document, 'mousedown', () => {
            document.body.classList.remove('user-is-tabbing');
        });
    },

    /**
     * Inicializa componentes específicos
     */
    initComponents: () => {
        // Contadores animados
        if (document.querySelector('.counter')) {
            AnimationManager.animateCounters();
        }
        
        // Carrosséis (se existirem)
        this.initCarousels();
        
        // Accordions (se existirem)
        this.initAccordions();
        
        // Tabs (se existirem)
        this.initTabs();
        
        // Lazy loading de imagens
        this.initLazyLoading();
    },

    /**
     * Inicializa carrosséis
     */
    initCarousels: () => {
        const carousels = document.querySelectorAll('.carousel');
        
        carousels.forEach((carousel, index) => {
            const slides = carousel.querySelectorAll('.carousel-slide');
            const prevBtn = carousel.querySelector('.carousel-prev');
            const nextBtn = carousel.querySelector('.carousel-next');
            const dots = carousel.querySelectorAll('.carousel-dot');
            
            let currentSlide = 0;
            
            const showSlide = (n) => {
                slides.forEach(slide => slide.classList.remove('active'));
                dots.forEach(dot => dot.classList.remove('active'));
                
                currentSlide = (n + slides.length) % slides.length;
                slides[currentSlide].classList.add('active');
                dots[currentSlide].classList.add('active');
            };
            
            if (prevBtn) {
                EventManager.on(prevBtn, 'click', () => showSlide(currentSlide - 1));
            }
            
            if (nextBtn) {
                EventManager.on(nextBtn, 'click', () => showSlide(currentSlide + 1));
            }
            
            dots.forEach((dot, i) => {
                EventManager.on(dot, 'click', () => showSlide(i));
            });
            
            // Auto-rotate (se habilitado)
            if (carousel.hasAttribute('data-autoplay')) {
                const interval = parseInt(carousel.getAttribute('data-interval') || 5000);
                setInterval(() => showSlide(currentSlide + 1), interval);
            }
        });
    },

    /**
     * Inicializa accordions
     */
    initAccordions: () => {
        const accordions = document.querySelectorAll('.accordion-item');
        
        accordions.forEach(item => {
            const header = item.querySelector('.accordion-header');
            const content = item.querySelector('.accordion-content');
            
            if (!header || !content) return;
            
            EventManager.on(header, 'click', () => {
                const isOpen = item.classList.contains('active');
                
                // Fecha outros
                accordions.forEach(other => {
                    if (other !== item) {
                        other.classList.remove('active');
                        other.querySelector('.accordion-content').style.maxHeight = null;
                    }
                });
                
                // Alterna atual
                if (!isOpen) {
                    item.classList.add('active');
                    content.style.maxHeight = content.scrollHeight + 'px';
                } else {
                    item.classList.remove('active');
                    content.style.maxHeight = null;
                }
            });
        });
    },

    /**
     * Inicializa tabs
     */
    initTabs: () => {
        const tabContainers = document.querySelectorAll('.tabs');
        
        tabContainers.forEach(container => {
            const tabs = container.querySelectorAll('.tab');
            const contents = container.querySelectorAll('.tab-content');
            
            tabs.forEach(tab => {
                EventManager.on(tab, 'click', () => {
                    const tabId = tab.getAttribute('data-tab');
                    
                    // Ativa tab
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    
                    // Mostra conteúdo
                    contents.forEach(content => {
                        content.classList.remove('active');
                        if (content.id === tabId) {
                            content.classList.add('active');
                        }
                    });
                });
            });
        });
    },

    /**
     * Inicializa lazy loading
     */
    initLazyLoading: () => {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.getAttribute('data-src');
                        img.classList.add('loaded');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            lazyImages.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback para navegadores antigos
            lazyImages.forEach(img => {
                img.src = img.getAttribute('data-src');
            });
        }
    },

    /**
     * Mostra mensagem de boas-vindas
     */
    showWelcomeMessage: () => {
        // Verifica se é a primeira visita
        const hasVisited = localStorage.getItem('tvlink-has-visited');
        
        if (!hasVisited) {
            window.showToast('Bem-vindo à TVLINK - Plataforma Digital do Futuro!', 'success', 8000);
            localStorage.setItem('tvlink-has-visited', 'true');
        }
    },

    /**
     * Limpa recursos da aplicação
     */
    cleanup: () => {
        EventManager.cleanup();
        Utils.log('Application cleaned up');
    },
};

// ===== INICIALIZAÇÃO QUANDO O DOM ESTÁ PRONTO =====
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// ===== LIMPEZA QUANDO A PÁGINA É DESCARREGADA =====
window.addEventListener('beforeunload', () => {
    App.cleanup();
});

// ===== EXPORT PARA USO EM MÓDULOS (se necessário) =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        App,
        Utils,
        EventManager,
        AnimationManager,
        NavigationManager,
        FormManager,
        SubscriptionManager,
        UIManager,
        CONFIG,
        AppState
    };
}

// ===== FUNÇÕES GLOBAIS DE DEPURAÇÃO =====
if (CONFIG.debug) {
    // Expose utilities for debugging
    window.tvlinkDebug = {
        state: AppState,
        config: CONFIG,
        utils: Utils,
        reloadAnimations: () => AnimationManager.init(),
        showToast: window.showToast,
        log: Utils.log
    };
    
    console.log('TVLINK debug mode enabled. Use window.tvlinkDebug for debugging.');
}