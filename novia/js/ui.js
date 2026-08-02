(function(window) {
    'use strict';

    /**
     * Módulo de interfaz de usuario minimalista.
     * Muestra el progreso de poemas descubiertos y el texto del finale.
     */
    const UI = {
        progressIndicator: null,
        finaleOverlay: null,
        finaleText: null,
        lastDiscoveredCount: 0,
        finaleShown: false,
        progressVisible: false,

        init: function(novia) {
            this.novia = novia;
            this.progressIndicator = document.getElementById('progress-indicator');
            this.finaleOverlay = document.getElementById('finale-overlay');
            this.finaleText = document.getElementById('finale-text');

            // Ocultar el indicador de progreso inicialmente
            if (this.progressIndicator) {
                this.progressIndicator.classList.add('hidden');
                this.progressIndicator.style.opacity = '0';
            }
        },

        update: function(dt, time) {
            if (!this.novia) return;

            const state = this.novia.state;

            this._updateProgress(state);
            this._updateFinale(state, time);
        },

        _updateProgress: function(state) {
            if (!this.progressIndicator) return;

            // Ocultar durante el finale
            if (state.phase === 'finale' || state.phase === 'end') {
                if (this.progressVisible) {
                    this.progressVisible = false;
                    gsap.to(this.progressIndicator, {
                        opacity: 0,
                        duration: 1,
                        onComplete: () => {
                            this.progressIndicator.classList.add('hidden');
                        }
                    });
                }
                return;
            }

            const discovered = state.discoveredPoems.size;

            // Mostrar al descubrir el primer poema
            if (discovered > 0 && !this.progressVisible) {
                this.progressVisible = true;
                this.progressIndicator.classList.remove('hidden');
                gsap.to(this.progressIndicator, { opacity: 0.35, duration: 2 });
            }

            // Animar el cambio de número
            if (discovered !== this.lastDiscoveredCount && discovered > 0) {
                this.progressIndicator.textContent = `${discovered} / ${state.totalPoems}`;

                // Pequeño pulso visual
                gsap.fromTo(this.progressIndicator,
                    { opacity: 0.8, scale: 1.1 },
                    { opacity: 0.35, scale: 1.0, duration: 1, ease: 'power2.out' }
                );

                this.lastDiscoveredCount = discovered;
            }
        },

        _updateFinale: function(state, time) {
            if (!this.finaleOverlay || !this.finaleText) return;

            if (state.phase === 'finale' && !this.finaleShown && state.finaleTime) {
                // Esperar 12 segundos después del inicio del finale
                // finaleTime está en state.time (segundos desde el inicio)
                const finaleElapsed = time - state.finaleTime;

                if (finaleElapsed > 12) {
                    this.finaleShown = true;

                    this.finaleText.textContent = "Entre todas las flores imaginables, siempre habrá una que haga florecer el corazón de quien la contempla.";
                    this.finaleOverlay.classList.remove('hidden');
                    this.finaleOverlay.classList.add('active');

                    // Fade in durante 4 segundos
                    gsap.set(this.finaleText, { opacity: 0 });
                    gsap.to(this.finaleText, {
                        opacity: 1,
                        duration: 4,
                        ease: 'power2.inOut',
                        onComplete: () => {
                            NOVIA.state.phase = 'end';
                        }
                    });
                }
            }
        },

        render: function(ctx) {
            // El UI es DOM-based, no necesita renderizar en canvas
        }
    };

    if (window.NOVIA && window.NOVIA.register) {
        window.NOVIA.register('ui', UI);
    }

})(window);
