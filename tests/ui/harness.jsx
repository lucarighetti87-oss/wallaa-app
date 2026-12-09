import OnboardingScreen from '../../src/screens/OnboardingScreen.jsx';
import HelpScreen from '../../src/screens/HelpScreen';
import SideMenu from '../../src/components/SideMenu';
import SentinelNetworkMeter from '../../src/components/SentinelNetworkMeter';
import SecurityCheckScreen from '../../src/screens/SecurityCheckScreen.jsx';

function PermissionHarness({mode}){const[status,setStatus]=useState({location:mode==='ready'?'always':['stalled','unchanged'].includes(mode)?'not-determined':'when-in-use',notifications:mode==='ready',notificationAuthorization:mode==='denied'?'denied':'not-determined',bluetooth:mode==='ready',backgroundRefresh:mode!=='background-off'});return <SafetyPermissionGuide status={status} onActivate={kind=>{window.requestedPermission=kind;if(mode==='stalled')return new Promise(()=>{});if(mode!=='unchanged')setStatus(prev=>({...prev,...(kind==='location'?{location:'always'}:{notifications:true})}));}} onRefresh={()=>{window.permissionsRefreshed=true;}} onSettings={()=>{window.settingsOpened=true;}} onPair={()=>{window.pairingOpened=true;}} onFinish={()=>{window.guideFinished=true;}}/>;}
import AppleProSubscription from '../../src/components/AppleProSubscription';
import HealthCheckScreen from '../../src/screens/HealthCheckScreen';
import GuardianContactEditor from '../../src/components/GuardianContactEditor';
import {storage} from '../../src/services/storage';
import V4TopBar from '../../src/components/V4TopBar.jsx';
import NetworkScreen from '../../src/screens/NetworkScreen.jsx';
import HomeV4Screen from '../../src/screens/HomeV4Screen.jsx';
import {translate} from '../../src/i18n.js';
import V4BottomNav from '../../src/components/V4BottomNav.jsx';
import {setUiLanguage} from '../../src/uiText.js';
import React,{useCallback,useState,useLayoutEffect} from 'react';
import {createRoot} from 'react-dom/client';
import SafetyPermissionGuide from '../../src/components/SafetyPermissionGuide.jsx';
import MapScreen from '../../src/screens/MapScreen.jsx';
import ChatScreen from '../../src/screens/ChatScreen.jsx';
import CentralSosChat from '../../src/components/CentralSosChat.jsx';
import NotificationsScreen from '../../src/screens/NotificationsScreen.jsx';
import IncomingAlert from '../../src/components/IncomingAlert.jsx';
import {healthNotificationEntries} from '../../src/services/healthNotifications.js';
import MessagesScreen from '../../src/screens/MessagesScreen.jsx';
import SettingsScreen from '../../src/screens/SettingsScreen.jsx';
import DeviceScreen from '../../src/screens/DeviceScreen.jsx';
import SentinelScreen from '../../src/screens/SentinelScreen.jsx';
import '../../src/styles.css';
import '../../src/adaptiveLayout.css';
import {installAdaptiveLayout} from '../../src/utils/adaptiveLayout';
import {installIOSViewportFix} from '../../src/utils/iosViewportFix.js';

const parameters=new URLSearchParams(location.search);
document.documentElement.dataset.theme=parameters.get('theme')||'dark';
installIOSViewportFix();
installAdaptiveLayout();
setUiLanguage(parameters.get('language')||'it');
await storage.setNativeSentinel({active:parameters.has('sentinel'),available:parameters.has('sentinel'),status:parameters.has('sentinel')?'available':'offline'});
const mode=parameters.get('mode')||'active';
const appleGateway={
 supported:()=>true,
 status:async()=>({enabled:!parameters.has('disabled'),productId:'test-monthly',appAccountToken:'test-account'}),
 product:async()=>({displayPrice:'€9.99'}),
 buy:async()=>{window.appleAttempts=(window.appleAttempts||0)+1;if(parameters.has('paymentError'))throw new Error('test verification failure');return {status:parameters.get('purchaseStatus')||'cancelled'};},
 restore:async()=>({restored:0}),manage:async()=>{}
};

