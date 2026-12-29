/* ================= Google sign-in + cloud storage (Firebase), used on the RepKit website ================= */
/* Data layout in Cloud Firestore:
   users/{uid}                 -> {json: everything except workouts, updatedAt}
   users/{uid}/workouts/{start} -> {json: one finished workout}
   Each user can only read and write their own documents (see firestore.rules). */
function wid(w){return String(w.start)}
function mergeCloud(base,wks){noUndo();const loc=S,byId=new Map();
  const wgone=mergeWorkouts(byId,loc,base,wks);
  const union=(a=[],b=[],key='id')=>{const m=new Map();[...a,...b].forEach(x=>m.set(x[key],x));return [...m.values()]};
  const newer=(base.updatedAt||0)>(loc.updatedAt||0)?base:loc;
  const active=mergeActive(loc,base,newer,wgone,byId),actStart=(active||{}).start;
  S=Object.assign({},loc,newer,{workouts:[...byId.values()].filter(w=>w.start!==actStart).sort((a,b)=>b.start-a.start),cardio:union(loc.cardio,base.cardio),custom:union(loc.custom,base.custom),...mergePlans(loc,base,newer),sched:newer===base?union(loc.sched,base.sched):union(base.sched,loc.sched),
    ...(loc.cut||base.cut?{cut:mergeCut(loc.cut,base.cut)}:{}),...Object.fromEntries(['style','from','edit'].filter(k=>loc[k]||base[k]).map(k=>[k,mergeStyle(loc[k],base[k])])),steps:mergeSteps(loc.steps,base.steps),...(loc.rest||base.rest?{rest:mergeCut(loc.rest,base.rest)}:{}),streaks:union(loc.streaks,base.streaks),body:{h:newer.body?.h||loc.body?.h||0,log:union(loc.body?.log,base.body?.log,'t').sort((a,b)=>a.t-b.t)},...(Object.keys(wgone).length?{wgone}:{}),active});norm();applyCut();seePlans()}
async function fbInit(cfg){try{
  const V='13.3.0',app=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),au=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),fs=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const fa=app.initializeApp(cfg),auth=au.getAuth(fa),db=fs.getFirestore(fa);FB.api={au,fs,auth,db};FB.ready=true;
  try{await au.getRedirectResult(auth)}catch(e){}
  au.onAuthStateChanged(auth,async u=>{FB.user=u;if(!u){FB.state='';sync('local');view();return}
    FB.state='syncing';view();sync('');
    try{const me=fs.doc(db,'users',u.uid),[d,ws]=await Promise.all([fs.getDoc(me),fs.getDocs(fs.collection(db,'users',u.uid,'workouts'))]);
      const base=d.exists()?JSON.parse(d.data().json||'{}'):{},wks=ws.docs.map(x=>JSON.parse(x.data().json));FB.sent={};ws.docs.forEach(x=>FB.sent[x.id]=x.data().json);
      if(!S.name&&u.displayName)S.name=u.displayName.split(' ')[0];
      mergeCloud(base,wks);try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}rebuildPB();await fbPush();view()}
    catch(e){FB.state='error';sync('local');view()}});
  view()}catch(e){FB.ready=false;console.warn('Firebase not available',e)}}
async function fbPush(){if(!FB.user)return;if(writing){pending=true;return}writing=true;FB.state='saving';
  const {fs,db}=FB.api,uid=FB.user.uid;
  try{const {workouts,...rest}=S,batch=fs.writeBatch(db);let n=0;
    batch.set(fs.doc(db,'users',uid),{json:JSON.stringify(rest),updatedAt:S.updatedAt||Date.now()});n++;
    const now=new Set();for(const w of workouts){const k=wid(w),j=JSON.stringify(w);now.add(k);if(FB.sent[k]!==j){batch.set(fs.doc(db,'users',uid,'workouts',k),{json:j});FB.sent[k]=j;n++}if(n>=450)break}
    for(const k of Object.keys(FB.sent))if(!now.has(k)){batch.delete(fs.doc(db,'users',uid,'workouts',k));delete FB.sent[k]}
    await batch.commit();FB.state='synced';sync('cloud')}
  catch(e){FB.state='error';sync('local')}
  writing=false;if(pending){pending=false;fbPush()}}
async function fbSignIn(){const {au,auth}=FB.api,pv=new au.GoogleAuthProvider();
  try{await au.signInWithPopup(auth,pv)}catch(e){if(e&&/popup-blocked|operation-not-supported/.test(e.code||''))au.signInWithRedirect(auth,pv);else if(e&&!/popup-closed|cancelled-popup/.test(e.code||'')){UI.gnote='Sign-in did not finish: '+(e.code||'unknown error');view()}}}
async function fbSignOut(){try{await fbPush()}catch(e){}await FB.api.au.signOut(FB.api.auth);FB.sent={};toast('Signed out. Your data stays on this device too.')}
if(window.REPKIT_FIREBASE&&window.REPKIT_FIREBASE.apiKey)fbInit(window.REPKIT_FIREBASE);

/* ================= account sync (when RepKit runs inside Claude) ================= */
(async()=>{if(window.REPKIT_FIREBASE&&window.REPKIT_FIREBASE.apiKey)return;sync('');const to=setTimeout(()=>sync('local'),10000);
  try{if(!window.claude||!window.claude.use){clearTimeout(to);sync('local');return}
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user){clearTimeout(to);sync('local');return}
    const id=await user.id();ref=db.collection('data/users/'+id).doc('repkit');
    const snap=await ref.get();clearTimeout(to);const d=snap&&typeof snap.data==='function'?snap.data():snap;
    if(d&&d.json){try{const cloud=JSON.parse(d.json);if(cloud.workouts&&(cloud.updatedAt||0)>=(S.updatedAt||0)){S=Object.assign(S,cloud);norm()}}catch(e){}}
    sync('cloud');rebuildPB();view();push()}
  catch(e){clearTimeout(to);sync('local')}})();
