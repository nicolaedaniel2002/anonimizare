// Anonimizare documente - program Windows.
// Pagina ruleaza din fisierele programului (app://local), iar orice conexiune la internet este blocata:
// documentele nu pot pleca de pe calculator.
const { app, BrowserWindow, protocol, Menu, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

const ROOT = path.join(__dirname, 'app');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm', '.gz': 'application/gzip', '.css': 'text/css' };

if (!app.requestSingleInstanceLock()) app.quit();

app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (!p || p === '/') p = '/index.html';
    const file = path.join(ROOT, path.normalize(p).replace(/^[\\/]+/, ''));
    if (!file.startsWith(ROOT)) return new Response('', { status: 403 });
    try {
      const data = await fs.promises.readFile(file);
      return new Response(data, { headers: { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' } });
    } catch (e) {
      return new Response('', { status: 404 });
    }
  });

  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(app|blob|data|devtools):/.test(d.url) }));

  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1280, height: 900, title: 'Anonimizare documente',
    icon: path.join(ROOT, 'icon-512.png'),
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.loadURL('app://local/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (url.startsWith('https://')) shell.openExternal(url); } });
});

app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
