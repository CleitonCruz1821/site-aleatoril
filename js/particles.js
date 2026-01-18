/**
 * TVLINK - Particles Configuration and Management
 * @description: Configuração e gerenciamento de partículas para efeito de fundo futurista
 * @version: 1.0.0
 * @author: TVLINK Team
 */

// ===== CONFIGURAÇÃO DAS PARTÍCULAS =====
const PARTICLES_CONFIG = {
    // Configurações gerais
    enabled: true,
    density: 'medium', // 'low', 'medium', 'high'
    theme: 'tvlink', // 'tvlink', 'cyberpunk', 'nebula', 'circuit'
    interactivity: true,
    performanceMode: 'auto', // 'auto', 'high', 'low'
    
    // Estilo visual
    colors: {
        tvlink: ['#ff00ff', '#00ffff', '#ffff00', '#ff0080', '#00ff80'],
        cyberpunk: ['#ff00ff', '#00ffff', '#ffaa00', '#ff0066', '#00ffcc'],
        nebula: ['#8a2be2', '#00bfff', '#ff1493', '#7cfc00', '#ffd700'],
        circuit: ['#00ff00', '#00ffff', '#ffff00', '#ff00ff', '#ffffff']
    },
    
    // Efeitos especiais
    effects: {
        glow: true,
        trails: false,
        pulse: true,
        connectOnHover: true
    }
};

