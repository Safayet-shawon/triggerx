// Optional sound for the intro, synthesised with Web Audio (no files). Off by default: browsers only allow audio
// after a click, so the "Sound" toggle creates the AudioContext. Cues: tick (words absorbed), whoosh (merge, rush),
// hit (the X's land), swell (arriving in the city).

function createSound() {
  let ac = null, master = null, noise = null, on = false;

  function init() {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
    ac = new Ctx(); master = ac.createGain(); master.gain.value = 0.7;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  const env = (g, t0, peak, attack, dur) => {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  };
  const noiseSrc = () => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s; };

  function whoosh(dur = 0.6, f0 = 300, f1 = 3000, peak = 0.35) {
    if (!on) return; const t = ac.currentTime;
    const src = noiseSrc(), bp = ac.createBiquadFilter(), g = ac.createGain();
    bp.type = 'bandpass'; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, peak, dur * 0.75, dur + 0.15);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.2);
  }
  function hit(peak = 0.9) {
    if (!on) return; const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.4);
    env(g, t, peak, 0.005, 0.55); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.6);
    const n = noiseSrc(), hp = ac.createBiquadFilter(), ng = ac.createGain();
    hp.type = 'highpass'; hp.frequency.value = 2500; env(ng, t, 0.25, 0.002, 0.08);
    n.connect(hp); hp.connect(ng); ng.connect(master); n.start(t); n.stop(t + 0.1);
  }
  function tick() {
    if (!on) return; const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(1200, t + 0.05);
    env(g, t, 0.12, 0.003, 0.07); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.1);
  }
  function swell() {
    if (!on) return; const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(55, t);
    env(g, t, 0.5, 0.08, 2.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 2.3);
    const n = noiseSrc(), lp = ac.createBiquadFilter(), ng = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(200, t + 2);
    env(ng, t, 0.18, 0.05, 2); n.connect(lp); lp.connect(ng); ng.connect(master); n.start(t); n.stop(t + 2.1);
  }

  return {
    get on() { return on; },
    enable() { if (!ac && !init()) return false; ac.resume(); on = true; return true; },
    disable() { on = false; if (ac) ac.suspend(); },
    resume() { if (ac && ac.state !== 'running') ac.resume(); },
    whoosh, hit, tick, swell,
  };
}
