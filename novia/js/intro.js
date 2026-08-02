(function() {
  'use strict';

  // Módulo de introducción cinematográfica
  const Intro = {
    overlay: null,
    textElem: null,
    btnElem: null,
    novia: null,
    
    init: function(novia) {
      this.novia = novia;
      this.overlay = document.getElementById('intro-overlay');
      this.textElem = document.getElementById('intro-text');
      this.btnElem = document.getElementById('start-button');
      
      if (!this.overlay || !this.textElem || !this.btnElem || !window.gsap) {
        console.warn("Faltan elementos de la interfaz de introducción o GSAP.");
        // Fallback rápido si algo falla
        setTimeout(() => this.startExperience(), 100);
        return;
      }
      
      // Iniciar la secuencia tras un breve descanso para asegurar el render
      setTimeout(() => this.runSequence(), 500);
      
      // Evento del botón de inicio
      this.btnElem.addEventListener('click', () => {
        this.startExperience();
      });
    },
    
    runSequence: function() {
      // Estado inicial CSS preparado para la animación
      gsap.set(this.textElem, { opacity: 0, y: -10, letterSpacing: '0.3em' });
      gsap.set(this.btnElem, { opacity: 0, scale: 0.9 });
      
      const tl = gsap.timeline();
      
      tl.to({}, { duration: 3 }) // Esperar 3s (pantalla negra)
        .to(this.textElem, { 
          duration: 3, 
          opacity: 1, 
          y: 0, 
          letterSpacing: '0.08em', 
          ease: "power2.out" 
        })
        .to({}, { duration: 2 }) // Mantener en pantalla 2s
        .to(this.textElem, { 
          duration: 2, 
          opacity: 0, 
          ease: "power2.inOut" 
        })
        .to(this.btnElem, { 
          duration: 1.5, 
          opacity: 1, 
          scale: 1, 
          ease: "power3.out",
          onStart: () => {
            this.btnElem.classList.remove('hidden');
          }
        });
    },
    
    startExperience: function() {
      if (this.btnElem && this.overlay) {
        const tl = gsap.timeline();
        
        // Desvanecer el botón rápido
        tl.to(this.btnElem, { duration: 0.5, opacity: 0, ease: "power1.in" })
          // Desvanecer el overlay oscurecido lentamente para revelar el jardín
          .to(this.overlay, { 
            duration: 3, 
            opacity: 0, 
            ease: "power2.inOut",
            onComplete: () => {
              this.overlay.classList.add('hidden');
              this.overlay.style.display = 'none';
            }
          });
      }
      
      // Informar al orquestador principal
      this.novia.start();
      
      // Iniciar la música de fondo si el módulo existe
      if (this.novia.modules.music) {
        this.novia.modules.music.play();
      }
    },
    
    update: function(dt, time) {
      // Sin funcionalidad en tiempo de ejecución, manejado por GSAP y DOM
    }
  };

  window.NOVIA.register('intro', Intro);

})();