// ===== GERENCIADOR DE PARTÍCULAS =====
const ParticlesManager = {
    // Estado interno
    particlesInstance: null,
    isInitialized: false,
    currentTheme: PARTICLES_CONFIG.theme,
    
    /**
     * Inicializa as partículas
     */
    init: () => {
        if (!PARTICLES_CONFIG.enabled) {
            console.log('[Particles] Desabilitado por configuração');
            return;
        }
        
        // Verifica se particles.js está carregado
        if (typeof particlesJS === 'undefined') {
            console.error('[Particles] Biblioteca particles.js não encontrada');
            return;
        }
        
        // Verifica se o container existe
        const container = document.getElementById('particles-js');
        if (!container) {
            console.error('[Particles] Container #particles-js não encontrado');
            return;
        }
        
        try {
            // Configura com base no tema atual
            const config = ParticlesManager.getThemeConfig(PARTICLES_CONFIG.theme);
            
            // Inicializa partículas
            ParticlesManager.particlesInstance = particlesJS('particles-js', config);
            ParticlesManager.isInitialized = true;
            
            // Aplica estilos adicionais
            ParticlesManager.applyCustomStyles();
            
            // Configura interatividade adicional
            if (PARTICLES_CONFIG.interactivity) {
                ParticlesManager.setupInteractivity();
            }
            
            console.log('[Particles] Inicializado com sucesso - Tema:', PARTICLES_CONFIG.theme);
            
        } catch (error) {
            console.error('[Particles] Erro na inicialização:', error);
        }
    },
    
    /**
     * Obtém configuração baseada no tema
     */
    getThemeConfig: (theme) => {
        const baseConfig = {
            particles: {
                number: {
                    value: ParticlesManager.getParticleCount(),
                    density: {
                        enable: true,
                        value_area: 800
                    }
                },
                color: {
                    value: PARTICLES_CONFIG.colors[theme] || PARTICLES_CONFIG.colors.tvlink
                },
                shape: {
                    type: ParticlesManager.getShapeType(theme),
                    stroke: {
                        width: 0,
                        color: '#000000'
                    },
                    polygon: {
                        nb_sides: 5
                    },
                    image: {
                        src: '',
                        width: 100,
                        height: 100
                    }
                },
                opacity: {
                    value: ParticlesManager.getOpacity(theme),
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        opacity_min: 0.1,
                        sync: false
                    }
                },
                size: {
                    value: ParticlesManager.getSize(theme),
                    random: true,
                    anim: {
                        enable: true,
                        speed: 2,
                        size_min: 0.1,
                        sync: false
                    }
                },
                line_linked: {
                    enable: ParticlesManager.hasConnections(theme),
                    distance: 150,
                    color: ParticlesManager.getConnectionColor(theme),
                    opacity: 0.4,
                    width: 1,
                    shadow: {
                        enable: PARTICLES_CONFIG.effects.glow,
                        blur: 5,
                        color: PARTICLES_CONFIG.colors[theme]?.[0] || '#ff00ff'
                    }
                },
                move: {
                    enable: true,
                    speed: ParticlesManager.getSpeed(theme),
                    direction: 'none',
                    random: true,
                    straight: false,
                    out_mode: 'out',
                    bounce: false,
                    attract: {
                        enable: false,
                        rotateX: 600,
                        rotateY: 1200
                    }
                }
            },
            interactivity: {
                detect_on: 'canvas',
                events: {
                    onhover: {
                        enable: PARTICLES_CONFIG.interactivity,
                        mode: PARTICLES_CONFIG.effects.connectOnHover ? 'grab' : 'repulse'
                    },
                    onclick: {
                        enable: PARTICLES_CONFIG.interactivity,
                        mode: 'push'
                    },
                    resize: true
                },
                modes: {
                    grab: {
                        distance: 200,
                        line_linked: {
                            opacity: 0.8
                        }
                    },
                    bubble: {
                        distance: 400,
                        size: 40,
                        duration: 2,
                        opacity: 0.8,
                        speed: 3
                    },
                    repulse: {
                        distance: 100,
                        duration: 0.4
                    },
                    push: {
                        particles_nb: 4
                    },
                    remove: {
                        particles_nb: 2
                    }
                }
            },
            retina_detect: true
        };
        
        return baseConfig;
    },
    
    /**
     * Obtém contagem de partículas baseada na densidade
     */
    getParticleCount: () => {
        const densityMap = {
            'low': 30,
            'medium': 80,
            'high': 150
        };
        
        // Ajusta baseado no desempenho
        if (PARTICLES_CONFIG.performanceMode === 'low') {
            return Math.round(densityMap[PARTICLES_CONFIG.density] * 0.5);
        } else if (PARTICLES_CONFIG.performanceMode === 'high') {
            return Math.round(densityMap[PARTICLES_CONFIG.density] * 1.5);
        }
        
        // Modo auto: ajusta baseado no tamanho da tela
        const screenArea = window.innerWidth * window.innerHeight;
        const baseCount = densityMap[PARTICLES_CONFIG.density] || 80;
        const adjustedCount = Math.round((screenArea / (1920 * 1080)) * baseCount);
        
        return Math.max(30, Math.min(adjustedCount, 200));
    },
    
    /**
     * Obtém tipo de forma baseado no tema
     */
    getShapeType: (theme) => {
        const shapeMap = {
            'tvlink': 'circle',
            'cyberpunk': 'triangle',
            'nebula': 'circle',
            'circuit': 'edge'
        };
        
        return shapeMap[theme] || 'circle';
    },
    
    /**
     * Obtém opacidade baseada no tema
     */
    getOpacity: (theme) => {
        const opacityMap = {
            'tvlink': 0.7,
            'cyberpunk': 0.8,
            'nebula': 0.5,
            'circuit': 0.9
        };
        
        return opacityMap[theme] || 0.7;
    },
    
    /**
     * Obtém tamanho baseado no tema
     */
    getSize: (theme) => {
        const sizeMap = {
            'tvlink': 3,
            'cyberpunk': 4,
            'nebula': 5,
            'circuit': 2
        };
        
        return sizeMap[theme] || 3;
    },
    
    /**
     * Verifica se o tema tem conexões
     */
    hasConnections: (theme) => {
        return theme !== 'nebula';
    },
    
    /**
     * Obtém cor das conexões
     */
    getConnectionColor: (theme) => {
        const colorMap = {
            'tvlink': '#ff00ff',
            'cyberpunk': '#00ffff',
            'nebula': '#8a2be2',
            'circuit': '#00ff00'
        };
        
        return colorMap[theme] || '#ff00ff';
    },
    
    /**
     * Obtém velocidade baseada no tema
     */
    getSpeed: (theme) => {
        const speedMap = {
            'tvlink': 3,
            'cyberpunk': 4,
            'nebula': 2,
            'circuit': 1
        };
        
        return speedMap[theme] || 3;
    },
    
    /**
     * Aplica estilos CSS personalizados
     */
    applyCustomStyles: () => {
        const container = document.getElementById('particles-js');
        if (!container) return;
        
        // Estilos base
        Object.assign(container.style, {
            position: 'fixed',
            width: '100%',
            height: '100%',
            top: '0',
            left: '0',
            zIndex: '-1',
            pointerEvents: 'none'
        });
        
        // Efeito de brilho
        if (PARTICLES_CONFIG.effects.glow) {
            const glowStyle = document.createElement('style');
            glowStyle.textContent = `
                #particles-js canvas {
                    filter: ${PARTICLES_CONFIG.theme === 'cyberpunk' ? 
                        'drop-shadow(0 0 10px rgba(255, 0, 255, 0.3))' : 
                        'drop-shadow(0 0 5px rgba(0, 255, 255, 0.2))'};
                }
                
                @keyframes particlePulse {
                    0%, 100% { opacity: 0.7; }
                    50% { opacity: 1; }
                }
                
                .particle-pulse {
                    animation: particlePulse 2s ease-in-out infinite;
                }
            `;
            document.head.appendChild(glowStyle);
        }
        
        // Efeito de trilhas (se habilitado)
        if (PARTICLES_CONFIG.effects.trails) {
            const trailStyle = document.createElement('style');
            trailStyle.textContent = `
                #particles-js canvas {
                    background: linear-gradient(
                        to bottom,
                        transparent 0%,
                        rgba(0, 0, 0, 0.1) 100%
                    );
                }
            `;
            document.head.appendChild(trailStyle);
        }
    },
    
    /**
     * Configura interatividade adicional
     */
    setupInteractivity: () => {
        const container = document.getElementById('particles-js');
        if (!container) return;
        
        // Efeito de clique explosivo
        container.addEventListener('click', (e) => {
            ParticlesManager.createExplosion(e.clientX, e.clientY);
        });
        
        // Efeito de rastro do mouse
        if (PARTICLES_CONFIG.effects.trails) {
            let mouseX = 0;
            let mouseY = 0;
            let trailTimeout;
            
            document.addEventListener('mousemove', (e) => {
                mouseX = e.clientX;
                mouseY = e.clientY;
                
                clearTimeout(trailTimeout);
                
                if (Math.random() > 0.7) { // 30% chance de criar partícula no rastro
                    ParticlesManager.createTrailParticle(mouseX, mouseY);
                }
                
                // Limpa após movimento
                trailTimeout = setTimeout(() => {
                    // Efeito de dissipação
                }, 100);
            });
        }
        
        // Efeito de pulso periódico
        if (PARTICLES_CONFIG.effects.pulse) {
            setInterval(() => {
                if (Math.random() > 0.5) {
                    ParticlesManager.createPulseEffect();
                }
            }, 3000);
        }
    },
    
    /**
     * Cria efeito explosivo no clique
     */
    createExplosion: (x, y) => {
        if (!ParticlesManager.particlesInstance || !ParticlesManager.particlesInstance.pJSDom) return;
        
        const pJS = ParticlesManager.particlesInstance.pJSDom[0].pJS;
        const particleCount = 10;
        
        for (let i = 0; i < particleCount; i++) {
            setTimeout(() => {
                pJS.particles.array.push(
                    pJS.fn.modes.pushParticles(1, {
                        x: x / window.innerWidth * 100,
                        y: y / window.innerHeight * 100
                    }, true)
                );
            }, i * 30);
        }
        
        // Efeito visual adicional
        ParticlesManager.createRippleEffect(x, y);
    },
    
    /**
     * Cria efeito de ondulação
     */
    createRippleEffect: (x, y) => {
        const ripple = document.createElement('div');
        ripple.className = 'particle-ripple';
        Object.assign(ripple.style, {
            position: 'fixed',
            left: `${x}px`,
            top: `${y}px`,
            width: '0',
            height: '0',
            border: `2px solid ${PARTICLES_CONFIG.colors[PARTICLES_CONFIG.theme]?.[0] || '#ff00ff'}`,
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: '-1',
            opacity: '0.8'
        });
        
        document.body.appendChild(ripple);
        
        // Animação
        const animation = ripple.animate([
            { 
                width: '0', 
                height: '0',
                opacity: 0.8
            },
            { 
                width: '200px', 
                height: '200px',
                opacity: 0
            }
        ], {
            duration: 1000,
            easing: 'ease-out'
        });
        
        animation.onfinish = () => ripple.remove();
    },
    
    /**
     * Cria partícula no rastro do mouse
     */
    createTrailParticle: (x, y) => {
        if (!ParticlesManager.particlesInstance || !ParticlesManager.particlesInstance.pJSDom) return;
        
        const pJS = ParticlesManager.particlesInstance.pJSDom[0].pJS;
        
        // Cria uma partícula especial no rastro
        const trailParticle = pJS.fn.modes.pushParticles(1, {
            x: x / window.innerWidth * 100,
            y: y / window.innerHeight * 100
        }, true);
        
        if (trailParticle && trailParticle[0]) {
            // Configurações especiais para partícula de rastro
            const particle = trailParticle[0];
            particle.size.value = 2;
            particle.opacity.value = 0.3;
            particle.color.value = PARTICLES_CONFIG.colors[PARTICLES_CONFIG.theme]?.[1] || '#00ffff';
            particle.move.speed = 1;
            
            // Remove mais rapidamente
            setTimeout(() => {
                const index = pJS.particles.array.indexOf(particle);
                if (index > -1) {
                    pJS.particles.array.splice(index, 1);
                }
            }, 1000);
        }
    },
    
    /**
     * Cria efeito de pulso periódico
     */
    createPulseEffect: () => {
        const container = document.getElementById('particles-js');
        if (!container) return;
        
        // Adiciona classe de pulso temporariamente
        container.classList.add('particle-pulse');
        
        setTimeout(() => {
            container.classList.remove('particle-pulse');
        }, 2000);
    },
    
    /**
     * Altera o tema das partículas
     */
    changeTheme: (theme) => {
        if (!PARTICLES_CONFIG.colors[theme]) {
            console.error('[Particles] Tema não encontrado:', theme);
            return;
        }
        
        PARTICLES_CONFIG.theme = theme;
        
        if (ParticlesManager.isInitialized) {
            // Destrói instância atual
            ParticlesManager.destroy();
            
            // Recria com novo tema
            setTimeout(() => {
                ParticlesManager.init();
            }, 100);
        }
        
        console.log('[Particles] Tema alterado para:', theme);
    },
    
    /**
     * Atualiza densidade das partículas
     */
    setDensity: (density) => {
        if (!['low', 'medium', 'high'].includes(density)) {
            console.error('[Particles] Densidade inválida:', density);
            return;
        }
        
        PARTICLES_CONFIG.density = density;
        
        if (ParticlesManager.isInitialized) {
            ParticlesManager.reload();
        }
        
        console.log('[Particles] Densidade alterada para:', density);
    },
    
    /**
     * Ativa/desativa interatividade
     */
    setInteractivity: (enabled) => {
        PARTICLES_CONFIG.interactivity = enabled;
        
        if (ParticlesManager.isInitialized) {
            ParticlesManager.reload();
        }
        
        console.log('[Particles] Interatividade:', enabled ? 'ativada' : 'desativada');
    },
    
    /**
     * Ativa/desativa efeitos especiais
     */
    setEffect: (effect, enabled) => {
        if (PARTICLES_CONFIG.effects.hasOwnProperty(effect)) {
            PARTICLES_CONFIG.effects[effect] = enabled;
            
            if (ParticlesManager.isInitialized && effect === 'glow') {
                ParticlesManager.applyCustomStyles();
            }
            
            console.log(`[Particles] Efeito ${effect}:`, enabled ? 'ativado' : 'desativado');
        }
    },
    
    /**
     * Recarrega as partículas com configuração atual
     */
    reload: () => {
        if (ParticlesManager.isInitialized) {
            ParticlesManager.destroy();
            setTimeout(() => {
                ParticlesManager.init();
            }, 50);
        }
    },
    
    /**
     * Destrói as partículas
     */
    destroy: () => {
        if (ParticlesManager.particlesInstance && ParticlesManager.particlesInstance.pJSDom) {
            try {
                ParticlesManager.particlesInstance.pJSDom[0].pJS.fn.vendors.destroypJS();
                ParticlesManager.particlesInstance = null;
                ParticlesManager.isInitialized = false;
                
                // Limpa container
                const container = document.getElementById('particles-js');
                if (container) {
                    container.innerHTML = '';
                }
                
                console.log('[Particles] Destruído com sucesso');
            } catch (error) {
                console.error('[Particles] Erro ao destruir:', error);
            }
        }
    },
    
    /**
     * Pausa animação das partículas
     */
    pause: () => {
        if (ParticlesManager.particlesInstance && ParticlesManager.particlesInstance.pJSDom) {
            ParticlesManager.particlesInstance.pJSDom[0].pJS.fn.pauseAnimation();
            console.log('[Particles] Animação pausada');
        }
    },
    
    /**
     * Retoma animação das partículas
     */
    resume: () => {
        if (ParticlesManager.particlesInstance && ParticlesManager.particlesInstance.pJSDom) {
            ParticlesManager.particlesInstance.pJSDom[0].pJS.fn.resumeAnimation();
            console.log('[Particles] Animação retomada');
        }
    },
    
    /**
     * Obtém estatísticas das partículas
     */
    getStats: () => {
        if (!ParticlesManager.isInitialized || !ParticlesManager.particlesInstance) {
            return { active: false, count: 0 };
        }
        
        try {
            const pJS = ParticlesManager.particlesInstance.pJSDom[0].pJS;
            return {
                active: true,
                count: pJS.particles.array.length,
                theme: PARTICLES_CONFIG.theme,
                density: PARTICLES_CONFIG.density,
                performance: PARTICLES_CONFIG.performanceMode
            };
        } catch (error) {
            return { active: false, error: error.message };
        }
    },
    
    /**
     * Exporta configuração atual
     */
    exportConfig: () => {
        return {
            ...PARTICLES_CONFIG,
            initialized: ParticlesManager.isInitialized,
            stats: ParticlesManager.getStats()
        };
    },
    
    /**
     * Importa configuração
     */
    importConfig: (config) => {
        Object.assign(PARTICLES_CONFIG, config);
        
        if (ParticlesManager.isInitialized) {
            ParticlesManager.reload();
        }
        
        console.log('[Particles] Configuração importada');
    }
};