const expiresAt=new Date(Date.now()+(mode==='expired'?-1000:mode==='expires'?2000:60000)).toISOString();
const offer={offerId:'ui-offer',incidentId:'ui-incident',routeDistanceM:1200,etaSeconds:240,expiresAt,opened:true};
// Every network call is answered locally. This harness must never send a real SOS.
let chatMessages=[];
let chatSafety={blockedByMe:false,canSend:true};
window.fetch=async(input,options={})=>{
 const url=new URL(String(input),location.origin);let data;
 if(url.pathname.endsWith('/ui-chat/block')){chatSafety={blockedByMe:JSON.parse(options.body).blocked,canSend:!JSON.parse(options.body).blocked};data={safety:chatSafety};}
 else if(url.pathname.endsWith('/ui-chat/report')){window.chatReported=JSON.parse(options.body);data={received:true};}
 else if(url.pathname.includes('/ui-chat/messages')||url.pathname==='/api/messages/conversations/ui-chat'||url.pathname==='/api/messages/central/ui-alert'){
  if(options.method==='POST'){
   if(parameters.has('sendError'))return new Response(JSON.stringify({error:'Invio di prova non riuscito'}),{status:503,headers:{'Content-Type':'application/json'}});
   const message={id:`msg-${chatMessages.length}`,body:JSON.parse(options.body).body,senderUserId:'ui-owner',createdAt:new Date().toISOString()};chatMessages.push(message);data={message};
  }else data={messages:chatMessages,conversation:{conversationType:'sentinel',closed:mode==='closed',safety:chatSafety},alert:{status:mode==='closed'?'closed':'active'}};
 }
 else if(url.pathname==='/api/messages/conversations')data={conversations:[{id:'ui-chat',name:'Marta Test',lastMessage:'Messaggio di prova',updatedAt:new Date().toISOString()}]};
 else if(url.pathname.includes('/api/messages/users')){
  const newer=parameters.has('race')&&url.searchParams.get('q')==='Marta';
  if(parameters.has('race'))await new Promise(resolve=>setTimeout(resolve,newer?20:650));
  data={users:[{userId:'ui-user',displayName:newer?'Marta Latest':'More Test',email:'more@example.invalid'}]};
 }
 else if(url.pathname==='/api/sentinel/me')data={enabled:true,profile:{verified:true,available:true,status:'available'}};
 else if(url.pathname==='/api/sentinel/nearby')data={coverageLevel:parameters.has('noCoverage')?0:parameters.has('staleSentinels')?2:4,...(parameters.has('staleSentinels')?{summary:{enabled:5,available:2,stale:2,unlocated:1,offline:0,busy:0}}:{}),sentinels:parameters.get('screen')==='map'?[0,90,180,270].map((bearingDeg,index)=>({id:`direction-${index}`,bearingDeg,edgeOnly:true,status:parameters.has('staleSentinels')&&index<2?'stale':'available',lastPositionAt:'2026-10-17T09:00:00Z'})):[]};
 else if(url.pathname==='/api/sentinel/dispatch/current-incident')data={incident:null};
 else if(url.pathname==='/api/sentinel/dispatch/current-offer')data={offer:Date.parse(expiresAt)>Date.now()&&mode!=='closed'?offer:null,serverTime:new Date().toISOString()};
 else if(url.pathname==='/api/sentinel/dispatch/offers/ui-offer')data={offer:{...offer,actionable:false,reason:mode==='closed'?'sos_closed':'expired'},serverTime:new Date().toISOString()};
 else throw new Error(`Unexpected test request: ${url.pathname}`);
 return new Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json'}});
};

