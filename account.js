(function(){
  const meText = document.getElementById("meText");
  const msg = document.getElementById("msg");
  const avatarPreview = document.getElementById("avatarPreview");
  const avatarFile = document.getElementById("avatarFile");
  const saveBtn = document.getElementById("saveBtn");
  let me = null;
  let avatarData = "";

  async function api(path, options = {}) {
    const res = await fetch(path, {
      method: options.method || "GET",
      headers: { "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) throw new Error(data.message || `HTTP ${res.status}`);
    return data;
  }

  function renderPreview() {
    if (!avatarPreview) return;
    const name = (me?.username || "").trim();
    if (avatarData && avatarData.startsWith("data:image/")) {
      avatarPreview.innerHTML = `<img src="${avatarData}" alt="${name}" />`;
    } else {
      avatarPreview.textContent = name ? name[0] : "?";
    }
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ""));
      fr.onerror = () => reject(new Error("读取图片失败"));
      fr.readAsDataURL(file);
    });
  }

  async function init() {
    const r = await api("/api/auth/profile");
    me = r.profile || null;
    if (!me) {
      location.replace("/login.html");
      return;
    }
    meText.textContent = `当前用户：${me.username}`;
    avatarData = me.avatar || "";
    renderPreview();
  }

  avatarFile?.addEventListener("change", async () => {
    msg.textContent = "";
    const file = avatarFile.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      msg.textContent = "图片过大，请选择不超过 5MB 的头像";
      return;
    }
    try {
      avatarData = await fileToDataURL(file);
      renderPreview();
    } catch (err) {
      msg.textContent = err.message || "读取图片失败";
    }
  });

  saveBtn?.addEventListener("click", async () => {
    msg.textContent = "";
    try {
      const r = await api("/api/auth/profile", { method: "POST", body: { avatar: avatarData || "" } });
      me = r.profile || me;
      avatarData = me.avatar || "";
      renderPreview();
      msg.style.color = "#166534";
      msg.textContent = "保存成功";
      setTimeout(() => { msg.style.color = ""; }, 1200);
    } catch (err) {
      msg.style.color = "";
      msg.textContent = err.message || "保存失败";
    }
  });

  init().catch((err) => {
    msg.textContent = err.message || "加载失败";
  });
})();
