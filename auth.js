(() => {
  const SUPABASE_URL = "https://dkxfxlktmwvtbzrrrgwx.supabase.co";
  const SUPABASE_KEY = "sb_publishable_bp53Ix0EIqNNXCVFi6debw_wAoDkC3f";
  const TASK_KEY = "ahead_tasks_v1";
  const USER_MARKER = "ahead_loaded_user";
  const cacheKey = userId => `${TASK_KEY}_${userId}`;
  const queueKey = userId => `ahead_pending_sync_${userId}`;
  const root = document.createElement("section");
  root.id = "aheadAuth";
  root.innerHTML = `
    <div class="auth-card">
      <div class="auth-brand"><img src="icon.svg" alt="AHEAD"><div><strong>AHEAD</strong><small>Stay ahead of every deadline.</small></div></div>
      <h1 id="authTitle">Welcome back</h1>
      <p id="authSubtitle">Log in to continue to your study space.</p>
      <div class="auth-tabs"><button type="button" id="loginTab" class="active">Log in</button><button type="button" id="signupTab">Create account</button></div>
      <form id="authForm">
        <label id="nameLabel" hidden>Full name<input id="fullName" maxlength="80" autocomplete="name"></label>
        <label id="emailLabel" hidden>Email address<input id="email" type="email" autocomplete="email" placeholder="Your email address"></label>
        <label id="usernameLabel">Username<input id="username" required minlength="3" maxlength="20" autocomplete="username" placeholder="Your username"></label>
        <label id="passwordLabel">Password<div class="password-wrap"><input id="password" type="password" required minlength="8" autocomplete="current-password" placeholder="At least 8 characters"><button type="button" class="password-toggle" data-target="password" aria-label="Show password" title="Show password">Show</button></div></label>
        <label id="confirmLabel" hidden>Confirm password<div class="password-wrap"><input id="confirmPassword" type="password" minlength="8" autocomplete="new-password"><button type="button" class="password-toggle" data-target="confirmPassword" aria-label="Show confirm password" title="Show password">Show</button></div></label>
        <button class="primary" id="submitAuth" type="submit">Log in</button>
        <p id="authMessage" role="status" aria-live="polite"></p>
      </form>
      <small class="auth-privacy">Your tasks are private to your account.</small>
    </div>`;
  document.body.prepend(root);
  const syncBadge=document.createElement("div");
  syncBadge.id="syncStatus";
  syncBadge.setAttribute("role","status");
  syncBadge.textContent=navigator.onLine?"":"Offline — changes stay on this device";
  document.body.append(syncBadge);
  let syncStatusTimer;
  function showSyncStatus(message){
    clearTimeout(syncStatusTimer);
    syncBadge.textContent=message;
    syncStatusTimer=setTimeout(()=>{syncBadge.textContent="";},2800);
  }
  const syncStyle=document.createElement("style");
  syncStyle.textContent="#syncStatus{position:fixed;z-index:9999;bottom:12px;left:50%;transform:translateX(-50%);padding:8px 13px;border-radius:20px;background:#173b36;color:#fff;font:600 11px system-ui;box-shadow:0 4px 16px #0002;max-width:90vw;text-align:center;pointer-events:none;transition:opacity .2s}#syncStatus:empty{display:none}";
  document.head.append(syncStyle);
  if(!navigator.onLine)showSyncStatus("Offline — changes stay on this device");
  window.addEventListener("offline",()=>showSyncStatus("Offline — changes saved on this device"));
  window.addEventListener("online",()=>{clearTimeout(syncStatusTimer);syncBadge.textContent="";});
  const style=document.createElement("style");
  style.textContent=`
    body:not(.authenticated) .app,body:not(.authenticated) .mobile-nav{display:none!important}
    body.authenticated #aheadAuth{display:none}
    #aheadAuth{min-height:100vh;display:grid;place-items:center;padding:22px;background:radial-gradient(circle at top right,#d8f4e6,transparent 42%),#f3f7f5;color:#173331;font-family:Inter,system-ui,sans-serif}
    #aheadAuth .auth-card{width:min(100%,440px);background:white;border:1px solid #e4ece8;border-radius:22px;padding:30px;box-shadow:0 12px 35px #12362f12}
    #aheadAuth .auth-brand{display:flex;align-items:center;gap:12px;margin-bottom:24px}#aheadAuth .auth-brand img{width:48px;height:48px}#aheadAuth .auth-brand strong{font-size:24px;letter-spacing:2px}#aheadAuth .auth-brand small{display:block;color:#71817d;font-size:11px}
    #aheadAuth h1{font-size:24px;margin:0 0 6px}#aheadAuth p{color:#71817d;font-size:13px;line-height:1.5}
    #aheadAuth .auth-tabs{display:flex;background:#eef5f1;border-radius:12px;padding:4px;margin:20px 0}
    #aheadAuth .auth-tabs button{flex:1;border:0;border-radius:9px;padding:10px;background:transparent;color:#71817d;font-weight:700;cursor:pointer}
    #aheadAuth .auth-tabs button.active{background:white;color:#0d3936;box-shadow:0 2px 8px #17333112}
    #aheadAuth label{display:grid;gap:7px;margin:13px 0;font-size:12px;font-weight:700;color:#52645f}
    #aheadAuth label[hidden]{display:none}#aheadAuth input{width:100%;padding:12px;border:1px solid #e4ece8;border-radius:10px;font:inherit;color:#173331}
    #aheadAuth .password-wrap{position:relative;display:flex;align-items:center;width:100%}#aheadAuth .password-wrap input{width:100%;padding-right:64px}#aheadAuth .password-wrap .password-toggle{position:absolute;z-index:5;right:10px;top:50%;transform:translateY(-50%);display:inline-flex!important;align-items:center;justify-content:center;min-width:44px;min-height:34px;padding:6px 8px;border:1px solid #d7e7df;border-radius:8px;background:#fff!important;color:#0d3936!important;font:700 12px/1 system-ui,sans-serif;opacity:1;visibility:visible;cursor:pointer}#aheadAuth .password-toggle:focus-visible{outline:2px solid #27856c;border-radius:6px}
    #aheadAuth #submitAuth{width:100%;margin-top:8px;padding:13px}#aheadAuth #authMessage,#aheadAuth #recoveryMessage{min-height:18px;font-size:12px;margin:12px 0 0}#aheadAuth #authMessage.error,#aheadAuth #recoveryMessage.error{color:#b45148}#aheadAuth [hidden]{display:none!important}
    #aheadAuth .auth-privacy{display:block;text-align:center;color:#71817d;margin-top:14px}
    #logoutBtn{border:1px solid #54736b;background:transparent;color:#e5f2ec;border-radius:10px;padding:10px 12px;font-weight:700;text-align:left}
    @media(max-width:900px){#logoutBtn{display:none}}
  `;
  document.head.append(style);
  const $=id=>document.getElementById(id);
  document.querySelectorAll("#aheadAuth .password-toggle").forEach(button=>button.addEventListener("click",()=>{const field=$(button.dataset.target);const showing=field.type==="password";field.type=showing?"text":"password";button.textContent=showing?"Hide":"Show";button.setAttribute("aria-label",showing?"Hide password":"Show password");button.title=showing?"Hide password":"Show password";}));
  const client=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  let mode="login", syncing=false;
  const say=(msg,error=false)=>{$("authMessage").textContent=msg;$("authMessage").className=error?"error":""};
  const setMode=next=>{
    mode=next;$("loginTab").classList.toggle("active",mode==="login");$("signupTab").classList.toggle("active",mode==="signup");
    $("nameLabel").hidden=mode!=="signup";$("emailLabel").hidden=mode!=="signup";$("email").required=mode==="signup";$("confirmLabel").hidden=mode!=="signup";
    $("usernameLabel").hidden=false;$("passwordLabel").hidden=false;
    $("username").required=true;$("password").required=true;
    $("loginTab").parentElement.hidden=false;
    $("authTitle").textContent=mode==="login"?"Welcome back":"Create your AHEAD account";
    $("authSubtitle").textContent=mode==="login"?"Log in to continue to your study space.":"Create an account to save your own tasks and calendar.";
    $("submitAuth").textContent=mode==="login"?"Log in":"Create account";$("password").autocomplete=mode==="login"?"current-password":"new-password";say("");
  };
  $("loginTab").addEventListener("click",()=>setMode("login"));
  $("signupTab").addEventListener("click",()=>setMode("signup"));
  const validUsername=name=>/^[a-z0-9._-]{3,20}$/.test(name);
  async function prepareUser(user){
    say("Loading your personal tasks...");
    const cached=localStorage.getItem(cacheKey(user.id));
    const pending=localStorage.getItem(queueKey(user.id))==="1";
    let rows;
    try{
      const {data,error}=await client.from("ahead_tasks").select("*").eq("user_id",user.id).order("due_date",{ascending:true});
      if(error)throw error;
      rows=(data||[]).map(row=>({id:row.id,name:row.title,subject:row.subject||"",notes:row.description||"",date:row.due_date,done:!!row.completed,priority:row.priority||"Medium",reminderAt:row.reminder_at?new Date(row.reminder_at).toISOString().slice(0,16):"",createdAt:row.created_at?new Date(row.created_at).getTime():Date.now()}));
      if(pending&&cached){rows=JSON.parse(cached);}
    }catch(error){
      if(!cached)throw new Error("You're offline and no saved tasks are available on this device yet. Connect once to load your planner.");
      rows=JSON.parse(cached);
      say("Offline mode: showing tasks saved on this device.");
    }
    localStorage.setItem(TASK_KEY,JSON.stringify(rows));
    localStorage.setItem(USER_MARKER,user.id);
    if(pending&&navigator.onLine)syncTasks(JSON.stringify(rows),user);
    location.reload();
  }
  $("authForm").addEventListener("submit",async event=>{
    event.preventDefault();$("submitAuth").disabled=true;say("Please wait...");
    const username=$("username").value.trim().toLowerCase(),password=$("password").value;
    try{
      if(!validUsername(username))throw new Error("Use 3–20 characters: lowercase letters, numbers, dots, underscores, or hyphens.");
      let user, session;
      if(mode==="signup"){
        const fullName=$("fullName").value.trim(), email=$("email").value.trim();
        if(!fullName)throw new Error("Please enter your full name.");
        if(!email)throw new Error("Please enter your email address.");
        if(password!==$("confirmPassword").value)throw new Error("Your passwords do not match.");
        const result=await client.auth.signUp({email,password,options:{data:{username,full_name:fullName}}});
        if(result.error)throw result.error;
        user=result.data.user;session=result.data.session;
      }else{
        const result=await client.functions.invoke("username-login",{body:{username,password}});
        if(result.error)throw result.error;
        session=result.data?.session;user=session?.user;
        if(!session||!user)throw new Error(result.data?.error||"Login failed. Please check your username and password.");
        const saved=await client.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});
        if(saved.error)throw saved.error;
      }
      if(!session||!user)throw new Error("Account created, but no session was returned. Please check your email confirmation settings, then log in.");
      await prepareUser(user);
    }catch(error){say(error.message||"Something went wrong. Please try again.",true);}
    finally{$("submitAuth").disabled=false;}
  });
  function urlBase64ToUint8Array(base64String){
    const padding='='.repeat((4-base64String.length%4)%4);
    const base64=(base64String+padding).replace(/-/g,'+').replace(/_/g,'/');
    const raw=atob(base64);
    return Uint8Array.from([...raw].map(char=>char.charCodeAt(0)));
  }

  window.aheadEnablePush=async function(){
    if(!window.isSecureContext)throw new Error('Open AHEAD using its HTTPS address to enable notifications.');
    const {data:userData,error:userError}=await client.auth.getUser();
    if(userError||!userData.user)throw new Error('Please log in before enabling reminders.');
    const registration=await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    const {data:config,error:configError}=await client.functions.invoke('push-config');
    if(configError)throw configError;
    const publicKey=config?.publicKey;
    if(!publicKey)throw new Error('AHEAD could not load its notification configuration.');
    let subscription=await registration.pushManager.getSubscription();
    if(!subscription){
      subscription=await registration.pushManager.subscribe({
        userVisibleOnly:true,
        applicationServerKey:urlBase64ToUint8Array(publicKey)
      });
    }
    const json=subscription.toJSON();
    if(!json.endpoint||!json.keys?.p256dh||!json.keys?.auth)throw new Error('The browser returned an incomplete notification subscription.');
    const {error:saveError}=await client.from('ahead_push_subscriptions').upsert({
      user_id:userData.user.id,
      endpoint:json.endpoint,
      p256dh:json.keys.p256dh,
      auth:json.keys.auth
    },{onConflict:'endpoint'});
    if(saveError)throw saveError;
    return true;
  };

  async function syncTasks(value,user){
    if(syncing||!user||!navigator.onLine)return;
    syncing=true;
    try{
      const list=JSON.parse(value||"[]");
      const rows=list.map(t=>({id:t.id,user_id:user.id,title:t.name,subject:t.subject||"",description:t.notes||"",due_date:t.date,completed:!!t.done,priority:t.priority||"Medium",reminder_at:t.reminderAt?new Date(t.reminderAt).toISOString():null}));
      if(rows.length){const {error}=await client.from("ahead_tasks").upsert(rows,{onConflict:"id"});if(error)throw error;}
      const ids=list.map(t=>t.id);
      let query=client.from("ahead_tasks").delete().eq("user_id",user.id);
      if(ids.length)query=query.not("id","in","("+ids.join(",")+")");
      const {error}=await query;if(error)throw error;
      localStorage.setItem(cacheKey(user.id),JSON.stringify(list));
      localStorage.removeItem(queueKey(user.id));
      clearTimeout(syncStatusTimer);syncBadge.textContent="";
    }catch(error){
      console.error("AHEAD sync:",error);
      localStorage.setItem(cacheKey(user.id),value||"[]");
      localStorage.setItem(queueKey(user.id),"1");
      showSyncStatus("Offline changes saved on this device");
    }finally{syncing=false;}
  }
  async function start(){
    const {data,error}=await client.auth.getSession();if(error)throw error;
    const user=data.session?.user;
    if(!user){sessionStorage.removeItem(USER_MARKER);document.body.classList.remove("authenticated");return;}
    if(localStorage.getItem(USER_MARKER)!==user.id){await prepareUser(user);return;}
    document.body.classList.add("authenticated");
    const originalSet=localStorage.setItem.bind(localStorage);
    localStorage.setItem=(key,value)=>{originalSet(key,value);if(key===TASK_KEY){originalSet(cacheKey(user.id),value);originalSet(queueKey(user.id),"1");syncTasks(value,user);}};
    if(navigator.onLine&&localStorage.getItem(queueKey(user.id))==="1")syncTasks(localStorage.getItem(TASK_KEY)||"[]",user);
    window.addEventListener("online",()=>syncTasks(localStorage.getItem(TASK_KEY)||"[]",user));
    const side=document.querySelector("aside");
    if(side&&!document.getElementById("logoutBtn")){const button=document.createElement("button");button.id="logoutBtn";button.type="button";button.textContent="↪ Log out";side.insertBefore(button,side.querySelector(".side-note"));button.addEventListener("click",logout);}
    const mobile=document.querySelector(".mobile-nav");
    if(mobile&&!document.getElementById("mobileLogout")){const button=document.createElement("button");button.id="mobileLogout";button.className="nav-btn";button.textContent="↪ Log out";button.addEventListener("click",logout);mobile.append(button);}
    const name=user.user_metadata?.full_name||user.user_metadata?.username||"student";
    const heading=document.getElementById("pageTitle");if(heading)heading.textContent="Welcome, "+name+"! 👋";
    client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||!session)document.body.classList.remove("authenticated");});
  }
  async function logout(){await client.auth.signOut();sessionStorage.removeItem(USER_MARKER);localStorage.removeItem(TASK_KEY);location.reload();}
  window.addEventListener("storage",event=>{if(event.key===TASK_KEY&&event.newValue){client.auth.getUser().then(({data})=>syncTasks(event.newValue,data.user));}});
  start().catch(error=>say("Could not connect to AHEAD: "+(error.message||"Please refresh and try again."),true));
})();