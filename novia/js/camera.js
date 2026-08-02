(function() {
  'use strict';

  // Sistema de cámara para crear profundidad y sensación cinematográfica
  const Camera = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    zoom: 1.0,
    targetZoom: 1.0,
    floatPhase: 0,
    
    init: function(novia) {
      this.novia = novia;
    },
    
    update: function(dt, time) {
      // Movimiento de flotación sinusoidal suave (como respiración o cámara en mano estabilizada)
      let floatX = Math.sin(time * 0.12) * 35;
      let floatY = Math.sin(time * 0.18 + 1.5) * 18;
      
      // Efecto parallax basado en el movimiento del ratón
      // El ratón normalizado va de -1 a 1, la cámara se mueve en la dirección opuesta
      let parallaxX = -this.novia.state.mouse.nx * 25;
      let parallaxY = -this.novia.state.mouse.ny * 25;
      
      this.targetX = floatX + parallaxX;
      this.targetY = floatY + parallaxY;
      
      // Control de zoom basado en la fase y acciones
      if (this.novia.state.phase === 'finale') {
        this.targetZoom = 0.88; // Se aleja para la escena final
      } else if (this.novia.state.activePoem >= 0) {
        this.targetZoom = 1.04; // Acercamiento sutil al hover de flores
      } else {
        this.targetZoom = 1.0; 
      }
      
      // Interpolación lineal (Lerp) para movimiento súper suave
      const lerpRate = 0.015;
      // Usar dt para independizar de los fps sería lo ideal, pero un lerp constante da un feeling más pesado y cinematográfico
      // Ajustado a un factor seguro independiente del frame:
      const f = 1.0 - Math.pow(1.0 - lerpRate, dt * 60);
      
      this.x += (this.targetX - this.x) * f;
      this.y += (this.targetY - this.y) * f;
      this.zoom += (this.targetZoom - this.zoom) * f;
    },
    
    // Aplica las transformaciones al contexto antes de renderizar la escena
    applyTransform: function(ctx) {
      const cx = this.novia.width / 2;
      const cy = this.novia.height / 2;
      
      // Mover el origen al centro, escalar y mover de vuelta con el desplazamiento de la cámara
      ctx.translate(cx, cy);
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-cx - this.x, -cy - this.y);
    },
    
    // Convierte coordenadas de pantalla (ej. ratón) a coordenadas del mundo (considerando zoom y traslación)
    screenToWorld: function(sx, sy) {
      const cx = this.novia.width / 2;
      const cy = this.novia.height / 2;
      
      let wx = (sx - cx) / this.zoom + cx + this.x;
      let wy = (sy - cy) / this.zoom + cy + this.y;
      
      return { x: wx, y: wy };
    },
    
    // Convierte coordenadas del mundo a coordenadas de pantalla (para UI superpuesta a elementos del mundo)
    worldToScreen: function(wx, wy) {
      const cx = this.novia.width / 2;
      const cy = this.novia.height / 2;
      
      let sx = (wx - cx - this.x) * this.zoom + cx;
      let sy = (wy - cy - this.y) * this.zoom + cy;
      
      return { x: sx, y: sy };
    }
  };

  // Registrar el módulo en la arquitectura principal
  window.NOVIA.register('camera', Camera);

})();
