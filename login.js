(function(){
  const msg = document.getElementById('msg');
  const userInput = document.getElementById('username');
  const passInput = document.getElementById('password');
  const loginBtn = document.getElementById('loginBtn');
  const params = new URLSearchParams(location.search);
  const next = params.get('next') || '/mode.html';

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
    if(d && d.user){ location.replace(next); }
  }).catch(()=>{});

  loginBtn?.addEventListener('click', async ()=>{
    msg.textContent = '';
    try {
      await api('/api/auth/login', { method: 'POST', body: { username: userInput.value.trim(), password: passInput.value } });
      location.href = next;
    } catch (err) {
      msg.textContent = err.message || '登录失败';
    }
  });
})();
