'use strict';
(function() {
    /**
     * Sistema avanzado de renderizado procedural para el Jardín (Flowers).
     * Más de 200 flores, 10 tipos diferentes, curvas bézier y lógica interactiva.
     */
     
    // Paleta de colores compartida
    const COLORS = {
        stem: '#1a4a2a',
        stemLight: '#2a6a3a',
        yellow: '#f4c842',
        red: '#e84057',
        cyan: '#6fa8dc',
        lavenderDark: '#7a5fb0',
        lavenderLight: '#9b7fd4',
        peonyDark: '#b84a72',
        peonyLight: '#d4618c',
        roseDark: '#c4293d',
        roseLight: '#e84057',
        lilyLight: '#f5f0e0',
        lilyDark: '#e8dcc8',
        orange: '#f4a742'
    };

    const FlowerTypes = [
        'TULIP', 'LAVENDER', 'PEONY', 'ROSE', 'LILY', 
        'DAISY', 'HYDRANGEA', 'WILDFLOWER', 'TULIP_RED', 'TULIP_CYAN'
    ];

    const Flowers = {
        flowers: [],
        
        init: function(novia) {
            this.novia = novia;
            this.generateGarden();
        },
        
        generateGarden: function() {
            this.flowers = [];
            let groundLevel = this.novia.height * 0.63;
            let poemIndex = 0;
            
            // Mapeo de tipos a índices de poemas:
            // 0-2: TULIP (amarillo), 3-5: TULIP_RED, 6-8: TULIP_CYAN
            // 9-11: LAVENDER, 12-14: PEONY, 15-17: ROSE
            // 18-20: LILY, 21-23: DAISY, 24-26: HYDRANGEA, 27-29: WILDFLOWER
            const interactiveTypes = [
                'TULIP', 'TULIP', 'TULIP',
                'TULIP_RED', 'TULIP_RED', 'TULIP_RED',
                'TULIP_CYAN', 'TULIP_CYAN', 'TULIP_CYAN',
                'LAVENDER', 'LAVENDER', 'LAVENDER',
                'PEONY', 'PEONY', 'PEONY',
                'ROSE', 'ROSE', 'ROSE',
                'LILY', 'LILY', 'LILY',
                'DAISY', 'DAISY', 'DAISY',
                'HYDRANGEA', 'HYDRANGEA', 'HYDRANGEA',
                'WILDFLOWER', 'WILDFLOWER', 'WILDFLOWER'
            ];
            
            // Primero: colocar las 30 flores interactivas distribuidas uniformemente
            for (let i = 0; i < 30; i++) {
                let type = interactiveTypes[i];
                // Distribuir en una cuadrícula 6x5 con variación aleatoria
                let col = i % 6;
                let row = Math.floor(i / 6);
                let x = -400 + (col * 460) + (Math.random() * 200 - 100);
                let y = groundLevel - 60 + (row * 25) + (Math.random() * 20 - 10);
                
                let depthRatio = (y - (groundLevel - 80)) / 130;
                let size = 0.6 + (depthRatio * 0.8);
                
                this.flowers.push({
                    type: type,
                    x: x,
                    y: y,
                    size: Math.max(0.5, Math.min(1.4, size)),
                    seed: Math.random() * 1000,
                    interactive: true,
                    poemIndex: i,
                    glowIntensity: 0,
                    hovered: false
                });
            }
            
            // Después: llenar con 190 flores decorativas no interactivas
            for (let i = 0; i < 190; i++) {
                let type = FlowerTypes[Math.floor(Math.random() * FlowerTypes.length)];
                let x = -500 + Math.random() * 2800;
                let y = groundLevel - 80 + Math.random() * 130;
                
                let depthRatio = (y - (groundLevel - 80)) / 130;
                let size = 0.4 + (depthRatio * 1.0);
                
                this.flowers.push({
                    type: type,
                    x: x,
                    y: y,
                    size: size,
                    seed: Math.random() * 1000,
                    interactive: false,
                    poemIndex: -1,
                    glowIntensity: 0,
                    hovered: false
                });
            }
            
            // Ordenar por eje Y (Painter's algorithm)
            this.flowers.sort((a, b) => a.y - b.y);
        },
        
        update: function(dt, time) {
            const state = this.novia.state;
            const mouse = state.mouse;
            const camera = this.novia.modules.camera;
            
            let hoveredAny = false;
            
            // Calcular posición del mouse en coordenadas del mundo
            let worldMouse = camera ? camera.screenToWorld(mouse.x, mouse.y) : mouse;
            
            for(let i = 0; i < this.flowers.length; i++) {
                let f = this.flowers[i];
                
                if (f.interactive) {
                    // Detección de hit circular básico aproximado a la cabeza de la flor
                    let headY = f.y - (60 * f.size); // Aproximación
                    let dx = worldMouse.x - f.x;
                    let dy = worldMouse.y - headY;
                    let dist = Math.sqrt(dx*dx + dy*dy);
                    let hitRadius = f.size * 35;
                    
                    // Hover logic
                    if (dist < hitRadius && !state.finaleTriggered) {
                        if (!f.hovered) {
                            f.hovered = true;
                            state.activePoem = f.poemIndex;
                        }
                        hoveredAny = true;
                        f.glowIntensity = Math.min(1.0, f.glowIntensity + dt * 3.0);
                    } else {
                        if (f.hovered && state.activePoem === f.poemIndex) {
                            state.activePoem = -1;
                        }
                        f.hovered = false;
                        if (!state.finaleTriggered) {
                            f.glowIntensity = Math.max(0.0, f.glowIntensity - dt * 2.0);
                        }
                    }
                }
                
                // En el finale, todas las flores brillan
                if (state.finaleTriggered) {
                    let targetGlow = 0.5 + Math.sin(time * 2.0 + f.seed) * 0.5;
                    f.glowIntensity = f.glowIntensity + (targetGlow - f.glowIntensity) * dt;
                }
            }
            
            // Lógica de click se manejaría desde app.js (NOVIA global o events) escuchando el canvas
            // Para simplificar, la registramos en window para ser invocada globalmente
            window.NOVIA_CLICK_FLOWER = () => {
                for(let i = 0; i < this.flowers.length; i++) {
                    let f = this.flowers[i];
                    if (f.hovered && f.interactive && !state.discoveredPoems.has(f.poemIndex)) {
                        state.discoveredPoems.add(f.poemIndex);
                        if (this.novia.modules.poems) {
                            this.novia.modules.poems.show(f.poemIndex);
                        }
                        if (state.discoveredPoems.size >= state.totalPoems) {
                            this.novia.triggerFinale();
                        }
                        break;
                    }
                }
            };
            
            // Cambiar cursor cuando se hover sobre una flor interactiva
            if (hoveredAny) {
                this.novia.canvas.classList.add('interactive-hover');
            } else {
                this.novia.canvas.classList.remove('interactive-hover');
            }
        },
        
        drawStem: function(ctx, f, headX, headY) {
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.quadraticCurveTo(f.x, f.y - (f.y - headY)*0.5, headX, headY);
            let grad = ctx.createLinearGradient(f.x, f.y, headX, headY);
            grad.addColorStop(0, COLORS.stem);
            grad.addColorStop(1, COLORS.stemLight);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2 * f.size;
            ctx.stroke();
        },
        
        drawGlow: function(ctx, f, headX, headY) {
            if (f.glowIntensity > 0) {
                ctx.save();
                ctx.globalCompositeOperation = 'screen';
                let radius = 40 * f.size;
                let grad = ctx.createRadialGradient(headX, headY, 0, headX, headY, radius);
                grad.addColorStop(0, `rgba(255, 238, 200, ${0.4 * f.glowIntensity})`);
                grad.addColorStop(1, 'rgba(255, 238, 200, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(headX, headY, radius, 0, Math.PI*2);
                ctx.fill();
                ctx.restore();
            }
        },

        render: function(ctx) {
            const time = this.novia.state.time;
            const wind = this.novia.state.wind;
            
            for(let i = 0; i < this.flowers.length; i++) {
                let f = this.flowers[i];
                let wOffset = wind.getOffset(f.x * 0.01 + f.seed, time) * 15 * f.size;
                let sway = Math.sin(time * 0.8 + f.seed) * 5 * f.size;
                
                ctx.save();
                
                switch(f.type) {
                    case 'TULIP':
                    case 'TULIP_RED':
                    case 'TULIP_CYAN':
                        this.drawTulip(ctx, f, wOffset, sway, time);
                        break;
                    case 'LAVENDER':
                        this.drawLavender(ctx, f, wOffset, sway, time);
                        break;
                    case 'PEONY':
                        this.drawPeony(ctx, f, wOffset, sway, time);
                        break;
                    case 'ROSE':
                        this.drawRose(ctx, f, wOffset, sway, time);
                        break;
                    case 'LILY':
                        this.drawLily(ctx, f, wOffset, sway, time);
                        break;
                    case 'DAISY':
                        this.drawDaisy(ctx, f, wOffset, sway, time);
                        break;
                    case 'HYDRANGEA':
                        this.drawHydrangea(ctx, f, wOffset, sway, time);
                        break;
                    case 'WILDFLOWER':
                        this.drawWildflower(ctx, f, wOffset, sway, time);
                        break;
                }
                
                ctx.restore();
            }
        },
        
        // Procedural drawing functions
        
        drawTulip: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 70 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            
            // Hojas
            ctx.fillStyle = COLORS.stemLight;
            ctx.beginPath();
            ctx.moveTo(f.x, f.y - 10*f.size);
            ctx.quadraticCurveTo(f.x - 20*f.size, f.y - 40*f.size, f.x - 30*f.size, f.y - 60*f.size);
            ctx.quadraticCurveTo(f.x - 5*f.size, f.y - 30*f.size, f.x, f.y - 20*f.size);
            ctx.fill();
            
            this.drawGlow(ctx, f, hX, hY);
            
            // Petalos
            let c = COLORS.yellow;
            if (f.type === 'TULIP_RED') c = COLORS.red;
            if (f.type === 'TULIP_CYAN') c = COLORS.cyan;
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            let grad = ctx.createLinearGradient(0, -20, 0, 10);
            grad.addColorStop(0, c);
            grad.addColorStop(1, '#ffffff');
            ctx.fillStyle = grad;
            
            // Copa central
            ctx.beginPath();
            ctx.moveTo(-10, 5);
            ctx.bezierCurveTo(-15, -15, -5, -25, 0, -25);
            ctx.bezierCurveTo(5, -25, 15, -15, 10, 5);
            ctx.fill();
            
            // Pétalos laterales
            ctx.beginPath();
            ctx.moveTo(-8, 5);
            ctx.bezierCurveTo(-20, -5, -20, -20, -10, -22);
            ctx.bezierCurveTo(-15, -10, -5, 0, -5, 5);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(8, 5);
            ctx.bezierCurveTo(20, -5, 20, -20, 10, -22);
            ctx.bezierCurveTo(15, -10, 5, 0, 5, 5);
            ctx.fill();
        },
        
        drawLavender: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 80 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY+20*f.size);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            // Dibujar racimos (dots)
            for(let i = 0; i < 30; i++) {
                let py = i * 2.5; // Baja por el tallo
                let spread = i * 0.15 + 2; // Forma de cono
                let px = Math.sin(i * 2.4 + f.seed) * spread;
                
                ctx.fillStyle = (i % 2 === 0) ? COLORS.lavenderLight : COLORS.lavenderDark;
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI*2);
                ctx.fill();
            }
        },
        
        drawPeony: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 60 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            let grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 20);
            grad.addColorStop(0, COLORS.peonyDark);
            grad.addColorStop(1, COLORS.peonyLight);
            
            // Capas de pétalos exuberantes
            let drawPetalRing = (count, radius, scaleY) => {
                for(let i = 0; i < count; i++) {
                    ctx.save();
                    ctx.rotate((i / count) * Math.PI * 2 + (Math.sin(time*0.5+f.seed)*0.1));
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.bezierCurveTo(radius, -radius*0.5, radius, radius*scaleY, 0, radius*scaleY);
                    ctx.bezierCurveTo(-radius, radius*scaleY, -radius, -radius*0.5, 0, 0);
                    ctx.fill();
                    ctx.restore();
                }
            };
            
            drawPetalRing(7, 18, 0.8);
            drawPetalRing(5, 12, 1.0);
            drawPetalRing(4, 8, 1.2);
        },
        
        drawRose: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 55 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            let grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15);
            grad.addColorStop(0, COLORS.roseDark);
            grad.addColorStop(1, COLORS.roseLight);
            
            // Pétalos externos
            for(let i = 0; i < 7; i++) {
                ctx.save();
                ctx.rotate((i / 7) * Math.PI * 2 + (Math.sin(time+f.seed)*0.05));
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(15, -10, 20, 10, 0, 15);
                ctx.bezierCurveTo(-20, 10, -15, -10, 0, 0);
                ctx.fill();
                ctx.restore();
            }
            
            // Centro en espiral
            ctx.fillStyle = COLORS.roseDark;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI*2);
            ctx.fill();
            
            ctx.strokeStyle = COLORS.roseLight;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for(let a = 0; a < Math.PI*3; a+=0.1) {
                let r = a * 1.5;
                let x = Math.cos(a) * r;
                let y = Math.sin(a) * r;
                if (a === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        },
        
        drawLily: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 75 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            let grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 25);
            grad.addColorStop(0, COLORS.lilyDark);
            grad.addColorStop(1, COLORS.lilyLight);
            
            // 6 pétalos de estrella
            for(let i = 0; i < 6; i++) {
                ctx.save();
                ctx.rotate((i / 6) * Math.PI * 2 + (Math.sin(time+f.seed)*0.1));
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.bezierCurveTo(5, -10, 10, -20, 0, -30); // Punta
                ctx.bezierCurveTo(-10, -20, -5, -10, 0, 0);
                ctx.fill();
                ctx.restore();
            }
            
            // Estambres
            ctx.fillStyle = COLORS.orange;
            for(let i = 0; i < 5; i++) {
                let an = (i / 5) * Math.PI * 2;
                ctx.beginPath();
                ctx.arc(Math.cos(an)*8, Math.sin(an)*8, 1.5, 0, Math.PI*2);
                ctx.fill();
                
                ctx.strokeStyle = '#a8987b';
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(0,0);
                ctx.lineTo(Math.cos(an)*7, Math.sin(an)*7);
                ctx.stroke();
            }
        },
        
        drawDaisy: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 45 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            // Pétalos largos y blancos
            ctx.fillStyle = COLORS.lilyLight;
            let petals = 16;
            for(let i = 0; i < petals; i++) {
                ctx.save();
                ctx.rotate((i / petals) * Math.PI * 2 + (Math.sin(time*1.5+f.seed)*0.1));
                ctx.beginPath();
                ctx.ellipse(0, -12, 3, 12, 0, 0, Math.PI*2);
                ctx.fill();
                ctx.restore();
            }
            
            // Centro amarillo
            ctx.fillStyle = COLORS.yellow;
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI*2);
            ctx.fill();
        },
        
        drawHydrangea: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 50 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            // Racimo de mini-flores
            let count = 20;
            for(let i = 0; i < count; i++) {
                let r = Math.sqrt(i) * 3;
                let theta = i * 2.4 + f.seed;
                let px = Math.cos(theta) * r;
                let py = Math.sin(theta) * r;
                
                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(theta);
                
                // Mezcla de cyan y lavanda
                ctx.fillStyle = (i % 3 === 0) ? COLORS.lavenderLight : COLORS.cyan;
                
                // 4 pétalos
                for(let p = 0; p < 4; p++) {
                    ctx.rotate(Math.PI/2);
                    ctx.beginPath();
                    ctx.ellipse(0, -3, 2, 3, 0, 0, Math.PI*2);
                    ctx.fill();
                }
                ctx.restore();
            }
        },
        
        drawWildflower: function(ctx, f, wOffset, sway, time) {
            let hY = f.y - 40 * f.size;
            let hX = f.x + wOffset + sway;
            
            this.drawStem(ctx, f, hX, hY);
            this.drawGlow(ctx, f, hX, hY);
            
            ctx.translate(hX, hY);
            ctx.scale(f.size, f.size);
            
            // Color aleatorio suave basado en seed
            let hue = (f.seed % 1) * 360;
            ctx.fillStyle = `hsl(${hue}, 70%, 75%)`;
            
            for(let i = 0; i < 5; i++) {
                ctx.save();
                ctx.rotate((i / 5) * Math.PI * 2 + (Math.sin(time*1.2+f.seed)*0.15));
                ctx.beginPath();
                ctx.ellipse(0, -6, 4, 6, 0, 0, Math.PI*2);
                ctx.fill();
                ctx.restore();
            }
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(0, 0, 2, 0, Math.PI*2);
            ctx.fill();
        },
        
        onResize: function(w, h) {
            // Re-evaluar ground level y reajustar Y de flores
            if (!this.novia || !this.novia.height) return;
            let oldGround = this.novia.height * 0.63;
            let newGround = h * 0.63;
            let diff = newGround - oldGround;
            
            for(let i = 0; i < this.flowers.length; i++) {
                this.flowers[i].y += diff;
            }
        }
    };

    if (window.NOVIA) {
        window.NOVIA.register('flowers', Flowers);
    }
})();
