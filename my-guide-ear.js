/* Hands the microphone's sound to my-guide.js in small blocks. Nothing is kept here. */
registerProcessor("ns-ear", class extends AudioWorkletProcessor {
  constructor(){ super(); this.b = new Float32Array(2048); this.n = 0; }
  process(inputs){ var c = inputs[0] && inputs[0][0]; if(!c) return true; for(var i = 0; i < c.length; i++){ this.b[this.n++] = c[i]; if(this.n === 2048){ this.port.postMessage(this.b.slice()); this.n = 0; } } return true; }
});
