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
