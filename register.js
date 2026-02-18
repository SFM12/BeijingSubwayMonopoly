(function(){
  const msg = document.getElementById('msg');
  const userInput = document.getElementById('username');
  const passInput = document.getElementById('password');
  const inviteInput = document.getElementById('inviteCode');
  const regBtn = document.getElementById('registerBtn');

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

  regBtn?.addEventListener('click', async ()=>{
    msg.textContent = '';
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: {
          username: userInput.value.trim(),
          password: passInput.value,
          inviteCode: inviteInput.value.trim()
        }
      });
      location.href = '/mode.html';
    } catch (err) {
      msg.textContent = err.message || '注册失败';
    }
  });
})();
