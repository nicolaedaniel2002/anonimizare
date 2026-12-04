// Pregateste folderul app/: pagina din radacina depozitului + bibliotecile copiate local (fara internet).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const app = path.join(__dirname, 'app');
const lib = path.join(app, 'lib');
const nm = (p) => path.join(__dirname, 'node_modules', p);

fs.rmSync(app, { recursive: true, force: true });
fs.mkdirSync(path.join(lib, 'core'), { recursive: true });
fs.mkdirSync(path.join(lib, 'lang'), { recursive: true });

const cp = (from, to) => fs.copyFileSync(nm(from), path.join(lib, to));
cp('jszip/dist/jszip.min.js', 'jszip.min.js');
cp('pdfjs-dist/build/pdf.min.js', 'pdf.min.js');
cp('pdfjs-dist/build/pdf.worker.min.js', 'pdf.worker.min.js');
cp('jspdf/dist/jspdf.umd.min.js', 'jspdf.umd.min.js');
cp('tesseract.js/dist/tesseract.min.js', 'tesseract.min.js');
cp('tesseract.js/dist/worker.min.js', 'worker.min.js');
for (const f of fs.readdirSync(nm('tesseract.js-core'))) {
  if (/\.(js|wasm)$/.test(f)) fs.copyFileSync(path.join(nm('tesseract.js-core'), f), path.join(lib, 'core', f));
}
cp('@tesseract.js-data/ron/4.0.0_best_int/ron.traineddata.gz', 'lang/ron.traineddata.gz');
fs.copyFileSync(path.join(root, 'icon-512.png'), path.join(app, 'icon-512.png'));
fs.copyFileSync(path.join(root, 'icon-192.png'), path.join(app, 'icon-192.png'));

let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const R = (a, b) => { if (!h.includes(a)) throw new Error('Nu gasesc in index.html: ' + a); h = h.split(a).join(b); };
R('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', 'lib/jszip.min.js');
R('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', 'lib/pdf.worker.min.js');
R('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'lib/pdf.min.js');
R('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'lib/jspdf.umd.min.js');
R("workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js'", "workerPath:'app://local/lib/worker.min.js', workerBlobURL:false");
R("corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1'", "corePath:'app://local/lib/core'");
R('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js', 'lib/tesseract.min.js');
R('https://cdn.jsdelivr.net/npm/@tesseract.js-data/ron/4.0.0_best_int', 'app://local/lib/lang');
R("if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});", '');
h = h.replace(/<link[^>]*fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g, '').replace(/<link rel="manifest"[^>]*>\n?/, '');
fs.mkdirSync(path.join(lib, 'fonts'), { recursive: true });
for (const [pkg, file] of [['comfortaa', 'comfortaa-latin-700-normal.woff2'], ['space-grotesk', 'space-grotesk-latin-700-normal.woff2'], ['space-grotesk', 'space-grotesk-latin-500-normal.woff2']]) {
  fs.copyFileSync(nm('@fontsource/' + pkg + '/files/' + file), path.join(lib, 'fonts', file));
}
h = h.replace('</head>', "<style>@font-face{font-family:'Comfortaa';font-weight:700;src:url(lib/fonts/comfortaa-latin-700-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:700;src:url(lib/fonts/space-grotesk-latin-700-normal.woff2) format('woff2')}@font-face{font-family:'Space Grotesk';font-weight:500;src:url(lib/fonts/space-grotesk-latin-500-normal.woff2) format('woff2')}</style>\n</head>");
if (/https:\/\/cdn/.test(h)) throw new Error('A ramas o adresa de internet in pagina');
fs.writeFileSync(path.join(app, 'index.html'), h);
console.log('app/ pregatit');
