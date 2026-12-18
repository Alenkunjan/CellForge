(()=> {
 const button=document.getElementById('installApp'), dialog=document.getElementById('installDialog'), close=document.getElementById('closeInstall'), confirm=document.getElementById('nativeInstall'), help=document.getElementById('installHelp'), installed=document.getElementById('installedMessage');let pending=null;
 const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
 const sync=()=>{button.textContent=isStandalone()?'App installed':'Install app';button.setAttribute('aria-label',button.textContent);confirm.hidden=!pending||isStandalone();help.hidden=!!pending||isStandalone();installed.hidden=!isStandalone()};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;sync()});
 window.addEventListener('appinstalled',()=>{pending=null;sync();if(dialog.open)dialog.close()});
 window.matchMedia('(display-mode: standalone)').addEventListener?.('change',sync);
 const manual=()=>{let ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;help.textContent=ios?'In Safari, tap Share, then Add to Home Screen.':'Open your browser menu and select Install app or Add to Home screen if offered. On desktop Chrome or Edge, look for the install icon in the address bar.'};
 async function nativeInstall(){if(!pending){manual();sync();return}const prompt=pending;pending=null;try{await prompt.prompt();await prompt.userChoice;}catch{}sync();if(isStandalone()&&dialog.open)dialog.close();else manual()}
 button.addEventListener('click',()=>{manual();sync();if(pending)nativeInstall();else if(!dialog.open)dialog.showModal()});
 confirm.addEventListener('click',nativeInstall);close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});sync();
 if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{document.getElementById('offlineStatus').textContent='Offline ready';}).catch(()=>{document.getElementById('offlineStatus').textContent='Online calculator';})}
})();
