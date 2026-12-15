// Lunna · versión estática de la landing (sin backend), para publicarla sola en un hosting estático (Vercel).
//
//   node landing/estatica.mjs   → landing/dist/
//
// Las tres pantallas de la portada pasan de iframes en vivo a capturas (recursos/capturas/, tomadas con la
// simulación) y los botones «Probar la simulación» llevan a las instrucciones del repositorio para correrla.
// El original (landing/index.html) no cambia: con el backend sigue mostrando las interfaces en vivo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(AQUI, 'dist');
const REPO = 'https://github.com/DinDevJ/lunna#readme';

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(path.join(AQUI, 'recursos'), path.join(DIST, 'recursos'), { recursive: true });

const cambiar = (texto, de, a, nombre) => {
  if (!texto.includes(de)) throw new Error(`estatica: no encontré «${nombre}»; revisa el script tras cambiar la landing`);
  return texto.split(de).join(a);
};

let html = fs.readFileSync(path.join(AQUI, 'index.html'), 'utf8');
html = html.replace('<html ', '<html data-estatica ');
const capturas = [
  [/<iframe data-src="\/app\/central\.html"[^>]*><\/iframe>\s*<button class="activar"[^>]*>[^<]*<\/button>/, 'central', 'Captura de la computadora central de Lunna con la tripulación simulada', 'Screenshot of the Lunna central computer with the simulated crew'],
  [/<iframe data-src="\/app\/"[^>]*><\/iframe>\s*<button class="activar"[^>]*>[^<]*<\/button>/, 'cel', 'Captura de la app del celular de Lunna', 'Screenshot of the Lunna phone app'],
  [/<iframe data-src="\/reloj\/[^"]*"[^>]*><\/iframe>\s*<button class="activar"[^>]*>[^<]*<\/button>/, 'reloj', 'Captura del reloj de Lunna en modo sueño', 'Screenshot of the Lunna watch in sleep mode'],
];
for (const [re, archivo, alt, altEn] of capturas) {
  if (!re.test(html)) throw new Error(`estatica: no encontré el iframe «${archivo}»`);
  html = html.replace(re, `<img src="recursos/capturas/${archivo}.webp" alt="${alt}" data-en-alt="${altEn}" decoding="async">`);
}
html = cambiar(html, 'Son las interfaces reales, funcionando ahora con la tripulación simulada.',
  'Son capturas de las interfaces reales con la tripulación simulada.', 'bajada ES');
html = cambiar(html, 'These are the real interfaces, running right now with the simulated crew.',
  'These are screenshots of the real interfaces with the simulated crew.', 'bajada EN');
// La simulación necesita el backend: los botones llevan a las instrucciones para correrla.
html = html.replace(/data-ruta="\/simulador" href="\/simulador"/g, `href="${REPO}"`);
html = html.replace(/href="\/simulador"/g, `href="${REPO}"`);
html = cambiar(html, 'data-en="Try the simulation">Probar simulación</a>', 'data-en="View the code ↗">Ver el código ↗</a>', 'botón del menú');
html = cambiar(html, 'data-en="Try the simulation ↗">Probar la simulación ↗</a>', 'data-en="How to run the simulation ↗">Cómo correr la simulación ↗</a>', 'botón grande');
html = cambiar(html, '</head>', `  <style>
    .pantalla > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .pantalla-libre > img { object-fit: contain; }
    [data-estatica] .pantalla::after { display: none; }
  </style>
</head>`, '</head>');
fs.writeFileSync(path.join(DIST, 'index.html'), html);

let js = fs.readFileSync(path.join(AQUI, 'main.js'), 'utf8');
js = cambiar(js, "const pantallas = $$('.pantalla');",
  "const pantallas = document.documentElement.hasAttribute('data-estatica') ? [] : $$('.pantalla');", 'pantallas');
fs.writeFileSync(path.join(DIST, 'main.js'), js);
fs.copyFileSync(path.join(AQUI, 'styles.css'), path.join(DIST, 'styles.css'));
console.log('estatica: landing/dist lista');