// ===== DETECÇÃO DE PERFORMANCE =====
const PerformanceMonitor = {
    lastCheck: 0,
    checkInterval: 5000, // 5 segundos
    fpsHistory: [],
    
    /**
     * Inicia monitoramento de performance
     */
    init: () => {
        if (PARTICLES_CONFIG.performanceMode === 'auto') {
            PerformanceMonitor.startMonitoring();
        }
    },
    
    /**
     * Inicia monitoramento
     */
    startMonitoring: () => {
        // Verifica FPS periodicamente
        setInterval(() => {
            PerformanceMonitor.checkPerformance();
        }, PerformanceMonitor.checkInterval);
        
        // Verifica inicialmente
        PerformanceMonitor.checkPerformance();
    },
    
    /**
     * Verifica performance e ajusta configurações
     */
    checkPerformance: () => {
        const now = Date.now();
        if (now - PerformanceMonitor.lastCheck < PerformanceMonitor.checkInterval) {
            return;
        }
        
        PerformanceMonitor.lastCheck = now;
        
        // Mede FPS (simplificado)
        const fps = PerformanceMonitor.estimateFPS();
        PerformanceMonitor.fpsHistory.push(fps);
        
        // Mantém histórico limitado
        if (PerformanceMonitor.fpsHistory.length > 10) {
            PerformanceMonitor.fpsHistory.shift();
        }
        
        // Calcula FPS médio
        const avgFPS = PerformanceMonitor.fpsHistory.reduce((a, b) => a + b, 0) / PerformanceMonitor.fpsHistory.length;
        
        // Ajusta configurações baseado no FPS
        if (avgFPS < 30) {
            // Performance baixa
            PARTICLES_CONFIG.performanceMode = 'low';
            console.log('[Particles] Performance baixa detectada, ajustando para modo otimizado');
        } else if (avgFPS > 50) {
            // Performance alta
            PARTICLES_CONFIG.performanceMode = 'high';
        } else {
            // Performance média
            PARTICLES_CONFIG.performanceMode = 'medium';
        }
        
        // Aplica ajustes se necessário
        if (ParticlesManager.isInitialized) {
            ParticlesManager.reload();
        }
    },
    
    /**
     * Estima FPS atual
     */
    estimateFPS: () => {
        let fps = 60; // Valor padrão
        
        // Tenta medir FPS real
        if (typeof window.requestAnimationFrame === 'function') {
            let lastTime = performance.now();
            let frames = 0;
            
            const measure = (currentTime) => {
                frames++;
                
                if (currentTime > lastTime + 1000) {
                    fps = Math.round((frames * 1000) / (currentTime - lastTime));
                    lastTime = currentTime;
                    frames = 0;
                }
                
                requestAnimationFrame(measure);
            };
            
            requestAnimationFrame(measure);
        }
        
        return fps;
    }
};

