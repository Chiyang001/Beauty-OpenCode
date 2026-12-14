const fs=process.versions.electron?require('original-fs'):require('node:fs'),path=require('node:path'),{execFile}=require('node:child_process'),{promisify}=require('node:util');
const {Archive,sha,digest}=require('./asar.cjs');
// Electron's fs resolves bundled ASAR entries; original-fs is only for external archives.
const assetFs=require('node:fs');
const root=path.join(__dirname,'..'),asset=name=>assetFs.readFileSync(path.join(root,'assets',name));
const folders=['@opencode-aidesktop','@opencodedesktop','OpenCode'].map(name=>path.join(process.env.LOCALAPPDATA||'','Programs',name));
const defaultFolder=folders.find(dir=>fs.existsSync(path.join(dir,'OpenCode.exe'))&&fs.existsSync(paths(dir).a))||folders[0];
function paths(folder){const a=path.join(folder,'resources','app.asar');return {a,b:a+'.beauty-original',m:path.join(folder,'resources','beauty-opencode.json')};}
const supportedPackage=name=>['@opencode-ai/desktop','@opencode/desktop'].includes(name);
const presetIds=['cyber','wind','forest','latte','midnight','mono','ocean','sakura'];
const presetImage=id=>{const data=assetFs.readFileSync(path.join(root,'themes',id+'.png'));if(!data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('主题图片损坏，请使用完整的新版本工具：'+id);return data;};
function revision(){return sha(Buffer.concat([Buffer.from('beauty-shell-hooks-12'),asset('codex.css'),asset('codex-shell.js'),asset('codex-settings.js'),asset('theme-presets.js'),asset('codex-v2.css'),asset('codex-native-bridge.js'),asset('chinese-locale.json'),assetFs.readFileSync(path.join(__dirname,'chinese-locale.cjs')),assetFs.readFileSync(path.join(__dirname,'native-v2.cjs')),...presetIds.map(presetImage)]));}
function replace(source,old,next,count=1){if(source.split(old).length-1!==count)throw Error('资源挂载点不匹配：'+old);return source.split(old).join(next);}
function build(arc){const pkg=JSON.parse(arc.read('package.json'));if(!supportedPackage(pkg.name))throw Error('请选择 OpenCode Electron 安装目录');let html=arc.read('out/renderer/index.html').toString();if(html.includes('beauty-codex'))throw Error('原版备份中包含旧补丁');const names=[...arc.index.keys()],scripts=names.filter(n=>/^out\/renderer\/assets\/main-.*\.js$/.test(n)),styles=names.filter(n=>/^out\/renderer\/assets\/main-.*\.css$/.test(n));if(scripts.length!==1||styles.length!==1)throw Error('资源结构变化');let source=arc.read(scripts[0]).toString();if(!source.includes('function NewLayout(props) {'))return buildNativeV2(arc,pkg,html,scripts[0],styles[0],source);const hooks=[
['function NewLayout(props) {','function NewLayout(props) {\n  createBeautyShell();'],
['      async newDraft(draft, prompt, model) {','      async newDraft(draft, prompt, model) {\n        const existing = !prompt && !model && store2.find(tab => tab.type === "draft" && tab.server === draft.server && pathKey(tab.directory ?? "") === pathKey(draft.directory ?? ""));\n        if (existing) { navigateTab(existing); return existing; }'],
['function NewHome() {','function NewHome() {\n  if (!useLocation().search.includes("beautyOverview=1")) return BeautyHome();'],
['      sync2().session.evict(id2);','      sync2().session.evict(id2);\n      serverSync().homeSessions.remove(id2);'],
['      sessionIDs: [...removed]','      server: ServerConnection.key(sdk().server),\n      sessionIDs: [...removed]'],
['const openTitleEditor = () => {','const openTitleEditor = () => {\n    if (sessionID()) { beautyRename("重命名聊天", titleLabel() ?? "", async value => { const id=sessionID(); await titleMutation.mutateAsync({id,title:value}); document.dispatchEvent(new CustomEvent("beauty:session-renamed",{detail:{id,title:value}})); }); return; }'],
['onSelect: toggleHome','onSelect: () => document.dispatchEvent(new CustomEvent("beauty:toggle-sidebar"))']];for(const [old,next] of hooks)source=replace(source,old,next);source=replace(source,'setTitle("pendingRename", true);\n                                        setTitle("menuOpen", false);','setTitle("pendingRename", false);\n                                        setTitle("menuOpen", false);\n                                        requestAnimationFrame(openTitleEditor);',2);for(const [old,next] of [["return memo$2(() => !!!newSessionDesign())() && desktopSidePanelOpen();","return memo$2(() => !!!newSessionDesign())() && isDesktop();"],["return memo$2(() => !!isDesktop())() && (desktopV2ReviewOpen() || desktopFileTreeOpen());","return isDesktop();"],["!size2.active() && !ui.reviewSnap && !desktopInlineTerminalOnlyOpen()","!size2.active() && !desktopInlineTerminalOnlyOpen()"],["!props.size.active() && !props.reviewSnap","!props.size.active()"]])source=replace(source,old,next);for(const [old,next] of [["function SessionErrorFallback(props) {","function SessionErrorFallback(props) {\n  const beautyNavigate = useNavigate();"],["  if (isCurrentSessionNotFoundError(props.error, props.sessionID)) {","  if (isCurrentSessionNotFoundError(props.error, props.sessionID)) {\n    onMount(() => { closeTab(); beautyNavigate(\"/\", { replace: true }); });\n    return null;"]])source=replace(source,old,next);source=replace(source,"return createComponent(PromptInputV2ConfiguredSelect, {\n            get title() {\n              return i18n.t(\"ui.promptInput.chooseVariant\");\n            },\n            keybind: [\"Shift\", \"Mod\", \"D\"],\n            control\n          });","return beautyReasoningSlider(control);");source+='\n'+asset('theme-presets.js').toString().replace(/^\uFEFF/,'')+'\n'+asset('codex-shell.js').toString().replace(/^\uFEFF/,'');const settingsCandidates=names.filter(n=>/^out\/renderer\/assets\/.*\.js$/.test(n)&&arc.read(n).includes(Buffer.from('const AppearanceSection = (props) => {'))&&arc.read(n).includes(Buffer.from('const [tab, setTab] = createSignal(props.defaultValue ?? "general");')));if(settingsCandidates.length!==1)throw Error('无法唯一定位原生设置模块');const settingName=settingsCandidates[0];let settings=arc.read(settingName).toString();settings=replace(settings,'const AppearanceSection = (props) => {','const AppearanceSection = (props) => {\n  return beautyAppearanceSection(props);');settings=replace(settings,'  const [tab, setTab] = createSignal(props.defaultValue ?? "general");','  beautySettingsPage(dialog);\n  const [tab, setTab] = createSignal(props.defaultValue ?? "general");');settings+='\n'+asset('codex-settings.js').toString().replace(/^\uFEFF/,'');return {pkg,replacements:{...Object.fromEntries(presetIds.map(id=>['out/renderer/assets/beauty-themes/'+id+'.png',presetImage(id)])),[settingName]:Buffer.from(settings),[scripts[0]]:Buffer.from(source),[styles[0]]:Buffer.concat([arc.read(styles[0]),Buffer.from('\n/* Beauty OpenCode v2 */\n'),asset('codex.css')]),'out/renderer/index.html':Buffer.from(html.replace('</head>','<meta name="beauty-codex" content="2">\n</head>'))}};}
// Native v2 keeps controllers in their own modules. Match semantic API calls,
// never minifier symbols, release numbers, or hashed chunk names.
function buildNativeV2(arc,pkg,html,script,style,source){return require('./native-v2.cjs').migrate(arc,pkg,html,script,style,source,asset,Object.fromEntries(presetIds.map(id=>['out/renderer/assets/beauty-themes/'+id+'.png',presetImage(id)])));}
async function running(folder){const exe=path.join(folder,'OpenCode.exe').replaceAll("'","''");const {stdout}=await promisify(execFile)('powershell.exe',['-NoProfile','-Command',`Get-CimInstance Win32_Process -Filter "Name = 'OpenCode.exe'" | Where-Object { $_.ExecutablePath -eq '${exe}' } | Select-Object -ExpandProperty ProcessId`],{windowsHide:true,timeout:15000});return !!stdout.trim();}
function inspect(folder){try{const {a,b,m}=paths(folder);if(!fs.existsSync(a))return {mode:'unknown',message:'请选择 OpenCode 安装目录',valid:false};const state=fs.existsSync(m)?JSON.parse(fs.readFileSync(m)):null;if(!state&&fs.existsSync(b))throw Error('备份缺少校验记录，已停止切换');if(state){const hash=digest(a);if(!fs.existsSync(b)||digest(b)!==state.original)throw Error('原版备份缺失或损坏');if(![state.original,state.patched,state.previous].includes(hash))throw Error('OpenCode 资源已变更，请先适配新版本');return {valid:true,mode:hash===state.original?'classic':'modern',update:state.revision!==revision(),adapter:state.adapter||(state.version.startsWith('2.')?'native-v2':'legacy'),message:'OpenCode '+state.version};}const pkg=JSON.parse(new Archive(a).read('package.json'));return {valid:supportedPackage(pkg.name),mode:'classic',adapter:pkg.name==='@opencode/desktop'?'native-v2':'legacy',message:'OpenCode '+pkg.version};}catch(err){return {valid:false,mode:'unknown',message:err.message};}}
function assertClosed(folder){
  const exe=path.resolve(folder,'OpenCode.exe');
  if(!fs.existsSync(exe))return; // Archive-only fixtures.
  const ids=require('node:child_process').execFileSync('powershell.exe',[
    '-NoProfile','-Command',
    'Get-CimInstance Win32_Process -ErrorAction Stop -Filter "Name = \'OpenCode.exe\'" | Where-Object { $_.ExecutablePath -eq $env:BEAUTY_TARGET_EXE } | Select-Object -ExpandProperty ProcessId'
  ],{env:{...process.env,BEAUTY_TARGET_EXE:exe},windowsHide:true,timeout:15000,encoding:'utf8'});
  if(ids.trim())throw Error('请先完全退出 OpenCode，再切换模式');
}
function applySync(folder,mode){
  if(!['classic','modern'].includes(mode))throw Error('无效模式');
  assertClosed(folder);
  const {a,b,m}=paths(folder),previous=fs.existsSync(m)?fs.readFileSync(m):null;
  const state=previous?JSON.parse(previous):null,current=digest(a);
  if(state){
    if(!fs.existsSync(b)||digest(b)!==state.original)throw Error('原版备份损坏');
    if(![state.original,state.patched,state.previous].includes(current))throw Error('资源已被修改，停止切换');
  }else if(fs.existsSync(b))throw Error('备份缺少校验记录');
  const temp=a+'.beauty-tmp',metaTemp=m+'.tmp';
  const checkTarget=()=>{
    if(digest(a)!==current)throw Error('切换期间资源已变更，请重新检查安装目录');
    assertClosed(folder);
  };
  if(mode==='classic'){
    if(!state)return;
    try{
      fs.copyFileSync(b,temp);
      if(digest(temp)!==state.original)throw Error('恢复校验失败');
      checkTarget();
      fs.renameSync(temp,a);
      fs.unlinkSync(m);fs.unlinkSync(b);
    }finally{fs.rmSync(temp,{force:true});}
    return;
  }
  const arc=new Archive(state?b:a),original=sha(arc.data);
  if(original!==(state?.original??current))throw Error('资源已被修改，停止切换');
  const {pkg,replacements,adapter}=build(arc);
  let created=false,metadataChanged=false;
  try{
    arc.repack(temp,replacements);
    const check=new Archive(temp);
    for(const [name,data] of Object.entries(replacements)){
      if(!check.read(name).equals(data))throw Error('写入校验失败：'+name);
    }
    const next={version:pkg.version,adapter:adapter||'legacy',patchVersion:2,revision:revision(),original,patched:sha(check.data),previous:current};
    checkTarget();
    if(!state){fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL);created=true;}
    if(digest(b)!==original)throw Error('原版备份校验失败');
    fs.writeFileSync(metaTemp,JSON.stringify(next,null,2));
    fs.renameSync(metaTemp,m);metadataChanged=true;
    fs.renameSync(temp,a);
  }catch(err){
    fs.rmSync(temp,{force:true});fs.rmSync(metaTemp,{force:true});
    if(metadataChanged){
      if(previous)fs.writeFileSync(m,previous);
      else fs.rmSync(m,{force:true});
    }
    if(created&&digest(a)===current)fs.rmSync(b,{force:true});
    throw err;
  }
}
module.exports={paths,revision,build,inspect,applySync,running,defaultFolder};

