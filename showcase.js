(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const gallery = $('#gallery');
  const guide = $('#guide');
  const photos = all('.scenes img');
  const large = $('#large-image');
  const query = $('#query');
  let current = 0;

  if (location.protocol === 'file:') {
    all('.zip').forEach(link => { link.hidden = true; });
    $('.browse').hidden = false;
    $('.try').classList.replace('secondary', 'primary');
    $('.try span').textContent = '离线玩 Mossmere';
  }

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    photos.forEach((img, i) => { img.hidden = i !== current; });
    all('.caption').forEach(label => { label.textContent = 'Mossmere · ' + photo.dataset.label; });
    large.src = photo.src;
    large.alt = photo.alt;
  }

  all('.previous').forEach(button => button.onclick = () => showPhoto(current - 1));
  all('.following').forEach(button => button.onclick = () => showPhoto(current + 1));
  $('#expand').onclick = () => {
    showPhoto(current);
    gallery.showModal();
  };
  $('#guide-open').onclick = () => guide.showModal();
  for (const dialog of [gallery, guide]) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const {left, right, top, bottom} = dialog.getBoundingClientRect();
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (gallery.open || e.target.closest('.gallery-tools')) {
      if (e.key === 'ArrowLeft') showPhoto(current - 1);
      if (e.key === 'ArrowRight') showPhoto(current + 1);
    }
    if (e.key === '/' && !guide.open && !gallery.open && e.target !== query) {
      e.preventDefault();
      $('#library').scrollIntoView();
      query.focus({preventScroll:true});
    }
  });
})();
