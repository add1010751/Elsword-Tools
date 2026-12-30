// 攔截工具標籤：交給首頁框架切換，不開新分頁
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-tool]');
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (window.parent !== window) parent.postMessage({ tool: a.dataset.tool }, location.origin);
  else { // 直接開啟子頁時
    try { sessionStorage.setItem('tool', a.dataset.tool); } catch (err) {}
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
