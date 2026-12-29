const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const APP_DIR = path.join(__dirname, 'app');
const HOME = 'app://finance-tracker/index.html';
let win;

// A fixed private address keeps saved data in the same place across updates.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

function serveFile(request) {
  const file = path.normalize(path.join(APP_DIR, decodeURIComponent(new URL(request.url).pathname)));
  if (!file.startsWith(APP_DIR + path.sep)) return new Response('Not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString()).catch(() => new Response('Not found', { status: 404 }));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 880, minWidth: 380, minHeight: 500,
    title: 'Finance Tracker',
    icon: path.join(APP_DIR, 'icon.png'),
    backgroundColor: '#1B2413',
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), devTools: false, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('context-menu', (e, p) => {
    const items = [];
    if (p.isEditable) items.push({ role: 'cut' }, { role: 'copy' }, { role: 'paste' });
    else if (p.selectionText) items.push({ role: 'copy' });
    if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
  });
  win.loadURL(HOME);
}

ipcMain.on('confirm', (e, message) => {
  e.returnValue = dialog.showMessageBoxSync(win, {
    type: 'question', title: 'Finance Tracker', message, buttons: ['OK', 'Cancel'], defaultId: 0, cancelId: 1, noLink: true
  }) === 0;
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    protocol.handle('app', serveFile);
    createWindow();
  });
}
