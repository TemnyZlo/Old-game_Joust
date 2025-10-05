export class SoundManager {
    constructor() {
        this.audioContext = null;
        this.sounds = new Map();
        this.volume = 0.7;
        this.init();
    }

    async init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSpaceSounds();
        } catch (error) {
            console.log('Audio not supported, using fallback sounds');
            this.createFallbackSounds();
        }
    }

    createSpaceSounds() {
        // Create space communication sounds
        this.sounds.set('comm1', this.createSpaceCommSound(220, 0.3)); // Low space comm
        this.sounds.set('comm2', this.createSpaceCommSound(330, 0.25)); // Medium space comm
        this.sounds.set('comm3', this.createSpaceCommSound(440, 0.2)); // High space comm
        
        // Create space engine malfunction sounds
        this.sounds.set('malfunction1', this.createMalfunctionSound(80, 0.4)); // Deep malfunction
        this.sounds.set('malfunction2', this.createMalfunctionSound(120, 0.35)); // Medium malfunction
        this.sounds.set('malfunction3', this.createMalfunctionSound(60, 0.5)); // Long malfunction
        
        // Create thruster boost sounds
        this.sounds.set('thruster1', this.createThrusterSound(150, 0.15));
        this.sounds.set('thruster2', this.createThrusterSound(180, 0.12));
        
        // Create space landing sounds
        this.sounds.set('landing', this.createSpaceLandingSound());
        
        // Create space collision sounds
        this.sounds.set('collision', this.createSpaceCollisionSound());
        this.sounds.set('victory', this.createVictoryComm());
    }

    createSpaceCommSound(frequency, duration) {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            const modulator = this.audioContext.createOscillator();
            const modulatorGain = this.audioContext.createGain();
            
            // Space communication characteristics
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.5, this.audioContext.currentTime + duration);
            
            // Add space-like modulation
            modulator.type = 'sine';
            modulator.frequency.setValueAtTime(5, this.audioContext.currentTime);
            modulatorGain.gain.setValueAtTime(50, this.audioContext.currentTime);
            
            modulator.connect(modulatorGain);
            modulatorGain.connect(oscillator.frequency);
            
            // Filter for space communication sound
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1200, this.audioContext.currentTime);
            filter.Q.setValueAtTime(3, this.audioContext.currentTime);
            
            // Volume envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.6, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
            modulator.start(this.audioContext.currentTime);
            modulator.stop(this.audioContext.currentTime + duration);
        };
    }

    createMalfunctionSound(frequency, duration) {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            const noiseBuffer = this.createNoiseBuffer();
            const noiseSource = this.audioContext.createBufferSource();
            const noiseGain = this.audioContext.createGain();
            
            // Main malfunction tone
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(frequency * 0.3, this.audioContext.currentTime + duration);
            
            // Add noise for realistic malfunction texture
            noiseSource.buffer = noiseBuffer;
            noiseGain.gain.setValueAtTime(this.volume * 0.4, this.audioContext.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            // Low-pass filter for space engine effect
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(300, this.audioContext.currentTime);
            filter.Q.setValueAtTime(3, this.audioContext.currentTime);
            
            // Volume envelope with sputtering effect
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, this.audioContext.currentTime + 0.02);
            
            // Create sputtering effect
            for (let i = 0; i < duration * 10; i++) {
                const time = this.audioContext.currentTime + (i * 0.1);
                if (time < this.audioContext.currentTime + duration) {
                    gainNode.gain.setValueAtTime(this.volume * (0.2 + Math.random() * 0.4), time);
                }
            }
            
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            noiseSource.connect(noiseGain);
            noiseGain.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
            noiseSource.start(this.audioContext.currentTime);
            noiseSource.stop(this.audioContext.currentTime + duration);
        };
    }

    createThrusterSound(frequency, duration) {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            const noiseBuffer = this.createNoiseBuffer();
            const noiseSource = this.audioContext.createBufferSource();
            const noiseGain = this.audioContext.createGain();
            
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(frequency * 2, this.audioContext.currentTime + duration);
            
            // Add thruster noise
            noiseSource.buffer = noiseBuffer;
            noiseGain.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(200, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            noiseSource.connect(noiseGain);
            noiseGain.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
            noiseSource.start(this.audioContext.currentTime);
            noiseSource.stop(this.audioContext.currentTime + duration);
        };
    }

    createSpaceLandingSound() {
        return () => {
            if (!this.audioContext) return;
            
            const noiseBuffer = this.createNoiseBuffer();
            const noiseSource = this.audioContext.createBufferSource();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            const oscillator = this.audioContext.createOscillator();
            const oscGain = this.audioContext.createGain();
            
            noiseSource.buffer = noiseBuffer;
            
            // Add metallic landing sound
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.3);
            
            oscGain.gain.setValueAtTime(0, this.audioContext.currentTime);
            oscGain.gain.linearRampToValueAtTime(this.volume * 0.3, this.audioContext.currentTime + 0.01);
            oscGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(600, this.audioContext.currentTime);
            filter.Q.setValueAtTime(2, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.4, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            noiseSource.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.connect(oscGain);
            oscGain.connect(this.audioContext.destination);
            
            noiseSource.start(this.audioContext.currentTime);
            noiseSource.stop(this.audioContext.currentTime + 0.3);
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        };
    }

    createSpaceCollisionSound() {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode2 = this.audioContext.createGain();
            const noiseBuffer = this.createNoiseBuffer();
            const noiseSource = this.audioContext.createBufferSource();
            const noiseGain = this.audioContext.createGain();
            
            // Main collision sound
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);
            
            // Secondary collision harmonic
            oscillator2.type = 'sawtooth';
            oscillator2.frequency.setValueAtTime(600, this.audioContext.currentTime);
            oscillator2.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.3);
            
            // Add impact noise
            noiseSource.buffer = noiseBuffer;
            noiseGain.gain.setValueAtTime(this.volume * 0.4, this.audioContext.currentTime);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(this.volume * 0.6, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            gainNode2.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode2.gain.linearRampToValueAtTime(this.volume * 0.4, this.audioContext.currentTime + 0.01);
            gainNode2.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            oscillator2.connect(gainNode2);
            gainNode2.connect(this.audioContext.destination);
            noiseSource.connect(noiseGain);
            noiseGain.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
            oscillator2.start(this.audioContext.currentTime);
            oscillator2.stop(this.audioContext.currentTime + 0.3);
            noiseSource.start(this.audioContext.currentTime);
            noiseSource.stop(this.audioContext.currentTime + 0.2);
        };
    }

    createVictoryComm() {
        return () => {
            if (!this.audioContext) return;
            
            // Play a series of victory communications
            setTimeout(() => this.playSound('comm2'), 0);
            setTimeout(() => this.playSound('comm3'), 200);
            setTimeout(() => this.playSound('comm1'), 400);
            setTimeout(() => this.playSound('comm2'), 600);
        };
    }

    createNoiseBuffer() {
        const bufferSize = this.audioContext.sampleRate * 0.1;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        return buffer;
    }

    createFallbackSounds() {
        // Fallback for browsers without Web Audio API
        const fallbackSounds = ['comm1', 'comm2', 'comm3', 'malfunction1', 'malfunction2', 'malfunction3', 'thruster1', 'thruster2', 'landing', 'collision', 'victory'];
        
        fallbackSounds.forEach(soundName => {
            this.sounds.set(soundName, () => {
                console.log(`🚀 ${soundName.toUpperCase()}! 🚀`);
            });
        });
    }

    playSound(soundName) {
        const sound = this.sounds.get(soundName);
        if (sound) {
            try {
                // Resume audio context if suspended (required by some browsers)
                if (this.audioContext && this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
                sound();
            } catch (error) {
                console.log(`Could not play ${soundName}:`, error);
            }
        }
    }

    playRandomComm() {
        const comms = ['comm1', 'comm2', 'comm3'];
        const randomComm = comms[Math.floor(Math.random() * comms.length)];
        this.playSound(randomComm);
    }

    playRandomMalfunction() {
        const malfunctions = ['malfunction1', 'malfunction2', 'malfunction3'];
        const randomMalfunction = malfunctions[Math.floor(Math.random() * malfunctions.length)];
        this.playSound(randomMalfunction);
    }

    playRandomThruster() {
        const thrusters = ['thruster1', 'thruster2'];
        const randomThruster = thrusters[Math.floor(Math.random() * thrusters.length)];
        this.playSound(randomThruster);
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    mute() {
        this.previousVolume = this.volume;
        this.setVolume(0);
    }

    unmute() {
        this.setVolume(this.previousVolume || 0.7);
    }

    isMuted() {
        return this.volume === 0;
    }

    toggleMute() {
        if (this.isMuted()) {
            this.unmute();
        } else {
            this.mute();
        }
        return this.isMuted();
    }
}