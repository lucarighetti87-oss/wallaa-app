import {receiverErrorText} from '../services/networkReceiver.js';
import AppleProSubscription from '../components/AppleProSubscription';
import {uiText,uiLocale} from '../uiText.js';
import {
  Bluetooth, CheckCircle2, CircleAlert, Database, Globe2, Mail, MapPin, QrCode,
  RefreshCw, RotateCcw, Server, ShieldCheck, Smartphone, Trash2, UserRound, UsersRound, Radio, BellRing, Activity,
  KeyRound, Eye, EyeOff, Volume2, FileText, ExternalLink, LogOut, Pencil, Crown, Navigation
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LANGUAGES } from '../i18n';
import { CONFIG } from '../config';
import { PHONE_COUNTRIES } from '../data/phoneCountries';

function ServiceDot({ ok, pending = false }) {
  return <i className={`service-dot ${pending ? 'pending' : ok ? 'ok' : 'bad'}`} />;
}

function formatDateOfBirth(value) {
  if (!value) return '—';

  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(value);

  return `${match[3]}/${match[2]}/${match[1]}`;
}

export default function SettingsScreen({onPermissions, networkReceiverStatus={},connectionGuard={enabled:true,delaySeconds:60},onConnectionGuard,device, networkDevice, onNetworkTracking, onNetworkObserver,
  profile, onSaveProfile, armed, onArmed, onReset, appearance, onAppearance, onDeleteAccount, onSignOut,
  networkIdentity, onSubscriptionChanged, networkState, systemHealth, onRefreshSystemHealth, onTestEmail, onTestAlarmSound, onNavigate, connectionStatus, t
}) {
  const [showSafetyWord, setShowSafetyWord] = useState(false);
  const [safetyWordDraft, setSafetyWordDraft] = useState(profile.safetyWord || '');
  const [savingSafetyWord, setSavingSafetyWord] = useState(false);
  const [safetyWordError, setSafetyWordError] = useState('');
  useEffect(() => { setSafetyWordDraft(profile.safetyWord || ''); }, [profile.safetyWord]);
  async function saveSafetyWord() {
    if (savingSafetyWord) return;
    setSavingSafetyWord(true); setSafetyWordError('');
    try { await onSaveProfile({...profile, safetyWord:safetyWordDraft}); }
    catch (error) { setSafetyWordError(error.message || uiText('Salvataggio non riuscito.')); }
    finally { setSavingSafetyWord(false); }
  }
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftProfile, setDraftProfile] = useState(profile);
  const checking = systemHealth?.status === 'checking';
  const online = systemHealth?.status === 'ready';
  const apiOk = online && (systemHealth?.authenticated === true || systemHealth?.apiKeyAccepted === true);
  const dbOk = online && systemHealth?.databaseOnline === true;
  const emailOk = online && systemHealth?.smtpConfigured === true;
  const pushOk = online && systemHealth?.apnsConfigured === true;
  const isPro = profile?.plan === 'pro';

  useEffect(() => { if (!editingProfile) setDraftProfile(profile); }, [profile, editingProfile]);

  async function saveEditedProfile() {
    await onSaveProfile({ ...profile, ...draftProfile });
    setEditingProfile(false);
  }

  return (
    <div className="screen v4-generic-screen v401-settings-screen">
      <div className="v4-screen-heading"><span>WALLAA</span><h1>{t('settings.title')}</h1><p>{t('v4.settings.subtitle')}</p></div>

      <div className="settings-tier settings-tier-included" role="region" aria-labelledby="settings-included-title">
      <header className="settings-tier-heading"><ShieldCheck size={21}/><div><h2 id="settings-included-title">{uiText('Funzioni incluse')}</h2><p>{uiText('Le impostazioni disponibili con ogni account Wallaa.')}</p></div></header>
      <div className="v412-settings-section-label">{t('v412.settings.accountSection')}</div>
      <section className="v4-settings-card"><div className="settings-row-title"><div><strong>{uiText('Permessi iPhone')}</strong><span>{uiText('Posizione, Bluetooth, notifiche e attività in background.')}</span></div></div><button type="button" className="v4-primary" onClick={onPermissions}>{uiText('Controlla i permessi')}</button></section>
      <section className="v4-settings-card">
        <div className="settings-row-title"><UserRound size={19}/><div><strong>{t('v4.settings.profile')}</strong><span>{t('v412.settings.profileLocked')}</span></div></div>
        {!editingProfile ? (
          <>
            <div className="v412-customer-id-card">
              <div><small>{t('v415.profile.customerId')}</small><strong>{profile.customerId || '—'}</strong></div>
              <span>{t('v415.profile.customerIdHint')}</span>
            </div>
            <div className="v412-profile-readonly">
              <div className="v412-profile-value"><small>{t('v4.settings.firstName')}</small><strong>{profile.firstName || '—'}</strong></div>
              <div className="v412-profile-value"><small>{t('v4.settings.lastName')}</small><strong>{profile.lastName || '—'}</strong></div>
              <div className="v412-profile-value wide"><small>{"" + uiText("Email") + ""}</small><strong>{profile.email || '—'}</strong></div>
              <div className="v412-profile-value wide">
                <small>{t('v4.settings.phone')}</small>
                <strong>{profile.phone ? `${profile.countryCode || '+39'} ${profile.phone}` : '—'}</strong>
              </div>
              <div className="v412-profile-value wide">
                <small>{"" + uiText("Data di nascita (facoltativa per l’account)") + ""}</small>
                <strong>{formatDateOfBirth(profile.dateOfBirth)}</strong>
              </div>
              <div className="v412-profile-value"><small>{"" + uiText("Paese di nascita (facoltativo)") + ""}</small><strong>{profile.birthCountry || '—'}</strong></div>
              <div className="v412-profile-value"><small>{"" + uiText("Luogo di nascita") + ""}</small><strong>{profile.birthPlace || '—'}</strong></div>
            </div>
            <button className="v412-edit-profile" type="button" onClick={() => { setDraftProfile(profile); setEditingProfile(true); }}><Pencil size={16}/> {t('v412.settings.editMyData')}</button>
          </>
        ) : (
          <>
            <div className="profile-grid">
              <input value={draftProfile.firstName||''} onChange={(e)=>setDraftProfile({...draftProfile,firstName:e.target.value})} placeholder={t('v4.settings.firstName')}/>
              <input value={draftProfile.lastName||''} onChange={(e)=>setDraftProfile({...draftProfile,lastName:e.target.value})} placeholder={t('v4.settings.lastName')}/>
              <input className="wide" value={draftProfile.email||''} onChange={(e)=>setDraftProfile({...draftProfile,email:e.target.value})} placeholder={uiText("Email")} type="email"/>
              <div className="wide v420-profile-phone-row">
                <select
                  value={draftProfile.countryCode || '+39'}
                  onChange={(e)=>setDraftProfile({...draftProfile,countryCode:e.target.value})}
                  aria-label={uiText("Prefisso internazionale")}
                >
                  {PHONE_COUNTRIES.map((country) => (
                    <option
                      key={`${country.iso}-${country.callingCode}`}
                      value={country.callingCode}
                    >
                      {country.flag} {country.name} {country.callingCode}
                    </option>
                  ))}
                </select>
                <input
                  value={draftProfile.phone||''}
                  onChange={(e)=>setDraftProfile({...draftProfile,phone:e.target.value})}
                  placeholder={t('v4.settings.phone')}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                />
              </div>

              <label className="wide v420-profile-dob">
                <span>{"" + uiText("Data di nascita (facoltativa per l’account)") + ""}</span>
                <input
                  value={draftProfile.dateOfBirth || ''}
                  onChange={(e)=>setDraftProfile({...draftProfile,dateOfBirth:e.target.value})}
                  type="date"
                  max={new Date().toISOString().slice(0,10)}
                  autoComplete="bday"
                />
              </label>
              <label className="wide v420-profile-dob"><span>{"" + uiText("Paese di nascita (facoltativo)") + ""}</span><select value={draftProfile.birthCountry || ''} onChange={(e)=>setDraftProfile({...draftProfile,birthCountry:e.target.value})}><option value="">{"" + uiText("Seleziona Paese") + ""}</option>{PHONE_COUNTRIES.map((country)=><option key={country.iso} value={country.name}>{country.flag} {country.name}</option>)}</select></label>
              <label className="wide v420-profile-dob"><span>{"" + uiText("Luogo / città di nascita (facoltativo)") + ""}</span><input value={draftProfile.birthPlace || ''} onChange={(e)=>setDraftProfile({...draftProfile,birthPlace:e.target.value})} placeholder={uiText("Luogo di nascita")}/></label>
            </div>
            <div className="v412-profile-actions"><button className="cancel" type="button" onClick={()=>{setDraftProfile(profile);setEditingProfile(false);}}>{t('common.close')}</button><button className="save" type="button" onClick={saveEditedProfile}>{t('common.save')}</button></div>
          </>
        )}
      </section>

      <section className="v404-safety-word-card">
        <div className="v404-safety-word-head">
          <div className="settings-row-title"><KeyRound size={19}/><div><strong>{t('v404.safetyWord.title')}</strong><span>{t('v404.safetyWord.subtitle')}</span></div></div>
          <span className="v404-private-badge">{t('v404.safetyWord.private')}</span>
        </div>
        <div className="v404-secret-input">
          <input type={showSafetyWord ? 'text' : 'password'} value={safetyWordDraft} disabled={savingSafetyWord} maxLength={32} autoCapitalize="words" autoCorrect="off" autoComplete="off" spellCheck="false" onChange={(e)=>setSafetyWordDraft(e.target.value)} placeholder={t('v404.safetyWord.placeholder')} aria-label={t('v404.safetyWord.title')}/>
          <button type="button" onClick={()=>setShowSafetyWord((value)=>!value)} aria-label={showSafetyWord ? t('v404.safetyWord.hide') : t('v404.safetyWord.show')}>{showSafetyWord ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
        </div>
        <div className="v412-profile-actions"><button className="save" type="button" onClick={saveSafetyWord} disabled={savingSafetyWord || safetyWordDraft===(profile.safetyWord || '')}>{t('common.save')}</button></div>
        {safetyWordError&&<p role="alert">{safetyWordError}</p>}
        <div className="v404-safety-word-note"><ShieldCheck size={16}/><p>{t('v404.safetyWord.body')}</p></div>
      </section>

      <div className="v412-settings-section-label">{t('v412.settings.essentialSection')}</div>
      <section className="v4-settings-card settings-switch-row">
        <div className="settings-row-title"><ShieldCheck size={19}/><div><strong>{t('settings.protection')}</strong><span>{t('v4.settings.protectionBody')}</span></div></div>
        <label className="v4-switch"><input type="checkbox" checked={armed} onChange={(e)=>onArmed(e.target.checked)}/><span/></label>
      </section>
      <section className="v4-settings-card settings-switch-row">
        <div className="settings-row-title"><MapPin size={19}/><div><strong>{t('v412.basic.locationTitle')}</strong><span>{t('v412.basic.locationBody')}</span></div></div>
        <label className="v4-switch"><input type="checkbox" checked={profile.sosLocationEnabled !== false} onChange={(e)=>onSaveProfile({...profile,sosLocationEnabled:e.target.checked})}/><span/></label>
      </section>

      <section className="v4-settings-card settings-switch-row">
        <div className="settings-row-title"><UsersRound size={19}/><div><strong>{"" + uiText("Partecipa alla rete Wallaa") + ""}</strong><span>{"" + uiText("Aiuta a ritrovare i pulsanti degli altri partecipanti. Quando il telefono ne rileva uno, invia al servizio Wallaa la propria posizione e il segnale rilevato. Il proprietario vede una zona approssimativa, senza la tua identità. Per i rilevamenti in background serve il permesso di posizione Sempre.") + ""}</span></div></div>
        <label className="v4-switch"><input type="checkbox" checked={profile.networkObserverEnabled === true} onChange={e=>onNetworkObserver?.(e.target.checked)}/><span/></label>
      </section>
      {profile.networkObserverEnabled&&<section className="v4-settings-card wb-network-receiver" aria-label={uiText('Stato ricevitore Wallaa')}>
        <div className="settings-row-title"><Radio size={19}/><div><strong>{uiText('Stato ricevitore Wallaa')}</strong><span>{networkReceiverStatus.paused?uiText('Sessione da ripristinare'):networkReceiverStatus.error?uiText('Ultimo invio non riuscito'):networkReceiverStatus.lastReportAt?uiText('Dati inviati al servizio'):networkReceiverStatus.lastDetectedAt?uiText('Pulsante rilevato · invio in preparazione'):uiText('In attesa di un pulsante nelle vicinanze')}</span></div></div>
        <dl className="wb-receiver-details">
          <div><dt>{uiText('Ultimo rilevamento Bluetooth:')}</dt><dd>{networkReceiverStatus.lastDetectedAt?new Date(networkReceiverStatus.lastDetectedAt).toLocaleString(uiLocale()):uiText('Non ancora rilevato')}</dd></div>
          <div><dt>{uiText('Ultimo invio al servizio:')}</dt><dd>{networkReceiverStatus.lastReportAt?new Date(networkReceiverStatus.lastReportAt).toLocaleString(uiLocale()):uiText('Non ancora inviato')}</dd></div>
          {networkReceiverStatus.error&&networkReceiverStatus.lastFailureAt&&<div><dt>{uiText('Ultimo tentativo non riuscito:')}</dt><dd>{new Date(networkReceiverStatus.lastFailureAt).toLocaleString(uiLocale())}</dd></div>}
        </dl>
        {networkReceiverStatus.error&&<p className="wb-receiver-error" role="status">{uiText(receiverErrorText(networkReceiverStatus.error))}</p>}
        <p className="wb-receiver-note">{uiText('Rilevamenti della rete Wallaa, distinti dal collegamento SOS del tuo pulsante.')}</p>
      </section>}
      <div className="v412-settings-section-label">{t('v412.settings.systemSection')}</div>
      <section className="v404-sound-card">
        <div className="settings-row-title"><Volume2 size={19}/><div><strong>{t('v404.sound.title')}</strong><span>{t('v404.sound.subtitle')}</span></div></div>
        <div className="v404-sound-policy"><div><span>{t('v404.sound.sos')}</span><strong>{t('v404.sound.silentHaptic')}</strong></div><div><span>{t('v404.sound.guardian')}</span><strong>{t('v404.sound.audible')}</strong></div></div>
        <button className="v404-sound-test" type="button" onClick={()=>onTestAlarmSound?.()}><Volume2 size={17}/><span>{t('v404.sound.test')}</span></button>
        <p className="v404-sound-note">{t('v404.sound.note')}</p>
      </section>

      <section className="v401-services-card">
        <div className="v401-section-title"><div><Server size={19}/><span><strong>{t('v401.services.title')}</strong><small>{t('v401.services.subtitle')}</small></span></div><button type="button" onClick={onRefreshSystemHealth} disabled={checking} aria-label={t('v401.services.refresh')}><RefreshCw size={18} className={checking ? 'spin' : ''}/></button></div>
        <div className="v401-service-grid">
          <div><Server size={17}/><span><small>{t('v401.services.backend')}</small><strong>{apiOk ? t('v401.services.ready') : checking ? t('v401.services.checking') : t('v401.services.notReady')}</strong></span><ServiceDot ok={apiOk} pending={checking}/></div>
          <div><Database size={17}/><span><small>{t('v401.services.database')}</small><strong>{dbOk ? t('v401.services.ready') : t('v401.services.notReady')}</strong></span><ServiceDot ok={dbOk} pending={checking}/></div>
          <div><Mail size={17}/><span><small>{t('v401.services.email')}</small><strong>{emailOk ? t('v401.services.ready') : t('v401.services.notReady')}</strong></span><ServiceDot ok={emailOk} pending={checking}/></div>
          <div><Smartphone size={17}/><span><small>{t('v401.services.push')}</small><strong>{pushOk ? t('v401.services.ready') : t('v401.services.notReady')}</strong></span><ServiceDot ok={pushOk} pending={checking}/></div>
        </div>
        {systemHealth?.error && <div className="v401-service-error"><CircleAlert size={16}/><span>{systemHealth.error}</span></div>}
        <button className="v401-test-email" type="button" onClick={() => onTestEmail?.().catch(() => {})} disabled={!profile.email || checking}><Mail size={17}/><span><strong>{t('v401.services.testEmail')}</strong><small>{profile.email || t('v401.services.emailMissing')}</small></span></button>
      </section>

      <section className="v401-access-card">
        <div className="settings-row-title"><ShieldCheck size={19}/><div><strong>{t('v401.access.title')}</strong><span>{t('v401.access.subtitle')}</span></div></div>
        <div className="v401-access-grid">
          <button onClick={()=>onNavigate?.('active-alert')}><BellRing size={18}/><span>{t('v4.menu.activeAlert')}</span></button><button onClick={()=>onNavigate?.('device')}><Bluetooth size={18}/><span>{t('v4.menu.myButton')}</span></button><button onClick={()=>onNavigate?.('network')}><QrCode size={18}/><span>{uiText('Rete di Sicurezza')}</span></button><button onClick={()=>onNavigate?.('map')}><MapPin size={18}/><span>{t('v4.menu.location')}</span></button><button onClick={()=>onNavigate?.('activity')}><Activity size={18}/><span>{t('nav.activity')}</span></button>
        </div>
        <div className={`v401-network-note ${networkState?.status === 'ready' ? 'ok' : ''}`}>{networkState?.status === 'ready' ? <CheckCircle2 size={16}/> : <CircleAlert size={16}/>}<span>{networkState?.status === 'ready' ? t('v401.access.networkReady') : t('v401.access.networkPending')}</span></div>
      </section>

      <section className="v402-guard-settings v409-event-only-guard">
        <div className="v402-guard-head"><div className="settings-row-title"><Radio size={19}/><div><strong>{t('v4.device.guardTitle')}</strong><span>{t('v409.guard.unavailableBody')}</span></div></div><span className="v409-guard-badge">{t('v409.guard.eventOnly')}</span></div>
        <div className="v402-connection-state"><i className={`status-dot ${connectionStatus}`}/><span>{connectionStatus === 'connected' ? t('v409.home.signalVerified') : connectionStatus === 'standby' ? t('v409.device.standby') : connectionStatus === 'weak' ? t('v4.device.weak') : t('v4.device.disconnected')}</span></div>
        <div className="v409-guard-explain"><ShieldCheck size={17}/><span>{t('v409.guard.explain')}</span></div>
      </section>

      {device?.hardwareId?.startsWith('MOKO:') && <section className="v4-settings-card wb-network-settings"><div className="settings-row-title"><Radio size={19}/><div><strong>{"" + uiText("Ritrova con la rete Wallaa") + ""}</strong><span>{"" + uiText("I partecipanti alla rete possono segnalare il tuo WB-001 nelle vicinanze.") + ""} · {device.hardwareId.slice(-4)}</span></div></div><label className="v4-switch"><input aria-label={uiText("Attiva ritrovamento WB-001")} type="checkbox" checked={networkDevice?.trackingEnabled===true} onChange={e=>onNetworkTracking?.(e.target.checked)}/><span/></label>{networkDevice?.trackingEnabled&&<p className="wb-network-status">{networkDevice.lastObservation?uiText('Rilevamento ricevuto dalla rete'):uiText('Ritrovamento abilitato · nessun rilevamento ricevuto')}</p>}{networkDevice?.lastObservation?<><p>{"" + uiText("Ultimo rilevamento:") + " "}{new Date(networkDevice.lastObservation.capturedAt).toLocaleString(uiLocale())}</p><p>{"" + uiText("Zona approssimativa: circa") + " "}{Math.round(networkDevice.lastObservation.accuracy)}{" " + uiText("m intorno al telefono ricevente.") + ""}</p><a href={networkDevice.lastObservation.mapsUrl} target="_blank" rel="noreferrer">{"" + uiText("Apri la zona sulla mappa") + ""}</a></>:<p>{"" + uiText("Nessun rilevamento recente.") + ""}</p>}<p>{"" + uiText("Il punto indica la posizione del telefono ricevente, non una posizione GPS autonoma del pulsante.") + ""}</p></section>}
      {device?.hardwareId?.startsWith('MOKO:')&&<section className="v4-settings-card"><div className="settings-row-title"><BellRing size={19}/><div><strong>{uiText('Avvisi disconnessione WB-001')}</strong><span>{uiText('Ricevi avvisi se il collegamento resta interrotto. I Guardian abilitati possono essere avvisati.')}</span></div></div><label className="switch"><input type="checkbox" aria-label={uiText('Avvisi disconnessione WB-001')} checked={connectionGuard.enabled} onChange={event=>onConnectionGuard?.({...connectionGuard,enabled:event.target.checked})}/><span/></label></section>}
      <section className="v4-settings-card"><div className="settings-row-title"><Globe2 size={19}/><div><strong>{t('settings.language')}</strong><span>{t('v4.settings.languageBody')}</span></div></div><select aria-label={t('settings.language')} value={profile.language||'en'} onChange={(e)=>onSaveProfile({...profile,language:e.target.value})}>{LANGUAGES.map((l)=><option key={l.code} value={l.code}>{l.label}</option>)}</select></section>

      <section className="v405-legal-card"><div className="settings-row-title"><FileText size={19}/><div><strong>{t('v405.legal.title')}</strong><span>{t('v405.legal.subtitle')}</span></div></div><button className="v411-privacy-open" type="button" onClick={()=>onNavigate('privacy')}><ShieldCheck size={18}/><span>{t('v411.privacy.open')}</span><ExternalLink size={15}/></button><a href={CONFIG.privacyPolicyUrl} target="_blank" rel="noreferrer"><span>{t('v405.legal.privacy')}</span><ExternalLink size={16}/></a><a href={CONFIG.termsUrl} target="_blank" rel="noreferrer"><span>{t('v405.legal.terms')}</span><ExternalLink size={16}/></a></section>
      <section className="v4-legal-note"><strong>{t('v4.settings.important')}</strong><p>{t('v4.settings.legal')}</p></section>
      <button className="danger-outline" onClick={onReset}><RotateCcw size={18}/> {t('v4.settings.reset')}</button>
      <button className="v405-signout-button" onClick={onSignOut}><LogOut size={18}/> {t('v405.auth.signOut')}</button>
      <button className="delete-account-button" onClick={onDeleteAccount}><Trash2 size={18}/> {t('v4.settings.deleteAccount')}</button>
      </div>
      <div className="settings-tier settings-tier-pro" role="region" aria-labelledby="settings-pro-title">
      <header className="settings-tier-heading"><Crown size={21}/><div><h2 id="settings-pro-title">Wallaa Pro</h2><p>{uiText('Le funzioni aggiuntive del piano Pro, tutte in un unico posto.')}</p></div></header>
      <section className="v4-settings-card v412-plan-card">
        <div className="settings-row-title"><Crown size={19}/><div><strong>Wallaa Pro</strong><span>{t('v412.pro.subtitle')}</span></div></div>
        <span className={`v412-plan-badge ${isPro ? 'pro' : ''}`}><Crown size={12}/>{isPro ? t('v412.pro.active') : t('v412.pro.basicPlan')}</span>
        <div className="v412-feature-list">
          <div className="v412-feature-row"><UsersRound size={18}/><span><strong>{t('v412.pro.contactsTitle')}</strong><small>{isPro ? t('v412.pro.contactsPro') : t('v412.pro.contactsBasic')}</small></span><i className={`v412-feature-state ${isPro?'':'locked'}`}>{isPro ? t('v412.pro.included') : 'PRO'}</i></div>
          <div className="v412-feature-row"><Server size={18}/><span><strong>{"" + uiText("Wallaa Operating Center") + ""}</strong><small>{t('v412.pro.centerBody')}</small></span><i className={`v412-feature-state ${isPro?'':'locked'}`}>{isPro ? t('v412.pro.activeShort') : 'PRO'}</i></div>
          <div className="v412-feature-row"><Navigation size={18}/><span><strong>{t('v412.pro.liveTitle')}</strong><small>{isPro ? t('v412.pro.livePro') : t('v412.pro.liveBasic')}</small></span><i className={`v412-feature-state ${isPro?'':'locked'}`}>{isPro ? t('v412.pro.activeShort') : 'PRO'}</i></div>
        </div>
        <AppleProSubscription identity={networkIdentity} isPro={isPro} language={profile.language} refresh={onSubscriptionChanged}/>
      </section>
      <section className={`v4-settings-card settings-switch-row v419-live-protection ${!isPro ? 'locked' : ''}`}>
        <div className="settings-row-title"><Navigation size={19}/><div><strong>Guardian Mode</strong><span>{isPro ? uiText("I Guardian ricevono la tua posizione solo durante un SOS attivo. iOS può sospendere gli aggiornamenti in background.") : uiText("Disponibile con Wallaa Pro.")}</span></div></div>
        <label className="v4-switch"><input type="checkbox" disabled={!isPro} checked={isPro && profile.liveProtectionEnabled === true} onChange={(e)=>onSaveProfile({...profile,liveProtectionEnabled:e.target.checked})}/><span/></label>
      </section>

      <button type="button" className="health-settings-entry" onClick={()=>onNavigate?.('health-check')}><Activity size={23}/><span><strong>Health Check</strong><small>{uiText('Controllo del movimento e conferma di benessere')}</small></span><i>PRO</i></button>
      </div>
    </div>
  );
}
