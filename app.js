(() => {
  const games = window.GAMES;
  const localFilter = '离线可玩';
  const categories = ['全部', localFilter, '官方托管', '竞速', '探索/世界', '动作/射击', '模拟/经营', '休闲/解压', '中式美学'];
  const template = document.querySelector('#card');
  const list = document.querySelector('#games');
  const filters = document.querySelector('#filters');
  const query = document.querySelector('#query');
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const favorites = document.querySelector('#favorites');
  const favoriteCount = document.querySelector('#fav-count');
  const bookmarkKey = 'astra-games-offline:favorites:v1';
  const known = new Set(games.map(game => game.url));
  let favoritesOnly = false;
  let bookmarks = readBookmarks();
  let selected = categories[0];

  const offline = location.protocol === 'file:';

  function readBookmarks() {
    try {
      const urls = JSON.parse(localStorage.getItem(bookmarkKey) || '[]');
      if (Array.isArray(urls)) return new Set(urls.filter(url => known.has(url)));
    } catch {
      document.querySelector('#storage-note').hidden = false;
    }
    return new Set();
  }

  function updateBookmarks() {
    favoriteCount.textContent = bookmarks.size;
    for (const {url, favorite} of cards) {
      const marked = bookmarks.has(url);
      favorite.setAttribute('aria-pressed', String(marked));
      favorite.title = marked ? '取消收藏' : '加入收藏';
    }
    filterGames();
  }

  function toggleBookmark(url) {
    if (bookmarks.has(url)) bookmarks.delete(url);
    else bookmarks.add(url);
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify([...bookmarks]));
    } catch {
      document.querySelector('#storage-note').hidden = false;
    }
    updateBookmarks();
  }

  function creditLink(row, url, label, title) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', title + ' · ' + label);
    if (row.childNodes.length) row.append(' · ');
    row.append(link);
    row.hidden = false;
  }

  function makeCard(game, index) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.cover').prepend(window.createCover(game, index));
    const badge = card.querySelector('.badge');
    card.classList.toggle('local', Boolean(game.local));
    badge.hidden = !game.local && game.category !== '官方托管';
    if (game.local) badge.textContent = localFilter;
    card.querySelector('.title').textContent = game.title;
    card.querySelector('.description').textContent = game.description;
    card.querySelector('.category').textContent = game.category;

    const play = card.querySelector('.play');
    play.href = game.local || game.url;
    play.textContent = game.local ? (offline ? '离线开玩' : '立即试玩') : '前往原站';
    play.setAttribute('aria-label', play.textContent + ' ' + game.title + '（新标签页）');
    const credit = card.querySelector('.credit');
    if (game.local) creditLink(credit, game.url, '在线原站', game.title);
    if (game.source) creditLink(credit, game.source, game.local ? '开源代码' : '来源帖', game.title);
    return card;
  }

  function normalize(value) {
    return value.normalize('NFKD').replace(/\p{M}/gu, '').replaceAll('歸', '归').toLowerCase().trim();
  }

  const cards = games.map((game, index) => {
    const card = makeCard(game, index);
    const favorite = card.querySelector('.favorite');
    favorite.setAttribute('aria-label', '收藏 ' + game.title);
    favorite.addEventListener('click', () => {
      toggleBookmark(game.url);
      if (card.hidden) favorites.focus({preventScroll:true});
    });
    const access = game.local ? '离线可玩 本地' : '需联网';
    const text = normalize([game.title, game.category, game.author, game.description, access].join(' '));
    return { card, category: game.category, text, local: Boolean(game.local), url: game.url, favorite };
  });
  cards.sort((a, b) => Number(b.local) - Number(a.local));
  list.append(...cards.map(entry => entry.card));

  function filterGames() {
    const words = normalize(query.value).split(/\s+/);
    let matches = 0;
    for (const {card, category, text, local, url} of cards) {
      const visible = (selected === '全部' || category === selected || (local && selected === localFilter))
        && (!favoritesOnly || bookmarks.has(url))
        && words.every(word => text.includes(word));
      card.hidden = !visible;
      if (visible) matches++;
    }
    count.textContent = matches;
    empty.hidden = matches !== 0;
    if (!matches) {
      const noFavorites = favoritesOnly && bookmarks.size === 0;
      empty.querySelector('p').textContent = noFavorites
        ? '还没有收藏。点击游戏封面上的爱心即可收藏。'
        : favoritesOnly ? '收藏中没有符合当前筛选条件的游戏' : '没有匹配的游戏';
      empty.querySelector('button').textContent = noFavorites ? '浏览全部游戏' : '清除搜索和筛选';
    }
  }

  for (const category of categories) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = category;
    button.setAttribute('aria-pressed', String(category === selected));
    button.setAttribute('aria-controls', 'games');
    button.addEventListener('click', () => {
      selected = category;
      filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      filterGames();
    });
    filters.append(button);
  }

  query.addEventListener('input', filterGames);
  favorites.addEventListener('click', () => {
    favoritesOnly = !favoritesOnly;
    favorites.setAttribute('aria-pressed', String(favoritesOnly));
    filterGames();
  });
  window.addEventListener('storage', event => {
    if (event.key !== bookmarkKey && event.key !== null) return;
    bookmarks = readBookmarks();
    updateBookmarks();
  });
  document.querySelector('#reset').addEventListener('click', () => {
    query.value = '';
    favoritesOnly = false;
    favorites.setAttribute('aria-pressed', 'false');
    filters.firstElementChild.click();
    query.focus();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && document.querySelector('#storage-note').hidden) bookmarks = readBookmarks();
    updateBookmarks();
  });
  updateBookmarks();
})();
