
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Tomada 3 - Movie Tier List",
    backgroundColor: "#0a0a0c",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    // Remove o menu superior padrão para parecer um app nativo
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png')
  });

  // Carrega o arquivo principal
  win.loadFile('index.html');

  // Opcional: Abre o devtools se houver erro (comentar em produção)
  // win.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
