'use strict';
(function() {
    /**
     * Sistemas de partículas ambientales: Luciérnagas, pétalos flotantes, rayos de luna y el Finale.
     */
    const Particles = {
        fireflies: [],
        petals: [],
        moonRays: [],
        finaleParticles: [],
        width: 0,
        height: 0,
        
        init: function(novia) {
            this.novia = novia;
            this.width = novia.width;
            this.height = novia.height;
            
            // Luciérnagas
            for(let i = 0; i < 80; i++) {
                this.fireflies.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height * 0.8,
                    vx: (Math.random()-0.5) * 10,
                    vy: (Math.random()-0.5) * 10,
                    offset: Math.random() * Math.PI * 2,
                    active: i < 40 // Solo 40 activas al inicio
                });
            }
            
            // Pétalos voladores
            for(let i = 0; i < 20; i++) {
                this.petals.push({
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    vx: 0, 
                    vy: 25 + Math.random() * 20,
                    angle: Math.random() * Math.PI * 2,
                    rotSpeed: (Math.random()-0.5) * 2,
                    wobbleSeed: Math.random() * 100,
                    color: ['#e84057', '#d4618c', '#f5f0e0', '#9b7fd4', '#f4c842'][Math.floor(Math.random()*5)],
                    active: true
                });
            }
            
            // Rayos de luna
            for(let i = 0; i < 5; i++) {
                this.moonRays.push({
                    x: this.width * 0.2 + (i * this.width * 0.15),
                    width: 100 + Math.random() * 150,
                    opacity: 0.02 + Math.random() * 0.02,
                    offset: Math.random() * Math.PI * 2
                });
            }
            
            // Finale Particles
            for(let i = 0; i < 400; i++) {
                this.finaleParticles.push({
                    x: 0, y: 0, vy: 0, active: false, life: 0, maxLife: 0, offset: 0, color: ''
                });
            }
        },
        
        update: function(dt, time) {
            const state = this.novia.state;
            const wind = state.wind;
            
            // Activar luciérnagas extra en finale
            if (state.finaleTriggered) {
                for(let i = 0; i < this.fireflies.length; i++) {
                    this.fireflies[i].active = true;
                }
            }
            
            // Update luciérnagas (brownian motion)
            for(let i = 0; i < this.fireflies.length; i++) {
                let f = this.fireflies[i];
                if (f.active) {
                    f.vx += (Math.random()-0.5) * 20 * dt;
                    f.vy += (Math.random()-0.5) * 20 * dt;
                    
                    // Limitar velocidad (15-35 px/s)
                    let speed = Math.sqrt(f.vx*f.vx + f.vy*f.vy);
                    if (speed > 35) {
                        f.vx = (f.vx / speed) * 35;
                        f.vy = (f.vy / speed) * 35;
                    }
                    
                    f.x += f.vx * dt;
                    f.y += f.vy * dt;
                    
                    // Rebote suave en los bordes
                    if (f.x < 0) f.vx += 10*dt;
                    if (f.x > this.width) f.vx -= 10*dt;
                    if (f.y < this.height * 0.3) f.vy += 10*dt;
                    if (f.y > this.height * 0.7) f.vy -= 10*dt;
                }
            }
            
            // Update pétalos
            for(let i = 0; i < this.petals.length; i++) {
                let p = this.petals[i];
                if (p.active) {
                    let w = wind.getOffset(p.x * 0.01, time);
                    p.x += w * dt + Math.sin(time*2 + p.wobbleSeed)*10*dt;
                    p.y += p.vy * dt;
                    p.angle += p.rotSpeed * dt;
                    
                    // Respawn
                    if (p.y > this.height + 50 || p.x < -100 || p.x > this.width + 100) {
                        p.y = -50;
                        p.x = Math.random() * this.width;
                    }
                }
            }
            
            // Update Finale Particles
            if (state.finaleTriggered) {
                // Spawn gradual
                let toSpawn = Math.floor(dt * 40); // Spawnea rápido
                if (Math.random() < (dt*40)%1) toSpawn++;
                
                for(let i = 0; i < this.finaleParticles.length && toSpawn > 0; i++) {
                    let fp = this.finaleParticles[i];
                    if (!fp.active) {
                        fp.active = true;
                        fp.x = Math.random() * this.width;
                        fp.y = this.height * 0.63 + Math.random() * 50; // Desde el suelo
                        fp.vy = -30 - Math.random() * 50;
                        fp.life = 0;
                        fp.maxLife = 5 + Math.random() * 5;
                        fp.offset = Math.random() * 100;
                        fp.color = ['#ffffff', '#fff3e0', '#fce4ec'][Math.floor(Math.random()*3)];
                        toSpawn--;
                    }
                }
                
                // Update activas
                for(let i = 0; i < this.finaleParticles.length; i++) {
                    let fp = this.finaleParticles[i];
                    if (fp.active) {
                        fp.x += Math.sin(time + fp.offset) * 20 * dt;
                        fp.y += fp.vy * dt;
                        fp.life += dt;
                        if (fp.life >= fp.maxLife) fp.active = false;
                    }
                }
            }
        },
        
        render: function(ctx) {
            const time = this.novia.state.time;
            const phase = this.novia.state.phase;
            const isFinale = this.novia.state.finaleTriggered;
            
            // Rayos de luna
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            for(let i = 0; i < this.moonRays.length; i++) {
                let r = this.moonRays[i];
                let angle = Math.PI/6 + Math.sin(time*0.15 + r.offset)*0.05; // Diagonal sup-der
                let op = isFinale ? 0.08 : r.opacity;
                
                ctx.translate(r.x, 0);
                ctx.rotate(angle);
                
                let grad = ctx.createLinearGradient(0, 0, 0, this.height*2);
                grad.addColorStop(0, `rgba(200, 220, 255, ${op})`);
                grad.addColorStop(1, 'rgba(200, 220, 255, 0)');
                
                ctx.fillStyle = grad;
                ctx.fillRect(-r.width/2, 0, r.width, this.height*2);
                
                ctx.rotate(-angle);
                ctx.translate(-r.x, 0);
            }
            ctx.restore();
            
            // Finale Particles
            if (isFinale) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for(let i = 0; i < this.finaleParticles.length; i++) {
                    let fp = this.finaleParticles[i];
                    if (fp.active) {
                        let fade = 1.0 - (fp.life / fp.maxLife);
                        ctx.fillStyle = fp.color;
                        ctx.globalAlpha = fade * 0.6;
                        ctx.beginPath();
                        ctx.arc(fp.x, fp.y, 1.5, 0, Math.PI*2);
                        ctx.fill();
                    }
                }
                ctx.restore();
            }
            
            // Luciérnagas (solo en ciertas fases)
            if (phase === 'garden' || phase === 'poem' || phase === 'finale') {
                ctx.save();
                ctx.globalCompositeOperation = 'screen';
                for(let i = 0; i < this.fireflies.length; i++) {
                    let f = this.fireflies[i];
                    if (f.active) {
                        let brightness = 0.2 + 0.8 * ((Math.sin(time*1.5 + f.offset) + 1) / 2);
                        
                        let grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 18);
                        grad.addColorStop(0, `rgba(255, 232, 154, ${brightness})`);
                        grad.addColorStop(1, 'rgba(255, 232, 154, 0)');
                        
                        ctx.fillStyle = grad;
                        ctx.beginPath();
                        ctx.arc(f.x, f.y, 18, 0, Math.PI*2);
                        ctx.fill();
                        
                        // Centro brillante
                        ctx.fillStyle = `rgba(255, 255, 255, ${brightness*0.8})`;
                        ctx.beginPath();
                        ctx.arc(f.x, f.y, 1.5, 0, Math.PI*2);
                        ctx.fill();
                    }
                }
                ctx.restore();
            }
            
            // Pétalos voladores
            for(let i = 0; i < this.petals.length; i++) {
                let p = this.petals[i];
                if (p.active) {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.angle);
                    
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    // Forma de lágrima/pétalo
                    ctx.moveTo(0, -4);
                    ctx.bezierCurveTo(4, -4, 4, 4, 0, 6);
                    ctx.bezierCurveTo(-4, 4, -4, -4, 0, -4);
                    ctx.fill();
                    
                    ctx.restore();
                }
            }
        },
        
        onResize: function(w, h) {
            this.width = w;
            this.height = h;
        }
    };

    if (window.NOVIA) {
        window.NOVIA.register('particles', Particles);
    }
})();