// ===== INICIALIZAÇÃO AUTOMÁTICA =====
document.addEventListener('DOMContentLoaded', () => {
    // Aguarda um pouco para não bloquear carregamento
    setTimeout(() => {
        ParticlesManager.init();
        PerformanceMonitor.init();
    }, 500);
});

// ===== EVENTOS DE REDIMENSIONAMENTO =====
window.addEventListener('resize', () => {
    // Recarrega partículas no resize para ajustar densidade
    if (ParticlesManager.isInitialized) {
        setTimeout(() => {
            ParticlesManager.reload();
        }, 250);
    }
});

// ===== VISIBILITY API =====
document.addEventListener('visibilitychange', () => {
    if (ParticlesManager.isInitialized) {
        if (document.hidden) {
            // Pausa quando a página não está visível
            ParticlesManager.pause();
        } else {
            // Retoma quando a página fica visível
            ParticlesManager.resume();
        }
    }
});

// ===== API PÚBLICA =====
window.TVLINKParticles = {
    // Gerenciamento
    init: () => ParticlesManager.init(),
    destroy: () => ParticlesManager.destroy(),
    reload: () => ParticlesManager.reload(),
    pause: () => ParticlesManager.pause(),
    resume: () => ParticlesManager.resume(),
    
    // Configuração
    setTheme: (theme) => ParticlesManager.changeTheme(theme),
    setDensity: (density) => ParticlesManager.setDensity(density),
    setInteractivity: (enabled) => ParticlesManager.setInteractivity(enabled),
    setEffect: (effect, enabled) => ParticlesManager.setEffect(effect, enabled),
    
    // Informações
    getStats: () => ParticlesManager.getStats(),
    getConfig: () => ParticlesManager.exportConfig(),
    setConfig: (config) => ParticlesManager.importConfig(config),
    
    // Controle de performance
    setPerformanceMode: (mode) => {
        if (['auto', 'high', 'low'].includes(mode)) {
            PARTICLES_CONFIG.performanceMode = mode;
            ParticlesManager.reload();
        }
    },
    
    // Efeitos manuais
    createExplosion: (x, y) => ParticlesManager.createExplosion(x, y),
    createPulse: () => ParticlesManager.createPulseEffect(),
    
    // Status
    isEnabled: () => PARTICLES_CONFIG.enabled,
    isInitialized: () => ParticlesManager.isInitialized,
    
    // Temas disponíveis
    themes: Object.keys(PARTICLES_CONFIG.colors),
    
    // Configuração padrão
    defaultConfig: { ...PARTICLES_CONFIG }
};

