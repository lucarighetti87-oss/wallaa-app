import {test,expect} from '@playwright/test';
// Each scenario includes cold module loading, geometry checks and two screenshots.
// Keep per-assertion waits unchanged; allow slower Linux WebKit to finish the scenario.
test.setTimeout(40000);
async function geometry(page,edge,safeArea={},statusBottom=0,barBottom=safeArea.bottom||0){
 await page.evaluate(detail=>window.dispatchEvent(new CustomEvent('wallaa:native-layout',{detail})),{navigationEdge:edge,safeArea:{top:0,right:0,bottom:0,left:0,...safeArea},statusBottom,barBottom});
}
async function inside(inner,outer){expect(inner.x).toBeGreaterThanOrEqual(outer.x-1);expect(inner.y).toBeGreaterThanOrEqual(outer.y-1);expect(inner.x+inner.width).toBeLessThanOrEqual(outer.x+outer.width+1);expect(inner.y+inner.height).toBeLessThanOrEqual(outer.y+outer.height+1);}
for(const setup of [
 {name:'outer display',width:466,height:678,edge:'right',safe:{right:84,bottom:34},status:174},
 {name:'outer landscape with camera below',width:678,height:466,edge:'right',safe:{right:84,bottom:34},status:2,barBottom:174},
 {name:'inner landscape',width:951,height:669,edge:'right',safe:{right:62},status:130},
 {name:'inner portrait',width:669,height:951,edge:'bottom',safe:{top:24,bottom:20},status:0},
 {name:'left Split View',width:466,height:678,edge:'left',safe:{left:62},status:130},
 {name:'ordinary iPhone',width:390,height:844,edge:'bottom',safe:{top:54,bottom:34},status:0}
])test(`native layout fills its scene and keeps navigation and SOS usable: ${setup.name}`,async({page},testInfo)=>{
 await page.setViewportSize({width:setup.width,height:setup.height});
 await page.goto('/tests/ui/index.html?screen=adaptive');await geometry(page,setup.edge,setup.safe,setup.status,setup.barBottom ?? setup.safe.bottom ?? 0);
 const shell=await page.locator('.app-shell-v4').boundingBox();expect(shell.width).toBe(setup.width);expect(shell.height).toBe(setup.height);
 const nav=page.getByRole('navigation',{name:'Navigazione principale'}),main=page.locator('.app-main-v4');
 const dock=await nav.boundingBox(),content=await main.boundingBox();
 if(setup.edge==='right'){expect(dock.x).toBeGreaterThanOrEqual(content.x+content.width-1);expect(dock.height).toBe(setup.height);}
 else if(setup.edge==='left')expect(dock.x+dock.width).toBeLessThanOrEqual(content.x+1);
 else expect(dock.y).toBeGreaterThanOrEqual(content.y+content.height-1);
 for(const name of ['Home','Mappa','Messaggi','Profilo']){const button=nav.getByRole('button',{name,exact:true});const box=await button.boundingBox();await inside(box,dock);if(setup.edge!=='bottom'){expect(box.y).toBeGreaterThanOrEqual(setup.status);expect(box.y+box.height).toBeLessThanOrEqual(setup.height-(setup.barBottom ?? setup.safe.bottom ?? 0)+1);}}
 expect((await page.locator('.w37-home').boundingBox()).width).toBeGreaterThanOrEqual(content.width-1);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.screenshot({path:testInfo.outputPath('adaptive-home.png'),fullPage:true});
 const sos=page.getByRole('button',{name:'Tieni premuto per inviare SOS'});await sos.scrollIntoViewIfNeeded();await inside(await sos.boundingBox(),await main.boundingBox());
 expect(await page.evaluate(()=>window.testSOSCalls||0)).toBe(0);
 await nav.getByRole('button',{name:'Mappa',exact:true}).click();await expect(nav.getByRole('button',{name:'Mappa',exact:true})).toHaveAttribute('aria-current','page');await expect(page.getByRole('heading',{name:'Posizione live'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Posizione live'})).toBeInViewport();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.screenshot({path:testInfo.outputPath('adaptive-map.png'),fullPage:true});
});
test('folding, rotation and a changed bar edge preserve selected screen and do not send an SOS',async({page})=>{
 await page.goto('/tests/ui/index.html?screen=adaptive');await geometry(page,'right',{right:62},130);
 await page.getByRole('button',{name:'Mappa',exact:true}).click();
 for(const frame of [{width:951,height:669,edge:'right'},{width:669,height:951,edge:'bottom'},{width:466,height:678,edge:'left'},{width:390,height:844,edge:'bottom'}]){
  await page.setViewportSize(frame);await geometry(page,frame.edge);
  await expect(page.getByRole('button',{name:'Mappa',exact:true})).toHaveAttribute('aria-current','page');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(frame.width);
  const main=await page.locator('.app-main-v4').boundingBox();expect(main.width).toBeGreaterThan(200);expect(main.height).toBeGreaterThan(100);
 }
 expect(await page.evaluate(()=>window.testSOSCalls||0)).toBe(0);
});
test('all dock destinations remain usable with a short viewport and the software keyboard',async({page})=>{
 await page.setViewportSize({width:466,height:678});await page.goto('/tests/ui/index.html?screen=adaptive');await geometry(page,'right',{right:62},130);
 const nav=page.getByRole('navigation',{name:'Navigazione principale'});
 for(const name of ['Messaggi','Profilo','Home','Mappa']){
  await nav.getByRole('button',{name,exact:true}).click();await expect(nav.getByRole('button',{name,exact:true})).toHaveAttribute('aria-current','page');
  await expect(page.locator('.app-main-v4')).toBeVisible();
 }
 await nav.getByRole('button',{name:'Profilo',exact:true}).click();
 // The actual settings control stays reachable; changing viewport models keyboard occlusion.
 const input=page.locator('input:not([type=checkbox])').first();
 await page.setViewportSize({width:466,height:350});await input.scrollIntoViewIfNeeded();
 await inside(await input.boundingBox(),await page.locator('.app-main-v4').boundingBox());
});
