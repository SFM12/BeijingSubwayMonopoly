(function(){
  const meText = document.getElementById('meText');
  const singleBtn = document.getElementById('singleBtn');
  const onlineBtn = document.getElementById('onlineBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const accountBtn = document.getElementById('accountBtn');

  async function api(path, options = {}) {
    const res = await fetch(path, {
      method: options.method || 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }

  api('/api/auth/me').then((d)=>{
    if(!d.user){ location.replace('/login.html'); return; }
    meText.textContent = `当前登录：${d.user.username}${d.user.role === 'admin' ? '（管理员）' : ''}`;
  }).catch(()=> location.replace('/login.html'));

  singleBtn?.addEventListener('click', ()=>{ location.href = '/index.html'; });
  onlineBtn?.addEventListener('click', ()=>{ location.href = '/lobby.html'; });
  accountBtn?.addEventListener('click', ()=>{ location.href = '/account.html'; });
  logoutBtn?.addEventListener('click', async ()=>{
    try { await api('/api/auth/logout', { method:'POST' }); } catch(_) {}
    location.href = '/login.html';
  });
})();
