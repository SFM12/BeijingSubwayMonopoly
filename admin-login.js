(function(){
  const msg = document.getElementById('msg');
  const username = document.getElementById('username');
  const password = document.getElementById('password');
  const btn = document.getElementById('adminLoginBtn');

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

  btn?.addEventListener('click', async ()=>{
    msg.textContent = '';
    try {
      const r = await api('/api/auth/login', { method: 'POST', body: { username: username.value.trim(), password: password.value } });
      if(!r.user || r.user.role !== 'admin') throw new Error('当前账号不是管理员');
      location.href = '/admin.html';
    } catch (err) {
      msg.textContent = err.message || '登录失败';
    }
  });
})();
