(() => {
  const $ = selector => document.querySelector(selector);
  const info = $('#save-info');
  if (location.protocol === 'file:') {
    info.textContent = '本地版本 · 目录与 Mossmere 均可断网使用';
    return;
  }
  if (!window.isSecureContext || !('serviceWorker' in navigator) || !('caches' in window)) return;

  const service = navigator.serviceWorker;
  const shortcut = $('#quick-save');
  const guide = $('#guide');
  const panel = $('#browser-pack');
  const save = $('#save-pack');
  const remove = $('#remove-pack');
  const confirm = $('#remove-check');
  const root = new URL('./', location.href);
  const script = new URL('sw.js', root);
  let saved = false;
  let busy = false;
  let available = false;

  function draw(message = '') {
    shortcut.hidden = panel.hidden = !available;
    shortcut.querySelector('span').textContent = saved ? '已保存 · 管理' : '保存到浏览器';
    shortcut.disabled = save.disabled = remove.disabled = busy;
    save.textContent = saved ? '更新离线包' : '保存到浏览器';
    remove.hidden = !saved;
    info.textContent = message || (saved ? '断网后可用此网址打开' : '约 35 MB · 断网可用');
    $('#pack-status').textContent = message || (saved
      ? '已保存目录和 Mossmere。断网后用此浏览器打开同一网址即可。清除网站数据可能会移除离线包。'
      : '约 35 MB，包含目录和 Mossmere。保存后可在此浏览器断网重开本页。如需长期保留，可下载 ZIP。');
  }

  async function getWorker(install) {
    let registration = await service.getRegistration(root.href);
    if (registration?.scope !== root.href) registration = undefined;
    if (!registration && !install) return null;
    if (!registration) {
      registration = await service.register(script.href, {scope: root.href});
    }
    const worker = registration.active || registration.waiting || registration.installing;
    if (!worker || worker.scriptURL !== script.href) throw new Error('Worker unavailable');
    if (worker.state !== 'activated') {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Activation timed out')), 30000);
        worker.addEventListener('statechange', () => {
          if (!['activated', 'redundant'].includes(worker.state)) return;
          clearTimeout(timer);
          if (worker.state === 'activated') resolve();
          else reject(new Error('Worker replaced'));
        });
      });
    }
    return worker;
  }

  function request(worker, action) {
    const {port1, port2} = new MessageChannel();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        port1.close();
        reject(new Error('Timed out'));
      }, action === 'status' ? 12000 : 240000);
      port1.onmessage = e => {
        clearTimeout(timer);
        port1.close();
        resolve(e.data);
      };
      worker.postMessage({action}, [port2]);
    });
  }

  async function run(action) {
    if (busy) return;
    busy = true;
    confirm.hidden = true;
    $('.pack-buttons').hidden = false;
    let message = '';
    if (action !== 'status') {
      draw(action === 'save' ? '正在保存，请保持页面打开…' : '正在移除…');
    }
    try {
      const worker = await getWorker(action === 'save');
      const result = worker ? await request(worker, action) : {saved:false};
      saved = result.saved;
      available = true;
      if (result.error) throw new Error(result.error);
      if (action === 'remove') message = '已移除浏览器副本，收藏和存档已保留。';
      if (action === 'save') message = '保存成功，可断网重开此网址。';
    } catch (error) {
      if (action === 'status' && !available) return;
      if (action === 'save') {
        message = saved ? '更新失败，保留原离线包。' : '保存失败，请检查网络和可用空间，或下载 ZIP。';
      } else {
        message = '未能确认离线包状态，请刷新页面重试。';
      }
    } finally {
      busy = false;
      draw(message);
    }
  }

  shortcut.onclick = () => saved ? guide.showModal() : run('save');
  save.onclick = () => run('save');
  function toggleConfirmation(open) {
    confirm.hidden = !open;
    $('.pack-buttons').hidden = open;
    if (open) $('#cancel-remove').focus();
    else if (guide.open) remove.focus();
  }
  remove.onclick = () => toggleConfirmation(true);
  $('#cancel-remove').onclick = () => toggleConfirmation(false);
  $('#confirm-remove').onclick = () => run('remove');
  guide.addEventListener('close', () => toggleConfirmation(false));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !guide.open) run('status');
  });
  run('status');
})();
