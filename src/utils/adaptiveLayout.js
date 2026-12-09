import {Capacitor,registerPlugin} from '@capacitor/core';

const NativeLayout=registerPlugin('WallaaLayout');
// Geometry comes from this app's UIKit scene, never a device-name or screen-size guess.
export function applyNativeLayout(layout,root=document.documentElement){
  if(!layout||!['bottom','left','right'].includes(layout.navigationEdge))return;
  root.classList.add('wallaa-native-layout');
  root.dataset.navigationEdge=layout.navigationEdge;
  for(const side of ['top','right','bottom','left']){
    const value=Number(layout.safeArea?.[side]);
    if(Number.isFinite(value)&&value>=0)root.style.setProperty(`--wallaa-safe-${side}`,`${value}px`);
  }
  const barBottom=Number(layout.barBottom ?? layout.safeArea?.bottom);
  if(Number.isFinite(barBottom)&&barBottom>=0)root.style.setProperty('--wallaa-rail-bottom',`${barBottom}px`);
  const statusBottom=Number(layout.statusBottom);
  if(Number.isFinite(statusBottom)&&statusBottom>=0)root.style.setProperty('--wallaa-status-bottom',`${statusBottom}px`);
}
export function installAdaptiveLayout(){
  const onLayout=event=>applyNativeLayout(event.detail);
  window.addEventListener('wallaa:native-layout',onLayout);
  if(window.__wallaaNativeLayout)applyNativeLayout(window.__wallaaNativeLayout);
  if(Capacitor.isNativePlatform()&&Capacitor.getPlatform()==='ios'){
    // Full-width fluid shell also works on older iPhones. UIKit selects the dock edge.
    document.documentElement.classList.add('wallaa-native-layout');
    NativeLayout.snapshot().then(applyNativeLayout).catch(()=>{});
  }
  return ()=>window.removeEventListener('wallaa:native-layout',onLayout);
}
