/* The desktop app. The campaign works without any server. "Play against others"
   starts the duel server inside this app and looks for other games in the network. */
const { app, BrowserWindow, protocol, ipcMain, Menu, net, shell } = require('electron');
const fs = require('fs/promises');
const path = require('path');
const server = require('../server.js');
const lan = require('../server/lan.js');
const { VERSION, isVersion, isNewer } = require('../public/js/version.js');

const ROOT = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.txt': 'text/plain; charset=utf-8' };
/* only the game's own files may run, whatever another player's server sends */
const POLICY = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'";
const HOME = 'game://wyrmgrave/index.html';       // fixed address, so saved campaigns are always found again
let win = null, own = null, target = null;        // own: address of our server, target: the server we talk to

protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
const first = app.requestSingleInstanceLock();
if (!first) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

/* game files come from the app itself, duel messages are passed on to the server */
async function answer(req) {
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) {
    if (!target) return new Response('{}', { status: 503 });
    try {
      const r = await fetch(target + url.pathname, { method: req.method, headers: { 'Content-Type': 'application/json' }, body: req.method === 'POST' ? await req.text() : undefined, signal: req.signal });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': r.headers.get('content-type') || 'application/json', 'Cache-Control': 'no-store' } });
    } catch { return new Response('{}', { status: 502 }); }
  }
  const file = path.join(ROOT, path.normalize(decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
  try { return new Response(await fs.readFile(file), { headers: { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Security-Policy': POLICY } }); }
  catch { return new Response('', { status: 404 }); }
}

/* only our own page may use these */
const handle = (name, f) => ipcMain.handle(name, (e, ...a) => (e.senderFrame?.url.startsWith('game://wyrmgrave/') ? f(...a) : null));
handle('host', async () => {
  try {
    if (!own) own = `http://127.0.0.1:${await server.start(undefined, true)}`;
    target = own;
    lan.listen(list => win?.webContents.send('games', list));
    return null;
  } catch (e) { return `This computer did not allow it (${e.code || e.message}).`; }
});
async function stop() { lan.deaf(); target = null; if (own) { own = null; await server.stop(); } }
handle('stop', () => { if (server.busy()) { lan.deaf(); target = null; } else return stop(); });   // others may still be fighting on this server
handle('use', url => {
  if (url === null) { target = own; return null; }
  if (!/^http:\/\/[a-z0-9.-]+:\d{1,5}$/i.test(String(url))) return 'This address does not look right.';
  target = url; return null;
});
handle('check', async text => {
  let u; try { u = new URL(/^https?:\/\//i.test(text) ? text : `http://${text}`); } catch { return { error: 'This address does not look right. It should look like 192.168.1.20:3000.' }; }
  if (u.protocol !== 'http:') return { error: 'The address has to start with http://' };
  const url = `http://${u.hostname}:${u.port || 3000}`;
  try {
    const j = await (await fetch(`${url}/api/info`, { signal: AbortSignal.timeout(5000) })).json();
    return j.game === 'wyrmgrave' ? { url } : { error: 'There is no Wyrmgrave server at this address.' };
  } catch { return { error: 'No answer from this address. Check that both computers are in the same network and that the firewall allows Wyrmgrave.' }; }
});
/* Is there a newer release? This is the only request the app sends to the internet. It is made here and
   not by the page, whose policy stays closed, and only the checked version number reaches the page.
   Without internet, or with any odd answer, there is simply no message. */
const RELEASE = 'https://api.github.com/repos/ahaemmig/Wyrmgrave/releases/latest';
const FILE = process.platform === 'darwin' ? 'Wyrmgrave-Mac.dmg' : 'Wyrmgrave-Setup.exe';
async function newest() {
  try {
    const r = await net.fetch(RELEASE, { credentials: 'omit', headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Wyrmgrave' }, signal: AbortSignal.timeout(10000) });
    if (!r.ok) return null;
    const j = await r.json(), v = String(j.tag_name).replace(/^v/, '');
    return isVersion(v) && isNewer(v, VERSION) && j.assets.some(a => a.name === FILE) ? v : null;
  } catch { return null; }
}
let news = null;
handle('update', () => (news ??= newest()));      // asked once per start
handle('download', () => shell.openExternal(`https://github.com/ahaemmig/Wyrmgrave/releases/latest/download/${FILE}`));
handle('quit', () => app.quit());

/* a Mac needs its menu for quitting, copying and pasting; elsewhere there is none */
const MENU = process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { label: 'View', submenu: [{ role: 'togglefullscreen' }] }, { role: 'windowMenu' }]) : null;

function open() {
  win = new BrowserWindow({ width: 1280, height: 800, minWidth: 420, minHeight: 560, backgroundColor: '#170e0f', title: 'Wyrmgrave', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' } });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('game://wyrmgrave/')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.on('closed', () => { win = null; });
  win.loadURL(HOME);
}
if (first) app.whenReady().then(() => { Menu.setApplicationMenu(MENU); protocol.handle('game', answer); open(); });
app.on('window-all-closed', () => app.quit());
/* tell the other player before the server goes away; quitting again only works once this event is over */
app.on('will-quit', e => { if (own) { e.preventDefault(); stop().catch(() => {}).then(() => setImmediate(() => app.quit())); } });
