// SHA-256 en JavaScript puro. Se usa solo cuando el navegador no ofrece crypto.subtle,
// por ejemplo al abrir la app desde el celular por http://192.168.x.x (no es "contexto seguro").
const primos: number[] = [];
for (let n = 2; primos.length < 64; n++) if (primos.every((p) => n % p)) primos.push(n);
const K = primos.map((p) => Math.floor((Math.cbrt(p) % 1) * 2 ** 32));
const H0 = primos.slice(0, 8).map((p) => Math.floor((Math.sqrt(p) % 1) * 2 ** 32));

const rotar = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256(datos: Uint8Array): Uint8Array {
  const largo = datos.length;
  const total = (((largo + 9 + 63) >> 6) << 6);
  const m = new Uint8Array(total);
  m.set(datos);
  m[largo] = 0x80;
  const vista = new DataView(m.buffer);
  vista.setUint32(total - 8, Math.floor((largo * 8) / 2 ** 32));
  vista.setUint32(total - 4, (largo * 8) >>> 0);

  const h = H0.slice();
  const w = new Array<number>(64);
  for (let i = 0; i < total; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = vista.getUint32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotar(w[t - 15], 7) ^ rotar(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotar(w[t - 2], 17) ^ rotar(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 64; t++) {
      const S1 = rotar(e, 6) ^ rotar(e, 11) ^ rotar(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[t] + w[t]) | 0;
      const S0 = rotar(a, 2) ^ rotar(a, 13) ^ rotar(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
  }
  const salida = new Uint8Array(32);
  const v = new DataView(salida.buffer);
  h.forEach((x, i) => v.setUint32(i * 4, x >>> 0));
  return salida;
}
