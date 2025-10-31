// Renderer: maneja la UI y llama métodos expuestos por preload (window.api)
// Ejemplo didáctico: abrir/guardar archivos con diálogos nativos

(function () {
  /** @type {HTMLTextAreaElement} */
  let editor
  /** @type {HTMLSpanElement} */
  let filePathEl
  /** @type {HTMLSpanElement} */
  let lenBadge
  /** @type {HTMLSpanElement} */
  let linesBadge
  /** @type {HTMLButtonElement} */
  let openBtn
  /** @type {HTMLButtonElement} */
  let saveBtn
  /** @type {HTMLButtonElement} */
  let themeToggle

  const LS_KEYS = {
    content: 'mini-notes:content',
    path: 'mini-notes:path',
    theme: 'mini-notes:theme'
  }

  function setFilePath(p) {
    filePathEl.textContent = p || 'Sin archivo'
    filePathEl.title = p || 'Ruta actual del archivo'
    localStorage.setItem(LS_KEYS.path, p || '')
  }

  function updateCounters() {
    const txt = editor.value
    const len = txt.length
    const lines = txt ? txt.split(/\r?\n/).length : 0
    lenBadge.textContent = `${len} ${len === 1 ? 'carácter' : 'caracteres'}`
    linesBadge.textContent = `${lines} ${lines === 1 ? 'línea' : 'líneas'}`
  }

  function restoreState() {
    const saved = localStorage.getItem(LS_KEYS.content)
    const savedPath = localStorage.getItem(LS_KEYS.path)
    const savedTheme = localStorage.getItem(LS_KEYS.theme)

    if (saved != null) editor.value = saved
    if (savedPath) setFilePath(savedPath)
    if (savedTheme === 'dark' || savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', savedTheme)
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
    updateCounters()
  }

  function updateThemeButtonLabel() {
    const current = document.documentElement.getAttribute('data-theme')
    if (current === 'dark') themeToggle.textContent = 'Tema: Oscuro'
    else if (current === 'light') themeToggle.textContent = 'Tema: Claro'
    else {
      // Sin preferencia forzada: mostramos preferencia del sistema
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      themeToggle.textContent = `Tema: ${prefersLight ? 'Claro (sistema)' : 'Oscuro (sistema)'}`
    }
  }

  function setupThemeToggle() {
    // Inicializar etiqueta al cargar
    updateThemeButtonLabel()

    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme')
      // Alternamos entre 'light' y 'dark'. Si no hay nada, partimos del contrario al sistema
      if (current === 'dark') {
        document.documentElement.setAttribute('data-theme', 'light')
        localStorage.setItem(LS_KEYS.theme, 'light')
      } else if (current === 'light') {
        document.documentElement.setAttribute('data-theme', 'dark')
        localStorage.setItem(LS_KEYS.theme, 'dark')
      } else {
        const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        const next = prefersLight ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', next)
        localStorage.setItem(LS_KEYS.theme, next)
      }
      updateThemeButtonLabel()
    })
  }

  function setupEditorPersistence() {
    editor.addEventListener('input', () => {
      localStorage.setItem(LS_KEYS.content, editor.value)
      updateCounters()
    })
  }

  function suggestDefaultName() {
    const current = localStorage.getItem(LS_KEYS.path)
    if (current) return current
    // si no hay ruta previa, sugerimos una por defecto
    return 'nota.txt'
  }

  async function onOpen() {
    try {
      const result = await window.api.openFile()
      if (result?.canceled) return
      editor.value = result.content || ''
      setFilePath(result.filePath)
      localStorage.setItem(LS_KEYS.content, editor.value)
      updateCounters()
    } catch (err) {
      alert('No se pudo abrir el archivo. Revisa permisos o extensión.')
      console.error(err)
    }
  }

  async function onSave() {
    try {
      const defaultPath = suggestDefaultName()
      const result = await window.api.saveFile(editor.value, defaultPath)
      if (result?.canceled) return
      setFilePath(result.filePath)
    } catch (err) {
      alert('No se pudo guardar el archivo. Intenta con otra ubicación.')
      console.error(err)
    }
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    editor = document.getElementById('editor')
    filePathEl = document.getElementById('filePath')
    lenBadge = document.getElementById('lenBadge')
    linesBadge = document.getElementById('linesBadge')
    openBtn = document.getElementById('openBtn')
    saveBtn = document.getElementById('saveBtn')
    themeToggle = document.getElementById('themeToggle')

    restoreState()
  setupThemeToggle()
    setupEditorPersistence()

    openBtn.addEventListener('click', onOpen)
    saveBtn.addEventListener('click', onSave)
  })
})()
