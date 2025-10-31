// Archivo principal (proceso main) de Electron.
// Aquí creamos la ventana, configuramos seguridad (preload + contextIsolation)
// y manejamos funciones nativas como abrir/guardar archivos mediante IPC.
const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs/promises')

function createWindow() {
  const win = new BrowserWindow({
    width: 980,
    height: 680,
    minWidth: 720,
    minHeight: 480,
    backgroundColor: '#0b0b0b',
    titleBarStyle: 'hiddenInset', // look moderno con barra sutil
    webPreferences: {
      // Preload expone una API segura al renderer (sin habilitar Node.js directo)
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.loadFile('index.html')
}

// Handlers IPC: el renderer invoca estas funciones para usar diálogos nativos
ipcMain.handle('dialog:openFile', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Abrir archivo de texto',
    properties: ['openFile'],
    filters: [
      { name: 'Texto', extensions: ['txt', 'md', 'log'] },
      { name: 'Todos', extensions: ['*'] }
    ]
  })

  if (canceled || !filePaths?.length) return { canceled: true }

  const filePath = filePaths[0]
  const content = await fs.readFile(filePath, 'utf8')
  return { canceled: false, filePath, content }
})

ipcMain.handle('dialog:saveFile', async (_event, { content, defaultPath }) => {
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: 'Guardar como',
    defaultPath: defaultPath || 'nota.txt',
    filters: [
      { name: 'Texto', extensions: ['txt'] },
      { name: 'Markdown', extensions: ['md'] },
      { name: 'Todos', extensions: ['*'] }
    ]
  })

  if (canceled || !filePath) return { canceled: true }

  await fs.writeFile(filePath, content ?? '', 'utf8')
  return { canceled: false, filePath }
})

app.whenReady().then(createWindow)

// Comportamiento estándar en macOS: re-crear ventana al activar si no hay ninguna
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// Salir cuando se cierran todas las ventanas (excepto en macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
