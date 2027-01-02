/* FED Login (Supabase): nice merged login, no redirect, no email confirmation. */
(function(){
  var SUPA="https://hociyltugacmailoztkg.supabase.co";
  var KEY="sb_publishable_1pZSvDWkNTcIn-E5XKpr1Q_0Erlt1MM";
  var STORE="fed-login-session";
  function saveSession(d){
    if(!d||!d.access_token) return null;
    var s={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||(Math.floor(Date.now()/1000)+(d.expires_in||3600)),user:d.user||null};
    try{localStorage.setItem(STORE,JSON.stringify(s));}catch(e){}
    return s;
  }
  function loadSession(){
    try{return JSON.parse(localStorage.getItem(STORE)||"null");}catch(e){return null;}
  }
  function clearSession(){ try{localStorage.removeItem(STORE);}catch(e){} }
  function headers(token){
    var h={"apikey":KEY,"Content-Type":"application/json"};
    h["Authorization"]="Bearer "+(token||KEY);
    return h;
  }
  function api(path,opts){
    opts=opts||{};
    return fetch(SUPA+path,{method:opts.method||"GET",headers:headers(opts.token),body:opts.body?JSON.stringify(opts.body):undefined})
      .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return {ok:r.ok,status:r.status,d:d};});});
  }
  /* Magic link return: tokens in URL hash */
  if(location.hash&&location.hash.indexOf("access_token=")>-1){
    var p=new URLSearchParams(location.hash.slice(1));
    saveSession({access_token:p.get("access_token"),refresh_token:p.get("refresh_token"),expires_in:parseInt(p.get("expires_in")||"3600",10)});
    history.replaceState(null,"",location.pathname+location.search);
  }
  function ready(fn){ if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",fn); else fn(); }
  ready(function(){
    var nav=document.querySelector(".site-nav, header nav, nav, header");
    if(document.getElementById("fed-auth")) return;
    var floating=!nav;
    if(!nav){nav=document.createElement("div");nav.style.cssText="position:fixed;top:12px;right:12px;z-index:9998";document.body.appendChild(nav);}
    var box=document.createElement("span");
    box.id="fed-auth";
    box.style.cssText="display:inline-flex;gap:8px;align-items:center;margin-left:8px";
    box.innerHTML='<a id="fed-login" href="#" style="padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:inherit;border:1px solid rgba(255,255,255,.35);font-weight:800;text-decoration:none">Log In</a>'
      +'<a id="fed-signup" href="#" style="padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:inherit;border:1px solid rgba(255,255,255,.45);font-weight:800;text-decoration:none">Sign Up</a>'
      +'<span id="fed-user" style="display:none;align-items:center;gap:10px"><span id="fed-avatar" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.4);color:inherit;display:inline-flex;align-items:center;justify-content:center;font-weight:900"></span><span id="fed-name" style="font-weight:800"></span>'
      +'<button id="fed-logout" type="button" style="padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:inherit;font-weight:800;cursor:pointer">Log Out</button></span>';
    nav.appendChild(box);

    var mode="login";
    var wrap=document.createElement("div");
    wrap.id="fed-modal";
    wrap.style.cssText="display:none;position:fixed;inset:0;background:rgba(0,0,0,.28);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);z-index:9999;align-items:center;justify-content:center;padding:16px";
    wrap.innerHTML='<div style="background:rgba(255,255,255,.10);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:20px;padding:28px;max-width:430px;width:100%;font-family:system-ui,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.28)">'
      +'<div style="height:1px;border-radius:99px;background:rgba(255,255,255,.45);margin:-8px 0 18px"></div>'
      +'<div style="display:flex;justify-content:space-between;align-items:start"><div><div style="font-size:13px;letter-spacing:.14em;color:rgba(255,255,255,.75);font-weight:900">FEDPROMPTLY</div><h2 id="fed-m-title" style="margin:4px 0 0;font-size:28px">Welcome back</h2><p id="fed-m-sub" style="margin:6px 0 0;color:rgba(255,255,255,.78)">Log in here. No redirect, no email confirmation.</p></div><button id="fed-m-close" type="button" aria-label="Close" style="background:transparent;border:0;color:#fff;font-size:26px;cursor:pointer;line-height:1">×</button></div>'
      +'<div style="display:flex;gap:8px;margin:20px 0 4px"><button id="fed-m-tab-login" type="button" style="flex:1;padding:12px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;font-weight:900;cursor:pointer">Log In</button><button id="fed-m-tab-signup" type="button" style="flex:1;padding:12px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;font-weight:900;cursor:pointer">Sign Up</button><button id="fed-m-tab-magic" type="button" style="flex:1;padding:12px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;font-weight:900;cursor:pointer">Magic Link</button></div>'
      +'<form id="fed-m-form">'
      +'<div id="fed-m-urow" style="display:none"><label style="display:block;margin:14px 0 6px;font-weight:700">Username</label><input id="fed-m-username" autocomplete="username" style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff"></div>'
      +'<label style="display:block;margin:14px 0 6px;font-weight:700">Email</label><input id="fed-m-email" type="email" autocomplete="email" required style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff">'
      +'<div id="fed-m-prow"><label style="display:block;margin:14px 0 6px;font-weight:700">Password</label><input id="fed-m-password" type="password" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff">'
      +'<button id="fed-m-show" type="button" style="margin-top:8px;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.10);color:#fff;cursor:pointer;font-weight:700">Show password</button></div>'
      +'<div id="fed-m-confirm" style="display:none"><label style="display:block;margin:14px 0 6px;font-weight:700">Confirm password</label><input id="fed-m-confirm-pw" type="password" autocomplete="new-password" style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.10);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff">'
      +'<label style="display:block;margin:14px 0"><input type="checkbox" id="fed-m-age"> I confirm I am 18 years or older</label>'
      +'<label style="display:block;margin:10px 0"><input type="checkbox" id="fed-m-terms"> I agree to the Terms &amp; Conditions</label></div>'
      +'<button id="fed-m-go" type="submit" style="width:100%;margin-top:20px;padding:15px;border:0;border-radius:999px;background:rgba(255,255,255,.22);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.5);color:#fff;font-weight:900;font-size:16px;cursor:pointer">Log In</button>'
      +'<div style="text-align:center;margin-top:14px"><a href="#" id="fed-m-forgot" style="color:#fff">Forgot password?</a></div>'
      +'<div id="fed-m-msg" style="margin-top:12px;min-height:22px;text-align:center"></div></form></div>';
    document.body.appendChild(wrap);
    function tab(id,on){
      var el=document.getElementById(id);
      el.style.background=on?"rgba(255,255,255,.28)":"transparent";
      el.style.color="#fff";
    }
    function setMode(m){
      mode=m;
      document.getElementById("fed-m-title").textContent=m==="signup"?"Create your account":(m==="magic"?"Magic link":"Welcome back");
      document.getElementById("fed-m-sub").textContent=m==="signup"?"Sign up and you are in immediately. No email confirmation.":(m==="magic"?"We email you a sign-in link. No password needed.":"Log in here. No redirect, no email confirmation.");
      document.getElementById("fed-m-go").textContent=m==="signup"?"Sign Up":(m==="magic"?"Email me a magic link":"Log In");
      document.getElementById("fed-m-urow").style.display=m==="signup"?"block":"none";
      document.getElementById("fed-m-confirm").style.display=m==="signup"?"block":"none";
      document.getElementById("fed-m-prow").style.display=m==="magic"?"none":"block";
      document.getElementById("fed-m-password").required=m!=="magic";
      tab("fed-m-tab-login",m==="login"); tab("fed-m-tab-signup",m==="signup"); tab("fed-m-tab-magic",m==="magic");
    }
    function open(m){ setMode(m); wrap.style.display="flex"; }
    window.FedLogin={open:open};
    document.getElementById("fed-login").addEventListener("click",function(e){e.preventDefault();open("login");});
    document.getElementById("fed-signup").addEventListener("click",function(e){e.preventDefault();open("signup");});
    document.getElementById("fed-m-tab-login").addEventListener("click",function(){setMode("login");});
    document.getElementById("fed-m-tab-signup").addEventListener("click",function(){setMode("signup");});
    document.getElementById("fed-m-tab-magic").addEventListener("click",function(){setMode("magic");});
    document.getElementById("fed-m-close").addEventListener("click",function(){wrap.style.display="none";});
    wrap.addEventListener("click",function(e){if(e.target===wrap)wrap.style.display="none";});
    document.getElementById("fed-m-show").addEventListener("click",function(){
      var pw=document.getElementById("fed-m-password"), cp=document.getElementById("fed-m-confirm-pw");
      var on=pw.type==="password";
      pw.type=on?"text":"password"; cp.type=on?"text":"password";
      this.textContent=on?"Hide password":"Show password";
    });
    document.getElementById("fed-m-forgot").addEventListener("click",function(e){
      e.preventDefault();
      var email=document.getElementById("fed-m-email").value, msg=document.getElementById("fed-m-msg");
      if(!email){msg.textContent="Enter your email first.";return;}
      msg.textContent="Sending reset email...";
      api("/auth/v1/recover",{method:"POST",body:{email:email}}).then(function(x){
        msg.textContent=x.ok?"Reset email sent. Check your inbox.":((x.d&&(x.d.msg||x.d.message))||"Reset failed.");
      });
    });
    function showUser(user){
      if(!user) return;
      var meta=user.user_metadata||{};
      var name=meta.display_name||meta.username||user.email||"Member";
      document.getElementById("fed-login").style.display="none";
      document.getElementById("fed-signup").style.display="none";
      var ub=document.getElementById("fed-user");
      ub.style.display="inline-flex";
      document.getElementById("fed-name").textContent=name;
      document.getElementById("fed-avatar").textContent=name.slice(0,1).toUpperCase();
    }
    document.getElementById("fed-logout").addEventListener("click",function(){
      var s=loadSession();
      var done=function(){clearSession();location.reload();};
      if(s&&s.access_token) api("/auth/v1/logout",{method:"POST",token:s.access_token}).then(done).catch(done);
      else done();
    });
    function refresh(s){
      if(!s||!s.refresh_token) return Promise.resolve(null);
      return api("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.refresh_token}}).then(function(x){
        return x.ok?saveSession(x.d):null;
      });
    }
    function check(){
      var s=loadSession();
      if(!s) return;
      if(s.user&&s.expires_at&&s.expires_at>Math.floor(Date.now()/1000)+30){showUser(s.user);return;}
      var use=function(sess){
        if(!sess){clearSession();return;}
        api("/auth/v1/user",{token:sess.access_token}).then(function(x){
          if(x.ok){sess.user=x.d;saveSession(sess);showUser(x.d);}
          else clearSession();
        });
      };
      if(s.expires_at&&s.expires_at<=Math.floor(Date.now()/1000)+30) refresh(s).then(use);
      else use(s);
    }
    document.getElementById("fed-m-form").addEventListener("submit",function(e){
      e.preventDefault();
      var msg=document.getElementById("fed-m-msg");
      var email=document.getElementById("fed-m-email").value.trim();
      var password=document.getElementById("fed-m-password").value;
      msg.textContent="Working...";
      if(mode==="magic"){
        api("/auth/v1/otp",{method:"POST",body:{email:email,create_user:true}}).then(function(x){
          msg.textContent=x.ok?"Magic link sent. Check your email.":((x.d&&(x.d.msg||x.d.message))||"Magic link failed.");
        });
        return;
      }
      if(mode==="signup"){
        if(password!==document.getElementById("fed-m-confirm-pw").value){msg.textContent="Passwords do not match.";return;}
        if(!document.getElementById("fed-m-age").checked||!document.getElementById("fed-m-terms").checked){msg.textContent="Check 18+ and Terms to sign up.";return;}
        var username=document.getElementById("fed-m-username").value.trim();
        api("/auth/v1/signup",{method:"POST",body:{email:email,password:password,data:{username:username,display_name:username}}}).then(function(x){
          if(x.ok&&x.d.access_token){saveSession(x.d);msg.textContent="Done. You are signed in.";setTimeout(function(){location.reload();},600);}
          else if(x.ok){msg.textContent="Account created. Now log in.";setMode("login");}
          else msg.textContent=(x.d&&(x.d.msg||x.d.message||x.d.error_description))||"Sign up failed.";
        });
        return;
      }
      api("/auth/v1/token?grant_type=password",{method:"POST",body:{email:email,password:password}}).then(function(x){
        if(x.ok){saveSession(x.d);msg.textContent="Done. You are signed in.";setTimeout(function(){location.reload();},600);}
        else msg.textContent=(x.d&&(x.d.msg||x.d.message||x.d.error_description))||"Log in failed.";
      });
    });
    /* Old buttons open the new login: no duplicate buttons. */
    var oldLogin=[], oldSignup=[];
    document.querySelectorAll("button, a").forEach(function(el){
      if(el.closest && el.closest("#fed-auth, #fed-modal")) return;
      var t=(el.textContent||"").trim().toLowerCase();
      if(t==="log in"||t==="login") oldLogin.push(el);
      if(t==="sign up"||t==="signup") oldSignup.push(el);
    });
    if(oldLogin.length||oldSignup.length){
      document.getElementById("fed-login").style.display="none";
      document.getElementById("fed-signup").style.display="none";
      oldLogin.forEach(function(el){ el.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();open("login");},true); });
      oldSignup.forEach(function(el){ el.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();open("signup");},true); });
    }
    check();
  });
})();
