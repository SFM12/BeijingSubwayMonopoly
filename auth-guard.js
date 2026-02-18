(function(){
  const path = (location.pathname || "/").toLowerCase();
  const needAuth = ["/index.html","/online.html","/lobby.html","/mode.html","/admin.html","/account.html"].includes(path);
  const needAdmin = path === "/admin.html";
  if(!needAuth && !needAdmin) return;

  fetch('/api/auth/me', { cache: 'no-store' })
    .then((r)=>r.ok ? r.json() : Promise.resolve({ user:null }))
    .then((d)=>{
      const user = d && d.user ? d.user : null;
      if(!user){
        const next = encodeURIComponent(location.pathname + location.search);
        location.replace(`/login.html?next=${next}`);
        return;
      }
      if(needAdmin && user.role !== 'admin'){
        location.replace('/admin-login.html');
      }
    })
    .catch(()=>{
      const next = encodeURIComponent(location.pathname + location.search);
      location.replace(`/login.html?next=${next}`);
    });
})();
