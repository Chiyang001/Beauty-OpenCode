const {app,BrowserWindow,ipcMain,dialog,shell,screen}=require('electron'),path=require('node:path');
const patch=require('./patch.cjs');let window,busy=false;
const {Worker}=require('node:worker_threads');
function switchMode(folder,mode){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(path.join(__dirname,'apply-worker.cjs'),{workerData:{folder,mode}});
    worker.once('message',resolve);
    worker.once('error',reject);
    worker.once('exit',code=>reject(Error('切换进程提前结束，退出码 '+code)));
  });
}
app.whenReady().then(()=>{
  // Electron already reports work area and window bounds in device-independent pixels.
  const area=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const width=Math.min(1200,area.width-24),height=Math.min(820,area.height-24);
  window=new BrowserWindow({
    width,height,minWidth:Math.min(840,width),minHeight:Math.min(640,height),
    x:area.x+Math.floor((area.width-width)/2),y:area.y+Math.floor((area.height-height)/2),
    backgroundColor:'#151719',title:'Beauty OpenCode',icon:path.join(__dirname,'../assets/icon.png'),autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  window.loadFile(path.join(__dirname,'index.html'));window.on('close',event=>{if(busy)event.preventDefault();});
  ipcMain.handle('open-external',(_,url)=>{if(!['https://github.com/Chiyang001?tab=repositories','https://space.bilibili.com/404891612'].includes(url))throw Error('无效链接');return shell.openExternal(url);});
  ipcMain.handle('inspect',(_,folder)=>({...patch.inspect(folder||patch.defaultFolder),folder:folder||patch.defaultFolder}));
  ipcMain.handle('choose',async()=>{const result=await dialog.showOpenDialog(window,{title:'选择 OpenCode 安装目录',properties:['openDirectory']});return result.canceled?null:result.filePaths[0];});
  ipcMain.handle('apply',async(_,folder,mode)=>{
    if(busy)throw Error('正在切换，请稍候');
    if(!['classic','modern'].includes(mode))throw Error('无效模式');
    busy=true;
    try{return await switchMode(folder,mode);}
    finally{busy=false;}
  });
  ipcMain.handle('launch',async(_,folder)=>{if(busy)throw Error('正在切换');const error=await shell.openPath(path.join(folder,'OpenCode.exe'));if(error)throw Error(error);});
  window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
});app.on('window-all-closed',()=>app.quit());