function HealthHarness(){
 const[state,setState]=useState(parameters.get('mode')||'settings'),[enabled,setEnabled]=useState(parameters.has('enabled'));
 const data={monitoring:{source:'button',fresh:!parameters.has('staleHealth'),thresholdAt:parameters.has('staleHealth')?null:new Date(Date.now()+900000).toISOString()},settings:{enabled,thresholdMinutes:30,nightMode:window.healthNight||{enabled:false,start:'23:00',end:'07:00',timeZone:'Europe/Rome'}},sensor:{fresh:true},serverTime:new Date().toISOString(),nightModeActive:parameters.has('night'),cycle:state==='email_sent'?{id:'test-cycle',status:'email_sent',needsAcknowledgement:true,stage:3,startedAt:new Date(Date.now()-3600000).toISOString(),deadlineAt:new Date(Date.now()-2700000).toISOString()}:state==='pending'?{id:'test-cycle',status:'pending',stage:2,startedAt:new Date().toISOString(),deadlineAt:new Date(Date.now()+600000).toISOString()}:state==='movement'?{id:'test-cycle',status:'movement'}:null};
 const health={data,history:parameters.has('history')?[{id:'history-cycle',status:'email_sent',startedAt:new Date().toISOString(),remindersCompleted:3,emailsSent:2}]:[],proof:{available:true},verify:async()=>{},save:async value=>{if(typeof value.enabled==='boolean')setEnabled(value.enabled);window.healthAction=value;if(value.nightMode){window.healthNight=value.nightMode;setState('night-saved');}},answer:async choice=>{window.healthAction={answer:choice};setState(choice==='well'?'movement':'sent');}};
 return <div className="app-shell-v4"><main className="app-main-v4"><HealthCheckScreen health={health} profile={{plan:parameters.has('basic')?'basic':'pro'}} onBack={()=>setState('back')} onOpenSOS={()=>{}}/>{state==='sent'&&<p role="status">mock SOS requested</p>}</main></div>;
}
function HealthNotificationHarness(){
 const clearedKey='wallaa-test-health-cleared';
 const[cutoff,setCutoff]=useState(localStorage.getItem(clearedKey));
 const at='2026-10-10T02:55:00.000Z';
 const cycle={id:'health-test',status:'email_sent',needsAcknowledgement:true,startedAt:at,notificationAt:at,stage:3};
 const entries=healthNotificationEntries([{id:cycle.id,startedAt:at,notificationAt:at,remindersCompleted:3,emailsSent:2}],cycle,cutoff);
 return <div><div role="status">Conferma Health Check ancora in Home</div><NotificationsScreen activities={entries.map(item=>({id:item.id,title:'Wallaa Health Check',at:item.notificationAt,healthCycleId:item.id,detail:'Tre promemoria · due email'}))} onClear={()=>{localStorage.setItem(clearedKey,'2026-10-10T03:11:00.000Z');setCutoff('2026-10-10T03:11:00.000Z');}} language='it'/></div>;
}
function DelayedMapHarness({identity,t}){
 const [location,setLocation]=useState(null);
 return <div className="app-shell-v4"><button onClick={()=>setLocation({latitude:45,longitude:9})}>Fornisci posizione di prova</button><MapScreen currentLocation={location} locationStatus="checking" networkIdentity={identity} t={t} language="it"/></div>;
}
function AdaptiveHarness(){
 const [screen,setScreen]=useState('home');
 useLayoutEffect(()=>{const main=document.querySelector('.app-main-v4');if(main)main.scrollTop=0;},[screen]);
 const t=(key,vars)=>translate('it',key,vars);
 const profile={firstName:'Luca',language:'it',plan:'basic'};
 return <div className={`app-shell-v4 screen-${screen}`}>
  <V4TopBar onMenu={()=>{window.openedMenu=true;}} onNotifications={()=>{window.openedNotifications=true;}}/>
  <main className="app-main-v4"><div className="screen-transition">
   {screen==='home'&&<HomeV4Screen profile={profile} telemetry={{battery:76}} connectionStatus="connected" networkState={{status:'ready'}} onNavigate={setScreen} onSOSStart={()=>{window.testSOSCalls=(window.testSOSCalls||0)+1;}} t={t}/>}
   {screen==='map'&&<MapScreen currentLocation={{latitude:45,longitude:9}} networkIdentity={{installationId:'ui-test',authToken:'test-only'}} locationStatus="ready" t={t} language="it"/>}
   {screen==='messages'&&<MessagesScreen networkIdentity={{installationId:'ui-test',authToken:'test-only'}} onOpenChat={()=>{}}/>}
   {screen==='settings'&&<SettingsScreen profile={profile} onSaveProfile={async()=>{}} systemHealth={{status:'ready'}} networkState={{status:'ready'}} t={t}/>}
  </div></main>
  <V4BottomNav active={screen} onChange={setScreen}/>
 </div>;
}
function Harness(){
 if(parameters.get('screen')==='adaptive')return <AdaptiveHarness/>;
 if(parameters.get('screen')==='health-notifications')return <HealthNotificationHarness/>;
 if(parameters.get('screen')==='health')return <HealthHarness/>;
 const[language,setLanguage]=useState(parameters.get('language')||'it');setUiLanguage(language);const t=(key,vars)=>translate(language,key,vars);
 const [push,setPush]=useState(offer);
 const [settingsProfile,setSettingsProfile]=useState({});
 const [selected,setSelected]=useState(null);const[editing,setEditing]=useState(null);
 const clear=useCallback(()=>setPush(null),[]);
 const identity={installationId:'ui-test',authToken:'test-only',userId:'ui-owner'};
 if(parameters.get('screen')==='network')return <div className="app-shell-v4 screen-network"><main className="app-main-v4"><NetworkScreen contacts={parameters.has('empty')?[]:[{id:'marta',name:'Marta Rossi',networkUserId:'marta-wallaa',permissions:{sosAlerts:true,liveLocation:true},role:'guardian_pro'},{id:'external',name:'Paolo Bianchi',email:'paolo@example.invalid'}]} profile={{plan:'pro'}} networkState={{status:'ready',customerId:'WSB-TEST',guardians:parameters.has('empty')?[]:[{userId:'marta-wallaa',linkId:'out',displayName:'Marta Rossi',customerId:'WSB-MARTA',email:'marta@example.invalid',phone:'+393331234567',countryCode:'+39'}],following:parameters.has('empty')?[]:[{userId:'marta-wallaa',linkId:'in',displayName:'Marta Rossi'},{userId:'incoming',linkId:'incoming',displayName:'Elena Verdi',customerId:'WSB-ELENA',email:'elena@example.invalid',phone:'+393331234568'}]}} qrDataUrl='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="120"%3E%3Cpath fill="white" d="M0 0h120v120H0z"/%3E%3C/svg%3E' onBack={()=>setSelected('home')} onEdit={setEditing} onAdd={()=>setSelected('add')} onScan={()=>setSelected('scan')} onGuardianSettings={()=>setSelected('settings')} onRemoveLink={()=>{}} onRefresh={()=>{}}/><GuardianContactEditor draft={editing} onChange={setEditing} saving={false} onSubmit={e=>e.preventDefault()} onDelete={()=>{}} onClose={()=>setEditing(null)} t={t}/>{selected&&<div role="status">{selected}</div>}</main></div>;
 if(parameters.get('screen')==='home')return <div className="app-shell-v4 screen-home"><V4TopBar/><main className="app-main-v4"><div className="screen-transition"><HomeV4Screen profile={{firstName:'Luca',plan:parameters.has('basic')?'basic':'pro'}} telemetry={{battery:100}} connectionStatus='connected' networkState={{status:'ready'}} onNavigate={setSelected} t={t}/></div></main></div>;
 if(parameters.get('screen')==='meter-preview')return <div style={{padding:16,background:'#020e17',minHeight:'100vh',boxSizing:'border-box'}}><SentinelNetworkMeter level={parameters.has('unknown')?null:Number(parameters.get('level')??4)}/></div>;
 if(parameters.get('screen')==='registration')return <OnboardingScreen profile={{}} t={t} onLogin={async()=>{}} onComplete={async value=>{window.registrationSubmitted=value;return {pendingVerification:true,email:value.email};}}/>;
 if(parameters.get('screen')==='help')return <div className='app-shell-v4'><HelpScreen onBack={()=>window.helpBack=true} onNavigate={value=>window.helpTarget=value}/></div>;
 if(parameters.get('screen')==='menu')return <SideMenu open profile={{firstName:'Luca'}} telemetry={{}} t={t} onNavigate={value=>window.menuTarget=value} onClose={()=>window.menuClosed=true}/>;
 if(parameters.get('screen')==='map'&&parameters.has('delayedLocation'))return <DelayedMapHarness identity={identity} t={t}/>;
 if(parameters.get('screen')==='map')return <div className="app-shell-v4"><MapScreen currentLocation={{latitude:45,longitude:9}} networkIdentity={identity} t={t} language='it'/></div>;
 if(parameters.get('screen')==='security-check')return <SecurityCheckScreen authenticated armed device={null} networkState={{status:'offline'}} locationStatus='denied' systemHealth={{status:'offline',ok:false}} onRefreshSystemHealth={async()=>({status:'offline',ok:false})} onPermissions={()=>{window.permissionsOpened=true;}} onNavigate={value=>{window.securityRoute=value;}}/>;
 if(parameters.get('screen')==='guide')return <PermissionHarness mode={mode}/>;
 if(parameters.get('screen')==='chat')return <div className="app-shell-v4 screen-chat"><ChatScreen networkIdentity={identity} conversation={{id:'ui-chat',name:'Marta Test',conversationType:'sentinel'}} onBack={()=>{}}/></div>;
 if(parameters.get('screen')==='central')return <div className="app-shell-v4"><CentralSosChat networkIdentity={identity} alert={{id:'ui-alert',active:true}}/></div>;
 if(parameters.get('screen')==='notifications')return <div style={{transform:'translateZ(0)'}}><NotificationsScreen activities={parameters.has('guardianDisconnect')?[{id:'remote-guard',at:'2026-10-18T13:22:00Z',type:'guardian-disconnect',status:'warning',ownerName:'Waqar',title:'Pulsante di Waqar disconnesso',detail:'È stata segnalata una perdita di collegamento del pulsante di Waqar. Questo avviso non conferma un’emergenza.'}]:parameters.has('longNotifications')?Array.from({length:40},(_,n)=>({id:'entry-'+n,type:'disconnect',title:'Notifica '+n,detail:'Connection Guard: 60s',at:new Date(Date.now()-n*1000).toISOString()})):[{id:'entry',type:parameters.has('ownSOS')?'alert':'reconnect',trigger:parameters.has('ownSOS')?'press':undefined,alertId:parameters.has('ownSOS')?'own-test':undefined,title:parameters.has('ownSOS')?'SOS inviato':'WB-001 riconnesso',detail:parameters.has('ownSOS')?'': 'Collegamento ripristinato',at:'2026-10-11T12:44:42Z',deliveredCount:parameters.has('ownSOS')?2:undefined}]} priorityAlertId={selected==='priority-sos'?'new-sos':''} language={language} onOpenAlert={async id=>{if(parameters.has('notificationError'))throw Error('Richiesta non disponibile');window.notificationOpened=id;}}/><button data-test-arrival type="button" onClick={()=>setSelected('priority-sos')}>Simula arrivo SOS</button></div>;
 if(parameters.get('screen')==='incoming')return selected==='seen'?<button className="guardian-live-card" onClick={()=>setSelected(null)}>SOS ancora attivo · Marta Test</button>:<IncomingAlert alert={{id:'ui-alert',ownerName:'Marta Test',status:'active',remote:true,opened:true}} onClose={()=>setSelected('seen')} t={k=>k} language='it'/>;
 if(parameters.get('screen')==='settings')return <div className="app-shell-v4 screen-settings"><SettingsScreen networkReceiverStatus={parameters.has('receiverError')?{lastDetectedAt:'2026-10-16T18:46:41Z',lastFailureAt:'2026-10-16T18:47:00Z',error:'HTTP 503'}:parameters.has('reportSent')?{lastDetectedAt:new Date().toISOString(),lastReportAt:new Date().toISOString()}:{} } device={{hardwareId:'MOKO:785005009F8B'}} networkDevice={{trackingEnabled:true}} profile={{language,plan:parameters.has('basic')?'basic':'pro',networkObserverEnabled:parameters.has('receiver'),...settingsProfile}} systemHealth={{status:'ready'}} networkState={{status:'ready'}} t={t} onSaveProfile={async value=>{window.profileSaveCalls=(window.profileSaveCalls||0)+1;if(parameters.has('slowSave'))await new Promise((resolve,reject)=>{window.finishProfileSave=resolve;window.failProfileSave=()=>reject(new Error('Errore di prova'));});setSettingsProfile(value);setLanguage(value.language);}} onNavigate={()=>{}}/><V4BottomNav active='settings' onChange={()=>{}}/></div>;
 if(parameters.get('screen')==='apple-pro')return <div className="app-shell-v4"><main className="app-main-v4"><section className="v401-settings-screen"><div className="v4-settings-card"><h2>Wallaa Pro</h2><AppleProSubscription identity={{authToken:'test-only',installationId:'test-only'}} isPro={false} language={language} gateway={appleGateway}/></div></section></main></div>;
 if(parameters.get('screen')==='device')return <div className="app-shell-v4 screen-device"><main className="app-main-v4"><div className="screen-transition"><DeviceScreen onDisconnectDevice={()=>{window.deviceRemoved=true}} device={parameters.has('empty')?null:{id:'test',protocol:parameters.has('legacy')?'bthome':'moko-button',hardwareId:parameters.has('legacyHash')?'LEGACY-TESTOLD':parameters.has('unidentified')?'':parameters.has('legacy')?'BTHOME:123':'MOKO:785005009F8B',mokoSetupVerified:!parameters.has('incomplete')}} telemetry={parameters.has('readings')?{battery:100,batteryVoltageMv:3054,rssi:Number(parameters.get('rssi')||-82),rssiSampledAt:parameters.has('staleRadio')?new Date(Date.now()-120000).toISOString():new Date().toISOString(),hardwareVersion:'MKBN Series',sampledAt:new Date().toISOString()}:{} } pairingError={parameters.has('setupError')?'Collegamento non riuscito. Ripeti la procedura.':''} pairingState={selected&&selected!=='double_press'&&selected!=='press'?'connecting':parameters.get('state')||'idle'} pairingCandidates={[{id:'near-one',hardwareId:'MOKO:785005009F8B',rssi:-67},{id:'near-two',hardwareId:'MOKO:785005009F76',rssi:-100}]} onSelectCandidate={setSelected} connectionStatus={parameters.has('disconnected')?'disconnected':parameters.has('incomplete')?'setup-required':'connected'} trigger={selected==='double_press'?'double_press':'press'} onTrigger={setSelected} mokoConnection={{state:'ready'}} onCancelPair={()=>{}}/></div></main></div>;
 if(parameters.get('screen')==='sentinel')return <div className="app-shell-v4"><SentinelScreen networkIdentity={identity} sentinelOffer={push} clearSentinelOffer={clear} currentLocation={{latitude:45,longitude:9}} setToast={()=>{}} profile={{plan:'pro'}}/></div>;
 return <div className="app-shell-v4 screen-messages"><div className="app-main-v4"><div className="screen-transition"><MessagesScreen networkIdentity={identity} onOpenChat={()=>{}}/></div></div><nav className="v4-bottom-nav">Navigation</nav></div>;
}
createRoot(document.getElementById('root')).render(<Harness/>);