// ===== INICIALIZAÇÃO POR ATRIBUTO =====
// Permite inicialização via data attributes
document.addEventListener('DOMContentLoaded', () => {
    const particleElements = document.querySelectorAll('[data-particles]');
    
    particleElements.forEach(element => {
        const config = {
            enabled: element.getAttribute('data-particles-enabled') !== 'false',
            theme: element.getAttribute('data-particles-theme') || 'tvlink',
            density: element.getAttribute('data-particles-density') || 'medium'
        };
        
        if (config.enabled) {
            // Aplica configurações personalizadas
            Object.assign(PARTICLES_CONFIG, config);
            
            // Inicializa se for o container principal
            if (element.id === 'particles-js') {
                setTimeout(() => {
                    ParticlesManager.init();
                }, 1000);
            }
        }
    });
});

// ===== ESTILOS DINÂMICOS =====
// Adiciona estilos dinamicamente
const particlesStyles = document.createElement('style');
particlesStyles.textContent = `
    /* Efeito de partículas pulsantes */
    .particle-pulse {
        animation: particlePulse 2s ease-in-out;
    }
    
    @keyframes particlePulse {
        0%, 100% { 
            opacity: 1;
            filter: brightness(1);
        }
        50% { 
            opacity: 0.8;
            filter: brightness(1.5);
        }
    }
    
    /* Efeito de ripple */
    .particle-ripple {
        animation: rippleExpand 1s ease-out forwards;
    }
    
    @keyframes rippleExpand {
        to {
            transform: translate(-50%, -50%) scale(10);
            opacity: 0;
        }
    }
    
    /* Modo performance baixa */
    .particles-low-performance canvas {
        image-rendering: optimizeSpeed;
        image-rendering: -moz-crisp-edges;
        image-rendering: -webkit-optimize-contrast;
        image-rendering: optimize-contrast;
        -ms-interpolation-mode: nearest-neighbor;
    }
    
    /* Estados de interação */
    .particles-interactive {
        cursor: pointer;
    }
    
    .particles-interactive:hover {
        filter: brightness(1.1);
    }
    
    /* Ajustes para dispositivos móveis */
    @media (max-width: 768px) {
        #particles-js {
            opacity: 0.7;
        }
        
        .particle-ripple {
            display: none; /* Desativa ripple em mobile para performance */
        }
    }
    
    /* Ajustes para impressão */
    @media print {
        #particles-js {
            display: none !important;
        }
    }
`;

document.head.appendChild(particlesStyles);

// ===== LOG INICIAL =====
console.log(`
╔══════════════════════════════════════════╗
║      TVLINK Particles System v1.0.0      ║
║         Plataforma Digital do Futuro     ║
╚══════════════════════════════════════════╝
🎮 Use window.TVLINKParticles para controlar
🎨 Temas disponíveis: ${Object.keys(PARTICLES_CONFIG.colors).join(', ')}
⚙️  Configuração: ${PARTICLES_CONFIG.enabled ? 'Ativado' : 'Desativado'}
`);

// ===== EXPORTAÇÃO PARA MÓDULOS =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ParticlesManager,
        PARTICLES_CONFIG,
        PerformanceMonitor,
        TVLINKParticles: window.TVLINKParticles
    };
}