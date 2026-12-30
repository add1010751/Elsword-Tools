// 攔截工具標籤：交給首頁框架切換，不開新分頁
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-tool]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (window.parent !== window) parent.postMessage({ tool: a.dataset.tool }, location.origin);
  else { // 直接開啟子頁時
    try { localStorage.setItem('tool', a.dataset.tool); } catch (err) {}
    location.href = '../../index.html';
  }
});

// 深淺色與音效：任一工具切換後，其他工具立即同步
window.addEventListener('storage', e => {
  const root = document.documentElement;
  if (e.key === 'theme') {
    const light = root.dataset.theme === 'light' || root.classList.contains('light');
    if (light !== (e.newValue === 'light')) document.querySelector('#theme-toggle, #theme')?.click();
  }
  if (e.key === 'muted') {
    const btn = document.querySelector('#mute-toggle, #mute');
    if (btn && (btn.getAttribute('aria-pressed') === 'true') !== (e.newValue === '1')) btn.click();
  }
});

// 切換到別的頁面時，停止本頁仍在播放的音效/音樂
const playing = new Set();
const nativePlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
  playing.add(this);
  this.addEventListener('ended', () => playing.delete(this), { once: true });
  return nativePlay.call(this);
};
window.addEventListener('message', e => {
  if (e.origin !== location.origin || e.data !== 'stop-audio') return;
  playing.forEach(a => a.pause());
  playing.clear();
});

// 按目前頁面的按鈕：詢問是否複製本頁網址
function copyText(text) {
  const fallback = () => {
    const box = document.createElement('textarea');
    box.value = text;
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok ? Promise.resolve() : Promise.reject();
  };
  return navigator.clipboard ? navigator.clipboard.writeText(text).catch(fallback) : fallback();
}

const currentBtn = document.querySelector('.top-nav-links a[aria-current="page"]');
if (currentBtn) {
  currentBtn.removeAttribute('aria-disabled');
  currentBtn.tabIndex = 0;
  currentBtn.setAttribute('role', 'button');

  const dialog = document.createElement('dialog');
  dialog.className = 'copy-dialog';
  dialog.innerHTML = '<p>是否要複製當前網址</p><button type="button" class="ok">是</button><button type="button" class="no">否</button>';
  document.body.appendChild(dialog);
  const msg = dialog.querySelector('p');
  const ok = dialog.querySelector('.ok');
  const no = dialog.querySelector('.no');
  const url = location.origin + location.pathname;

  currentBtn.addEventListener('click', () => {
    msg.textContent = '是否要複製當前網址';
    ok.hidden = false;
    no.textContent = '否';
    dialog.showModal();
  });
  currentBtn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); currentBtn.click(); }
  });
  ok.addEventListener('click', () => {
    copyText(url).then(
      () => { msg.textContent = '已複製網址'; },
      () => { msg.textContent = '複製失敗，請手動複製：' + url; }
    ).then(() => { ok.hidden = true; no.textContent = '關閉'; });
  });
  no.addEventListener('click', () => dialog.close());
}
