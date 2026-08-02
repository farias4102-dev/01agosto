(function() {
  'use strict';

  // Sistema de audio basado en Web Audio API (música y ambientes procedurales)
  const Music = {
    ctx: null,
    musicBuffer: null,
    musicSource: null,
    musicGain: null,
    rainSource: null,
    rainGain: null,
    rainFilter: null,
    isMuted: false,
    isPlaying: false,
    novia: null,
    
    init: function(novia) {
      this.novia = novia;
      
      // Intentar configurar el toggle de audio en el DOM si existe
      const toggleBtn = document.getElementById('audio-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          this.toggleMute();
          // Actualizar icono visualmente (esto dependería de tu CSS/HTML real)
          toggleBtn.classList.toggle('muted', this.isMuted);
        });
      }
      
      // La inicialización real del AudioContext ocurre en el primer click
      // o cuando play() es llamado, debido a las políticas de autoplay.
    },
    
    _initContext: function() {
      if (this.ctx) return Promise.resolve();
      
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0;
        this.musicGain.connect(this.ctx.destination);
        
        // Preparar la lluvia procedural inmediatamente
        this._setupRain();
        
        // Cargar el archivo de música de fondo
        return this._loadMusic('assets/audio/Sweet Dreams, TN.mp3');
      } catch (e) {
        console.warn("Web Audio API no soportada en este navegador.", e);
        return Promise.reject(e);
      }
    },
    
    _loadMusic: function(url) {
      return fetch(url)
        .then(response => {
          if (!response.ok) throw new Error("Audio file not found");
          return response.arrayBuffer();
        })
        .then(arrayBuffer => this.ctx.decodeAudioData(arrayBuffer))
        .then(audioBuffer => {
          this.musicBuffer = audioBuffer;
          console.log("Música cargada correctamente.");
        })
        .catch(err => {
          console.warn("No se pudo cargar la música, el entorno usará solo sonido ambiental.", err);
        });
    },
    
    _setupRain: function() {
      // Generar ruido blanco para la lluvia procedural
      const bufferSize = this.ctx.sampleRate * 2; // 2 segundos de buffer
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        // Ruido aleatorio entre -1 y 1
        output[i] = Math.random() * 2 - 1;
      }
      
      this.rainSource = this.ctx.createBufferSource();
      this.rainSource.buffer = noiseBuffer;
      this.rainSource.loop = true;
      
      // Filtro Lowpass para suavizar el ruido blanco y que suene como lluvia cayendo
      this.rainFilter = this.ctx.createBiquadFilter();
      this.rainFilter.type = 'lowpass';
      this.rainFilter.frequency.value = 400; // Hz
      
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0; // Inicia silenciado
      
      this.rainSource.connect(this.rainFilter);
      this.rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.ctx.destination);
      
      this.rainSource.start(0);
    },
    
    play: function() {
      this._initContext().then(() => {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        
        this.isPlaying = true;
        
        // Reproducir música si está cargada
        if (this.musicBuffer) {
          if (this.musicSource) this.musicSource.stop();
          
          this.musicSource = this.ctx.createBufferSource();
          this.musicSource.buffer = this.musicBuffer;
          this.musicSource.loop = true;
          this.musicSource.connect(this.musicGain);
          this.musicSource.start(0);
        }
        
        // Fade in suave para todo el audio
        this._updateVolumes();
      });
    },
    
    pause: function() {
      if (!this.ctx || !this.isPlaying) return;
      
      this.isPlaying = false;
      const now = this.ctx.currentTime;
      
      // Fade out rápido al pausar
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.linearRampToValueAtTime(0, now + 1);
      
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.linearRampToValueAtTime(0, now + 1);
    },
    
    toggleMute: function() {
      this.isMuted = !this.isMuted;
      this._updateVolumes();
    },
    
    _updateVolumes: function() {
      if (!this.ctx || !this.isPlaying) return;
      
      const now = this.ctx.currentTime;
      const targetMusicVol = this.isMuted ? 0 : 0.6;
      const targetRainVol = this.isMuted ? 0 : (this.novia.state.rainIntensity * 0.1);
      
      // Aplicar fade ins o outs
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.linearRampToValueAtTime(targetMusicVol, now + 3);
      
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.linearRampToValueAtTime(targetRainVol, now + 2);
    },
    
    update: function(dt, time) {
      if (!this.ctx || !this.isPlaying || this.isMuted) return;
      
      // Actualizar volumen de lluvia basado en la intensidad
      const targetRainVol = this.novia.state.rainIntensity * 0.1;
      this.rainGain.gain.setTargetAtTime(targetRainVol, this.ctx.currentTime, 0.5);
      
      // Lógica especial para el final
      if (this.novia.state.phase === 'finale') {
        const finaleElapsed = time - this.novia.state.finaleTime;
        // Si ha pasado mucho tiempo en el final, comenzar a desvanecer la música lentamente
        if (finaleElapsed > 5 && this.musicGain.gain.value > 0.01) {
          this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 4.0); // Constante de tiempo para fade de ~12s
        }
      }
    }
  };

  window.NOVIA.register('music', Music);

})();
