'use strict';
(function() {
    /**
     * Sistema de lluvia física con "object pooling" para la experiencia Día de la Novia.
     */
    const Rain = {
        drops: [],
        splashes: [],
        puddles: [],
        ripples: [],
        width: 0,
        height: 0,
        groundLevel: 0,
        
        init: function(novia) {
            this.novia = novia;
            this.width = novia.width;
            this.height = novia.height;
            this.groundLevel = this.height * 0.63; // Nivel del suelo aproximado
            
            // Inicializar pool de gotas (400)
            for(let i = 0; i < 400; i++) {
                this.drops.push({
                    x: 0, y: 0, speed: 0, length: 0, opacity: 0, active: false
                });
            }
            
            // Inicializar pool de salpicaduras (80)
            for(let i = 0; i < 80; i++) {
                this.splashes.push({
                    x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0, active: false
                });
            }
            
            // Inicializar pool de ondas de agua (ripples - 20)
            for(let i = 0; i < 20; i++) {
                this.ripples.push({
                    x: 0, y: 0, radius: 0, maxRadius: 0, opacity: 0, active: false
                });
            }
            
            // Crear posiciones fijas para los charcos (5)
            for(let i = 0; i < 5; i++) {
                this.puddles.push({
                    x: this.width * 0.1 + (this.width * 0.8 * i / 4) + (Math.random()*100-50),
                    y: this.groundLevel + Math.random() * 40 - 20,
                    width: 60 + Math.random() * 80,
                    height: 10 + Math.random() * 10
                });
            }
        },
        
        update: function(dt, time) {
            const state = this.novia.state;
            const wind = state.wind;
            const spawnRate = state.rainIntensity;
            
            // Generar nuevas gotas según la intensidad
            if (spawnRate > 0) {
                // Cantidad a generar depende del framerate y la intensidad
                let toSpawn = Math.floor(spawnRate * 20 * dt * 60); 
                if (Math.random() < (spawnRate * 20 * dt * 60) % 1) toSpawn++;
                
                for(let i = 0; i < this.drops.length && toSpawn > 0; i++) {
                    let drop = this.drops[i];
                    if (!drop.active) {
                        drop.active = true;
                        drop.x = Math.random() * (this.width + 200) - 100; // Margen para el viento
                        drop.y = -Math.random() * 200 - 50;
                        drop.speed = 500 + Math.random() * 400; // 500-900 px/s
                        drop.length = 15 + Math.random() * 20;  // 15-35px
                        drop.opacity = 0.08 + Math.random() * 0.17; // 0.08-0.25
                        toSpawn--;
                    }
                }
            }
            
            // Actualizar gotas activas
            for(let i = 0; i < this.drops.length; i++) {
                let drop = this.drops[i];
                if (drop.active) {
                    let windOffset = wind.getOffset(drop.x * 0.01, time) * 0.5;
                    drop.x += windOffset * dt;
                    drop.y += drop.speed * dt;
                    
                    // Colisión con el suelo
                    if (drop.y > this.groundLevel) {
                        drop.active = false;
                        
                        // 25% de probabilidad de crear salpicaduras
                        if (Math.random() < 0.25) {
                            this.createSplashes(drop.x, this.groundLevel);
                        }
                        
                        // Probabilidad de crear onda si cae cerca de un charco
                        for(let p = 0; p < this.puddles.length; p++) {
                            let puddle = this.puddles[p];
                            let dx = drop.x - puddle.x;
                            let dy = drop.y - puddle.y;
                            // Comprobar colisión elíptica
                            if (dx*dx/(puddle.width*puddle.width/4) + dy*dy/(puddle.height*puddle.height/4) <= 1) {
                                this.createRipple(drop.x, drop.y);
                                break;
                            }
                        }
                    }
                }
            }
            
            // Actualizar salpicaduras
            for(let i = 0; i < this.splashes.length; i++) {
                let splash = this.splashes[i];
                if (splash.active) {
                    splash.x += splash.vx * dt;
                    splash.vy += 800 * dt; // Gravedad
                    splash.y += splash.vy * dt;
                    splash.life += dt;
                    
                    if (splash.life >= splash.maxLife) {
                        splash.active = false;
                    }
                }
            }
            
            // Actualizar ondas (ripples)
            for(let i = 0; i < this.ripples.length; i++) {
                let ripple = this.ripples[i];
                if (ripple.active) {
                    ripple.radius += 20 * dt; // Expansión
                    ripple.opacity -= (1.0 / 1.5) * dt; // Desvanecer en 1.5s
                    
                    if (ripple.opacity <= 0) {
                        ripple.active = false;
                    }
                }
            }
        },
        
        createSplashes: function(x, y) {
            let count = 2 + Math.floor(Math.random() * 2); // 2-3 salpicaduras
            for(let i = 0; i < this.splashes.length && count > 0; i++) {
                let splash = this.splashes[i];
                if (!splash.active) {
                    splash.active = true;
                    splash.x = x;
                    splash.y = y;
                    splash.vx = (Math.random() - 0.5) * 100;
                    splash.vy = -50 - Math.random() * 100; // Hacia arriba
                    splash.life = 0;
                    splash.maxLife = 0.2 + Math.random() * 0.2; // Vida corta
                    count--;
                }
            }
        },
        
        createRipple: function(x, y) {
            for(let i = 0; i < this.ripples.length; i++) {
                let ripple = this.ripples[i];
                if (!ripple.active) {
                    ripple.active = true;
                    ripple.x = x;
                    ripple.y = y;
                    ripple.radius = 2;
                    ripple.maxRadius = 10 + Math.random() * 15;
                    ripple.opacity = 0.4;
                    break;
                }
            }
        },
        
        render: function(ctx) {
            // Dibujar charcos (puddles)
            ctx.fillStyle = 'rgba(80, 120, 160, 0.06)';
            for(let i = 0; i < this.puddles.length; i++) {
                let p = this.puddles[i];
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, p.width/2, p.height/2, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Dibujar ondas (ripples)
            ctx.lineWidth = 1;
            for(let i = 0; i < this.ripples.length; i++) {
                let r = this.ripples[i];
                if (r.active) {
                    ctx.strokeStyle = `rgba(200, 220, 255, ${r.opacity})`;
                    ctx.beginPath();
                    // Relación de aspecto aplastada para perspectiva isométrica/plana
                    ctx.ellipse(r.x, r.y, r.radius, r.radius*0.3, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            
            // Dibujar gotas de lluvia
            for(let i = 0; i < this.drops.length; i++) {
                let drop = this.drops[i];
                if (drop.active) {
                    ctx.strokeStyle = `rgba(200, 220, 255, ${drop.opacity})`;
                    ctx.beginPath();
                    ctx.moveTo(drop.x, drop.y - drop.length);
                    // Inclinación visual según el viento actual
                    let windOffset = this.novia.state.wind.getOffset(drop.x * 0.01, this.novia.state.time) * 0.5;
                    ctx.lineTo(drop.x + windOffset * 0.03, drop.y);
                    ctx.stroke();
                }
            }
            
            // Dibujar salpicaduras
            for(let i = 0; i < this.splashes.length; i++) {
                let s = this.splashes[i];
                if (s.active) {
                    let fade = 1.0 - (s.life / s.maxLife);
                    ctx.fillStyle = `rgba(200, 220, 255, ${0.5 * fade})`;
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, 1, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        },
        
        onResize: function(w, h) {
            this.width = w;
            this.height = h;
            this.groundLevel = h * 0.63;
        }
    };

    if (window.NOVIA) {
        window.NOVIA.register('rain', Rain);
    }
})();
