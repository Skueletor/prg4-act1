// Preload: corre en un contexto aislado antes de cargar la web.
// Expone una API mínima y segura al renderer usando contextBridge.
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  // Abre un archivo de texto con el diálogo nativo de sistema.
  openFile: () => ipcRenderer.invoke('dialog:openFile'),

  // Guarda contenido en un archivo utilizando diálogo de "Guardar como".
  saveFile: (content, defaultPath) => ipcRenderer.invoke('dialog:saveFile', { content, defaultPath })
})
