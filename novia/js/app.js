(function() {
  'use strict';

  // Definición del namespace global para la aplicación
  window.NOVIA = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: window.devicePixelRatio || 1,
    state: {
      phase: 'black', // 'black', 'garden', 'finale'
      time: 0,
      deltaTime: 0,
      mouse: { x: 0, y: 0, nx: 0, ny: 0 },
      wind: {
        strength: 1.0,
        // Obtiene un desplazamiento orgánico para simular viento
        getOffset: function(seed, time) {
          return Math.sin(time * 0.5 + seed) * this.strength * 5 +
                 Math.sin(time * 1.3 + seed * 2.7) * this.strength * 2;
        }
      },
      discoveredPoems: new Set(),
      totalPoems: 30,
      rainIntensity: 1.0,
      moonBrightness: 0.3,
      finaleTriggered: false,
      finaleTime: 0,
      started: false,
      activePoem: -1
    },
    modules: {},
    
    // Método para registrar otros módulos en el ecosistema
    register: function(name, module) { 
      this.modules[name] = module; 
    },
    
    // Activa la fase final de la experiencia
    triggerFinale: function() {
      if (this.state.finaleTriggered) return;
      this.state.finaleTriggered = true;
      this.state.phase = 'finale';
      this.state.finaleTime = this.state.time;
    },
    
    // Inicia la experiencia visual
    start: function() {
      this.state.started = true;
      this.state.phase = 'garden';
    }
  };

  // Variables para la animación
  let lastTime = performance.now() / 1000;
  
  // Elementos pre-generados para el fondo
  let stars = [];
  let clouds = [];

  // Inicialización de la aplicación cuando el DOM esté listo
  document.addEventListener('DOMContentLoaded', () => {
    NOVIA.canvas = document.getElementById('garden-canvas');
    if (!NOVIA.canvas) return;
    
    NOVIA.ctx = NOVIA.canvas.getContext('2d', { alpha: false });
    
    // Configurar estrellas
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random(), // Relativo al ancho
        y: Math.random() * 0.55, // En el 55% superior
        size: 0.5 + Math.random() * 1.5,
        twinkleSpeed: 0.5 + Math.random() * 2,
        twinkleOffset: Math.random() * Math.PI * 2
      });
    }

    // Configurar nubes (grupos de elipses)
    for (let i = 0; i < 5; i++) {
      let cloudGroup = {
        baseX: Math.random(),
        baseY: 0.05 + Math.random() * 0.3,
        offset: Math.random() * Math.PI * 2,
        speedScale: 0.8 + Math.random() * 0.4,
        ellipses: []
      };
      let numEllipses = 3 + Math.floor(Math.random() * 3);
      for (let j = 0; j < numEllipses; j++) {
        cloudGroup.ellipses.push({
          rx: 40 + Math.random() * 60,
          ry: 15 + Math.random() * 25,
          offsetX: (Math.random() - 0.5) * 80,
          offsetY: (Math.random() - 0.5) * 20
        });
      }
      clouds.push(cloudGroup);
    }
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Seguimiento del ratón (coordenadas en píxeles y normalizadas)
    window.addEventListener('mousemove', (e) => {
      NOVIA.state.mouse.x = e.clientX;
      NOVIA.state.mouse.y = e.clientY;
      NOVIA.state.mouse.nx = (e.clientX / window.innerWidth) * 2 - 1; // -1 a 1
      NOVIA.state.mouse.ny = (e.clientY / window.innerHeight) * 2 - 1; // -1 a 1
    });

    // Click en el canvas para interactuar con flores
    NOVIA.canvas.addEventListener('click', () => {
      if (typeof window.NOVIA_CLICK_FLOWER === 'function') {
        window.NOVIA_CLICK_FLOWER();
      }
    });

    // Inicializar todos los módulos registrados
    for (let name in NOVIA.modules) {
      if (typeof NOVIA.modules[name].init === 'function') {
        NOVIA.modules[name].init(NOVIA);
      }
    }
    
    // Comenzar el ciclo de renderizado
    requestAnimationFrame(renderLoop);
  });

  // Maneja el redimensionamiento asegurando nitidez en pantallas de alta densidad
  function handleResize() {
    NOVIA.width = window.innerWidth;
    NOVIA.height = window.innerHeight;
    NOVIA.canvas.width = NOVIA.width * NOVIA.dpr;
    NOVIA.canvas.height = NOVIA.height * NOVIA.dpr;
    NOVIA.canvas.style.width = `${NOVIA.width}px`;
    NOVIA.canvas.style.height = `${NOVIA.height}px`;
    // Resetear transformación antes de aplicar dpr para evitar acumulación
    NOVIA.ctx.setTransform(NOVIA.dpr, 0, 0, NOVIA.dpr, 0, 0);

    for (let name in NOVIA.modules) {
      if (typeof NOVIA.modules[name].onResize === 'function') {
        NOVIA.modules[name].onResize(NOVIA.width, NOVIA.height);
      }
    }
  }

  // Ciclo principal de renderizado
  function renderLoop(currentTime) {
    currentTime /= 1000;
    let dt = currentTime - lastTime;
    if (dt > 0.05) dt = 0.05; // Limitar dt para evitar saltos bruscos
    lastTime = currentTime;

    NOVIA.state.time = currentTime;
    NOVIA.state.deltaTime = dt;

    // Viento oscilante
    NOVIA.state.wind.strength = 0.8 + Math.sin(NOVIA.state.time * 0.3) * 0.4;

    // Lógica de transición de fase
    if (NOVIA.state.phase === 'finale') {
      let finaleElapsed = NOVIA.state.time - NOVIA.state.finaleTime;
      // Reducir la lluvia sobre 10s
      NOVIA.state.rainIntensity = Math.max(0, 1.0 - finaleElapsed / 10.0);
      // Incrementar el brillo de la luna sobre 8s
      NOVIA.state.moonBrightness = Math.min(1.0, 0.3 + (finaleElapsed / 8.0) * 0.7);
    }

    // Actualizar módulos
    for (let name in NOVIA.modules) {
      if (typeof NOVIA.modules[name].update === 'function') {
        NOVIA.modules[name].update(dt, NOVIA.state.time);
      }
    }

    // --- ORDEN DE RENDERIZADO ---
    // Resetear al transform base (dpr)
    NOVIA.ctx.setTransform(NOVIA.dpr, 0, 0, NOVIA.dpr, 0, 0);
    NOVIA.ctx.clearRect(0, 0, NOVIA.width, NOVIA.height);
    
    NOVIA.ctx.save();
    
    // Aplicar transformación de cámara si existe
    if (NOVIA.modules.camera) {
      NOVIA.modules.camera.applyTransform(NOVIA.ctx);
    }
    
    drawBackground(NOVIA.ctx, currentTime);
    
    if (NOVIA.modules.flowers) {
      NOVIA.modules.flowers.render(NOVIA.ctx);
    }
    
    drawCharacter(NOVIA.ctx, currentTime);
    
    if (NOVIA.modules.rain) {
      NOVIA.modules.rain.render(NOVIA.ctx);
    }
    
    if (NOVIA.modules.particles) {
      NOVIA.modules.particles.render(NOVIA.ctx);
    }
    
    NOVIA.ctx.restore();
    
    // Niebla en espacio de pantalla (no afectada por la cámara)
    drawFogOverlay(NOVIA.ctx, currentTime);
    
    requestAnimationFrame(renderLoop);
  }

  // Dibuja el fondo, el cielo, las estrellas, la luna y el suelo
  function drawBackground(ctx, time) {
    const w = NOVIA.width;
    const h = NOVIA.height;

    // CIELO
    let skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    skyGrad.addColorStop(0, '#05080f');
    skyGrad.addColorStop(0.4, '#0a0e1a');
    skyGrad.addColorStop(1, '#1a1f3a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // ESTRELLAS
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
      let alpha = 0.3 + 0.7 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // LUNA
    let moonX = w * 0.75;
    let moonY = h * 0.18;
    let brightness = NOVIA.state.moonBrightness;

    // Brillo exterior
    let glowOuter = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 300);
    glowOuter.addColorStop(0, `rgba(255,238,221, ${0.08 * brightness})`);
    glowOuter.addColorStop(1, 'rgba(255,238,221, 0)');
    ctx.fillStyle = glowOuter;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 300, 0, Math.PI * 2);
    ctx.fill();

    // Brillo interior
    let glowInner = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 80);
    glowInner.addColorStop(0, `rgba(255,238,221, ${0.2 * brightness})`);
    glowInner.addColorStop(1, 'rgba(255,238,221, 0)');
    ctx.fillStyle = glowInner;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 80, 0, Math.PI * 2);
    ctx.fill();

    // Disco lunar
    let moonDisc = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 35);
    moonDisc.addColorStop(0, '#f5ead5');
    moonDisc.addColorStop(1, '#e8dcc8');
    ctx.globalAlpha = brightness + 0.3;
    ctx.fillStyle = moonDisc;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // NUBES
    let finaleSpeed = NOVIA.state.phase === 'finale' ? 1.5 : 0;
    ctx.fillStyle = 'rgba(25, 35, 70, 0.25)';
    clouds.forEach((cg, idx) => {
      let driftX = Math.sin(time * 0.08 * cg.speedScale + cg.offset) * 80;
      if (NOVIA.state.phase === 'finale') {
        driftX += (time - NOVIA.state.finaleTime) * 15 * (idx % 2 === 0 ? 1 : -1);
      }
      let baseX = cg.baseX * w + driftX;
      let baseY = cg.baseY * h;
      
      cg.ellipses.forEach(ell => {
        ctx.beginPath();
        ctx.ellipse(baseX + ell.offsetX, baseY + ell.offsetY, ell.rx, ell.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // SILUETAS DE ÁRBOLES
    let horizonY = h * 0.62;
    ctx.fillStyle = '#080f0a';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, horizonY);
    // Árboles orgánicos procedurales
    for (let x = 0; x <= w; x += w / 10) {
      let treeHeight = Math.sin(x * 0.01) * 30 + Math.random() * 40;
      ctx.bezierCurveTo(x - 20, horizonY - treeHeight * 0.5, x, horizonY - treeHeight, x + 20, horizonY);
    }
    ctx.lineTo(w, horizonY);
    ctx.lineTo(w, h);
    ctx.fill();

    // SUELO
    let groundY = h * 0.63;
    let groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#0d1f12');
    groundGrad.addColorStop(1, '#152e1a');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // HIERBA (básica)
    ctx.strokeStyle = '#0f2414';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 300; i++) {
      // Función hash simple para distribución estable
      let seed = i * 137.5; 
      let gx = (seed % w);
      let gy = groundY + ((seed * 11) % (h - groundY));
      let gHeight = 5 + (seed % 15);
      
      let windSway = Math.sin(time * 1.5 + gx * 0.01) * NOVIA.state.wind.strength * 5;
      
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + windSway * 0.5, gy - gHeight * 0.5, gx + windSway, gy - gHeight);
      ctx.stroke();
    }
  }

  // Dibuja al personaje de espaldas
  function drawCharacter(ctx, time) {
    const w = NOVIA.width;
    const h = NOVIA.height;
    let groundY = h * 0.63;
    
    let charX = w * 0.35;
    let charY = groundY - 30; // Sentada un poco más arriba
    
    let breathe = Math.sin(time * 0.8) * 1.5; // Animación de respiración

    ctx.save();
    ctx.translate(charX, charY + breathe);

    // VESTIDO (fluyendo con el viento)
    let dressGrad = ctx.createLinearGradient(0, 0, 0, 60);
    dressGrad.addColorStop(0, '#e8dcc8');
    dressGrad.addColorStop(1, '#b8a888');
    ctx.fillStyle = dressGrad;
    
    ctx.beginPath();
    ctx.moveTo(-15, 10);
    // Viento afecta el dobladillo
    let hemWind = NOVIA.state.wind.getOffset(5, time) * 2;
    ctx.bezierCurveTo(-40, 30, -50 + hemWind, 60, -20 + hemWind, 65);
    ctx.bezierCurveTo(0 + hemWind * 1.5, 70, 30 + hemWind, 65, 40 + hemWind * 0.5, 60);
    ctx.bezierCurveTo(30, 30, 20, 10, 15, 10);
    ctx.fill();

    // SILUETA DEL CUERPO (Hombros, espalda, cabeza)
    ctx.fillStyle = '#080d14';
    ctx.beginPath();
    // Hombros y espalda
    ctx.moveTo(-18, 5); // hombro izq
    ctx.bezierCurveTo(-15, -5, -8, -12, 0, -12); // cuello
    ctx.bezierCurveTo(8, -12, 15, -5, 18, 5); // hombro der
    ctx.bezierCurveTo(20, 15, 15, 25, 0, 25); // espalda baja
    ctx.bezierCurveTo(-15, 25, -20, 15, -18, 5);
    ctx.fill();

    // Cabeza (ligera inclinación)
    ctx.beginPath();
    ctx.ellipse(-2, -22, 12, 14, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // CABELLO (mechones al viento)
    ctx.strokeStyle = '#080d14';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    
    for (let i = 0; i < 7; i++) {
      let hx = -5 + (i * 2);
      let hy = -28;
      
      // Control points dependientes del viento
      let w1 = NOVIA.state.wind.getOffset(i, time) * 3;
      let w2 = NOVIA.state.wind.getOffset(i + 10, time) * 5;
      
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.bezierCurveTo(
        hx + 10 + w1, hy + 15,
        hx + 15 + w2, hy + 30,
        hx + 20 + w2 * 1.5 + (i * 2), hy + 45
      );
      
      // Detalles de luz en algunos mechones
      if (i % 3 === 0) {
        ctx.strokeStyle = '#1a2535'; // reflejo
        ctx.lineWidth = 1.5;
      } else {
        ctx.strokeStyle = '#080d14';
        ctx.lineWidth = 2.5;
      }
      ctx.stroke();
    }

    // LUZ DE CONTRASTE (Rim light - lado derecho, iluminado por la luna)
    ctx.strokeStyle = 'rgba(232, 220, 200, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -35); // top cabeza
    ctx.bezierCurveTo(12, -35, 12, -15, 18, 5); // cabeza a hombro der
    ctx.stroke();

    ctx.restore();
  }

  // Dibuja una capa de niebla atmosférica
  function drawFogOverlay(ctx, time) {
    let h = NOVIA.height;
    let w = NOVIA.width;
    
    let drift = Math.sin(time * 0.1) * 30;

    ctx.save();
    
    let fogGrad1 = ctx.createLinearGradient(0, h * 0.4 + drift, 0, h * 0.7 + drift);
    fogGrad1.addColorStop(0, 'rgba(26, 31, 58, 0)');
    fogGrad1.addColorStop(0.5, 'rgba(26, 31, 58, 0.06)');
    fogGrad1.addColorStop(1, 'rgba(26, 31, 58, 0)');
    
    ctx.fillStyle = fogGrad1;
    ctx.fillRect(0, 0, w, h);
    
    let fogGrad2 = ctx.createLinearGradient(0, h * 0.6 - drift, 0, h * 0.9 - drift);
    fogGrad2.addColorStop(0, 'rgba(26, 31, 58, 0)');
    fogGrad2.addColorStop(0.5, 'rgba(26, 31, 58, 0.05)');
    fogGrad2.addColorStop(1, 'rgba(26, 31, 58, 0)');
    
    ctx.fillStyle = fogGrad2;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

})();
