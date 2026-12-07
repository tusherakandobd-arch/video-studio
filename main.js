const { app, BrowserWindow, shell, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

// audio/video bina click-e play korte dey (preview ar export er jonno)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: '#0b0d12',
    title: 'Video Studio',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  // bahirer link browser e khulbe
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

// Video save: webm sorasori, mp4 hole ffmpeg diye H.264 + AAC (shob player e voice/music shunbe)
ipcMain.handle('save-video', async (e, buf, name, fmt, fps) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const r = await dialog.showSaveDialog(win, {
    defaultPath: name + '.' + fmt,
    filters: [{ name: fmt.toUpperCase(), extensions: [fmt] }]
  });
  if (r.canceled || !r.filePath) return { canceled: true };
  const data = Buffer.from(buf);
  if (fmt === 'webm') { fs.writeFileSync(r.filePath, data); return { ok: true, path: r.filePath }; }
  let ff;
  try { ff = require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked'); }
  catch (err) { return { error: 'ffmpeg paoa jayni' }; }
  const tmp = path.join(os.tmpdir(), 'vs-' + Date.now() + '.webm');
  fs.writeFileSync(tmp, data);
  return await new Promise((resolve) => {
    const p = spawn(ff, ['-y', '-i', tmp, '-vf', 'fps=' + (fps || 30),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', r.filePath]);
    let log = '';
    p.stderr.on('data', (d) => { log += d; });
    p.on('error', (x) => resolve({ error: x.message }));
    p.on('close', (code) => {
      try { fs.unlinkSync(tmp); } catch (_) {}
      resolve(code === 0 ? { ok: true, path: r.filePath } : { error: log.slice(-300) });
    });
  });
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
