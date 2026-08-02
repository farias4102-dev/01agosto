(function(window) {
    'use strict';

    // 30 poemas originales en español, inspirados en diferentes flores y cualidades.
    const POEMS = [
        // Tulipán Amarillo (0-2): Alegría serena, luz, calidez
        { index: 0, flower: 'Tulipán Amarillo', title: 'I', lines: [
            'Como el primer rayo de sol que toca la tierra,',
            'así es la sonrisa que ofreces al mundo.',
            'Un brillo dorado que no quema,',
            'sino que abraza en silencio.'
        ]},
        { index: 1, flower: 'Tulipán Amarillo', title: 'II', lines: [
            'En la quietud de la mañana',
            'una copa dorada se abre al viento.',
            'Guarda en su interior la luz de los días mansos,',
            'esos donde basta con respirar.'
        ]},
        { index: 2, flower: 'Tulipán Amarillo', title: 'III', lines: [
            'No necesitas el bullicio para ser notada.',
            'Tu calidez es como la miel que cae lento,',
            'suavizando las aristas del tiempo,',
            'y devolviéndole a la vista su color.'
        ]},

        // Tulipán Rojo (3-5): Pasión suave, presencia innegable, profundidad
        { index: 3, flower: 'Tulipán Rojo', title: 'IV', lines: [
            'Un trazo escarlata sobre el lienzo del prado,',
            'así te sostienes, firme ante el viento.',
            'Hay una fuerza que arde en lo profundo,',
            'una presencia que no pide permiso.'
        ]},
        { index: 4, flower: 'Tulipán Rojo', title: 'V', lines: [
            'El rubí no se jacta de su brillo,',
            'simplemente es.',
            'Como esa mirada tuya,',
            'que detiene el reloj y ancla el instante.'
        ]},
        { index: 5, flower: 'Tulipán Rojo', title: 'VI', lines: [
            'Bebe de la tierra su secreto más antiguo,',
            'y lo convierte en pétalos de seda.',
            'Cada latido de este carmesí callado,',
            'es un suspiro que el mundo retiene.'
        ]},

        // Tulipán Celeste (6-8): Ensueño, levedad, misterio diáfano
        { index: 6, flower: 'Tulipán Celeste', title: 'VII', lines: [
            'Pareciera que el cielo mismo',
            'ha bajado a descansar en tu tallo.',
            'Un reflejo de nubes despejadas,',
            'una promesa de días serenos.'
        ]},
        { index: 7, flower: 'Tulipán Celeste', title: 'VIII', lines: [
            'La fragilidad es a veces',
            'la armadura más fuerte.',
            'Un azul pálido que resiste la tormenta,',
            'porque sabe doblarse sin romperse.'
        ]},
        { index: 8, flower: 'Tulipán Celeste', title: 'IX', lines: [
            'Si el agua soñara,',
            'soñaría con tener tu forma.',
            'Un cuenco de rocío suspendido,',
            'que guarda en su fondo el eco del mar.'
        ]},

        // Lavanda (9-11): Calma, aroma de los recuerdos, paz
        { index: 9, flower: 'Lavanda', title: 'X', lines: [
            'Hay un perfume que adormece la angustia,',
            'un tono violeta que canta a media voz.',
            'Así es tu compañía,',
            'un bálsamo invisible que aquieta la mente.'
        ]},
        { index: 10, flower: 'Lavanda', title: 'XI', lines: [
            'Danzan espigas al ritmo del atardecer.',
            'No hay prisa en su movimiento.',
            'Todo encuentra su centro,',
            'cuando tu esencia flota en el aire.'
        ]},
        { index: 11, flower: 'Lavanda', title: 'XII', lines: [
            'Es un color tejido con la noche y el día,',
            'un puente entre el sueño y la vigilia.',
            'Quien se detiene a tu lado,',
            'aprende de nuevo el arte de respirar.'
        ]},

        // Peonía (12-14): Abundancia, generosidad, suavidad compleja
        { index: 12, flower: 'Peonía', title: 'XIII', lines: [
            'Capa sobre capa de delicadeza,',
            'un laberinto de seda que se niega a la prisa.',
            'Conocer tu alma es apartar pétalos,',
            'y encontrar cada vez algo más hermoso.'
        ]},
        { index: 13, flower: 'Peonía', title: 'XIV', lines: [
            'La belleza no siempre es sencilla,',
            'a veces es una explosión de texturas.',
            'Como esa forma tuya de abrazar el mundo,',
            'con mil brazos invisibles y un corazón vasto.'
        ]},
        { index: 14, flower: 'Peonía', title: 'XV', lines: [
            'El rubor de tus hojas no miente,',
            'es la vida misma celebrando su forma.',
            'Un instante de gracia infinita,',
            'congelado en volantes de papel rosa.'
        ]},

        // Rosa (15-17): Clásico, misterio guardado, elegancia atemporal
        { index: 15, flower: 'Rosa', title: 'XVI', lines: [
            'Entre sombras y espinas',
            'se guarda el tesoro más suave.',
            'No cualquiera llega a tu centro,',
            'pero quien lo hace, se queda para siempre.'
        ]},
        { index: 16, flower: 'Rosa', title: 'XVII', lines: [
            'El rocío te adorna de plata temprana.',
            'Tu silencio es un poema que todos conocen,',
            'pero que solo unos pocos logran entender,',
            'cuando te abres, confiada, a la luz.'
        ]},
        { index: 17, flower: 'Rosa', title: 'XVIII', lines: [
            'Hay una corona que no requiere oro,',
            'se teje con terciopelo y paciencia.',
            'Eres la reina del jardín callado,',
            'donde la nostalgia encuentra refugio.'
        ]},

        // Lirio (18-20): Pureza, líneas claras, dignidad, esperanza
        { index: 18, flower: 'Lirio', title: 'XIX', lines: [
            'Blanco y altivo, rompiendo la niebla.',
            'Tu postura es una declaración de paz.',
            'En un mundo inclinado por el viento,',
            'tú te mantienes vertical y sereno.'
        ]},
        { index: 19, flower: 'Lirio', title: 'XX', lines: [
            'Las líneas de tu rostro son caminos claros,',
            'sin enredos, sin dudas oscuras.',
            'Como la verdad dicha en voz baja,',
            'así de nítida es la luz que proyectas.'
        ]},
        { index: 20, flower: 'Lirio', title: 'XX1', lines: [
            'Tres pétalos que miran a las estrellas.',
            'Una geometría de gracia imposible.',
            'Allí donde creces, la tristeza se olvida,',
            'y la esperanza recobra su nombre.'
        ]},

        // Margarita (21-23): Sencillez, resiliencia, alegría pura
        { index: 21, flower: 'Margarita', title: 'XXII', lines: [
            'Un sol diminuto rodeado de nieve,',
            'la simpleza es tu mayor sofisticación.',
            'No pides más que un trozo de tierra',
            'para devolver un universo de alegría.'
        ]},
        { index: 22, flower: 'Margarita', title: 'XXIII', lines: [
            'Me quiere, no me quiere.',
            'El juego eterno del tiempo sobre tus hojas.',
            'Pero tu corazón siempre amarillo y pleno,',
            'sabe que el amor es el origen de todo.'
        ]},
        { index: 23, flower: 'Margarita', title: 'XXIV', lines: [
            'Creces donde otros se rinden.',
            'Una sonrisa silvestre en el borde del camino.',
            'Demostrando que la verdadera belleza,',
            'nunca necesita ser cultivada en jaulas.'
        ]},

        // Hortensia (24-26): Comunidad, matices de agua, comprensión
        { index: 24, flower: 'Hortensia', title: 'XXV', lines: [
            'No es una flor, sino muchas abrazadas.',
            'Una esfera de pequeñas voluntades,',
            'que juntas forman un universo de acuarela,',
            'donde cada gota de agua es un nuevo matiz.'
        ]},
        { index: 25, flower: 'Hortensia', title: 'XXVI', lines: [
            'Cambias de color con el secreto de la tierra.',
            'Azul, violeta, rosa, nieve.',
            'Te adaptas, comprendes y floreces,',
            'sintiendo todo sin perder tu forma.'
        ]},
        { index: 26, flower: 'Hortensia', title: 'XXVII', lines: [
            'Bajo la sombra, brillas más fuerte.',
            'Una nube atrapada en el follaje oscuro.',
            'Enseñas que no hay que temerle al invierno,',
            'porque el agua siempre guarda memoria.'
        ]},

        // Flor Silvestre (27-29): Libertad, viento, lo inesperado
        { index: 27, flower: 'Flor Silvestre', title: 'XXVIII', lines: [
            'No tienes nombre de enciclopedia,',
            'pero el viento te reconoce de inmediato.',
            'Naces de la libertad y del azar,',
            'un verso suelto en medio de la prosa.'
        ]},
        { index: 28, flower: 'Flor Silvestre', title: 'XXIX', lines: [
            'Tu belleza está en lo inesperado.',
            'En asomarte entre las grietas de la piedra,',
            'recordándole a quien camina apurado,',
            'que la vida siempre encuentra una rendija.'
        ]},
        { index: 29, flower: 'Flor Silvestre', title: 'XXX', lines: [
            'No duras mil años, ni falta que hace.',
            'Tu instante es tan pleno y tan libre,',
            'que contienes la eternidad entera',
            'en una sola tarde de sol.'
        ]}
    ];

    const Poems = {
        overlay: null,
        container: null,
        flowerName: null,
        textContainer: null,
        isAnimating: false,

        init: function(novia) {
            this.novia = novia;
            this.overlay = document.getElementById('poem-overlay');
            this.container = document.getElementById('poem-container');
            this.flowerName = document.getElementById('poem-flower-name');
            this.textContainer = document.getElementById('poem-text');

            // Cerrar al hacer click fuera del contenedor
            this.overlay.addEventListener('click', (e) => {
                if (e.target === this.overlay && NOVIA.state.phase === 'poem' && !this.isAnimating) {
                    this.hide();
                }
            });

            // Cerrar con Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && NOVIA.state.phase === 'poem' && !this.isAnimating) {
                    this.hide();
                }
            });
        },

        update: function(dt, time) {
            // Manejado por GSAP y DOM
        },

        show: function(poemIndex) {
            if (this.isAnimating) return;

            const poem = POEMS[poemIndex];
            if (!poem) return;

            NOVIA.state.phase = 'poem';
            NOVIA.state.activePoem = poemIndex;
            this.isAnimating = true;

            // Configurar contenido
            this.flowerName.textContent = poem.flower;
            this.textContainer.innerHTML = '';

            // Timeline GSAP
            const tl = gsap.timeline({
                onComplete: () => {
                    this.isAnimating = false;
                }
            });

            // Activar overlay
            this.overlay.classList.remove('hidden');
            this.overlay.classList.add('active');

            // Estados iniciales
            gsap.set(this.overlay, { opacity: 0 });
            gsap.set(this.container, { scale: 0.95 });
            gsap.set(this.flowerName, { opacity: 0 });

            // Animaciones
            tl.to(this.overlay, { opacity: 1, duration: 0.8 }, 0);
            tl.to(this.container, { scale: 1.0, duration: 0.6, ease: 'power2.out' }, 0.2);
            tl.to(this.flowerName, { opacity: 1, duration: 0.5 }, 0.4);

            // Revelar cada línea del poema
            poem.lines.forEach((lineText, index) => {
                const lineSpan = document.createElement('span');
                lineSpan.className = 'poem-line';
                lineSpan.textContent = lineText;
                this.textContainer.appendChild(lineSpan);

                gsap.set(lineSpan, { opacity: 0, y: 10 });

                tl.to(lineSpan, {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    ease: 'power1.out'
                }, 0.8 + (index * 0.6));
            });

            tl.to({}, { duration: 0.5 });
        },

        hide: function() {
            if (this.isAnimating) return;
            this.isAnimating = true;

            const lines = this.textContainer.querySelectorAll('.poem-line');

            const tl = gsap.timeline({
                onComplete: () => {
                    this.overlay.classList.remove('active');
                    this.overlay.classList.add('hidden');
                    NOVIA.state.activePoem = -1;
                    NOVIA.state.phase = 'garden';
                    this.isAnimating = false;

                    // Verificar si se descubrieron todos los poemas
                    if (NOVIA.state.discoveredPoems.size >= NOVIA.state.totalPoems) {
                        NOVIA.triggerFinale();
                    }
                }
            });

            tl.to([lines, this.flowerName], { opacity: 0, duration: 0.5 }, 0);
            tl.to(this.container, { scale: 0.95, duration: 0.4, ease: 'power2.in' }, 0.2);
            tl.to(this.overlay, { opacity: 0, duration: 0.8 }, 0.4);
        }
    };

    if (window.NOVIA && window.NOVIA.register) {
        window.NOVIA.register('poems', Poems);
    }

})(window);
