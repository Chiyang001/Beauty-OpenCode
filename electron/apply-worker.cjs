const {parentPort,workerData:{folder,mode}}=require('node:worker_threads');
const patch=require('./patch.cjs');

patch.applySync(folder,mode);
const state=patch.inspect(folder);
if(!state.valid||state.mode!==mode)throw Error('切换后校验失败，'+state.message);
parentPort.postMessage(state);
