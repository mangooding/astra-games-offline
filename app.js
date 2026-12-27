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
  let selected = categories[0];

  document.querySelector('#total').textContent = games.length;
  const offlineCount = games.filter(game => game.local).length;
  document.querySelector('#offline').textContent = offlineCount;
  document.querySelector('#online').textContent = games.length - offlineCount;

  function creditLink(row, url, label, title) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', title + ' · ' + label);
    row.append(' · ', link);
  }

  function makeCard(game, index) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.cover').prepend(window.createCover(game, index));
    const badge = card.querySelector('.badge');
    card.classList.toggle('local', Boolean(game.local));
    badge.hidden = !game.local && game.category !== '官方托管';
    if (game.local) badge.textContent = localFilter;
    card.querySelector('.icon').textContent = game.icon;
    card.querySelector('.title').textContent = game.title;
    card.querySelector('.description').textContent = game.description;
    card.querySelector('.category').textContent = game.category;

    const play = card.querySelector('.play');
    play.href = game.local || game.url;
    play.textContent = game.local ? '▶ 离线开玩' : '前往原站 ↗';
    play.setAttribute('aria-label', play.textContent + ' ' + game.title + '（新标签页）');
    const credit = card.querySelector('.credit');
    card.querySelector('.host').textContent = game.local ? 'v4.5 无声版' : '需联网';
    if (game.local) creditLink(credit, game.url, '在线原站', game.title);
    if (game.source) creditLink(credit, game.source, game.local ? '开源代码' : '来源帖', game.title);
    return card;
  }

  function normalize(value) {
    return value.normalize('NFKD').replace(/\p{M}/gu, '').replaceAll('歸', '归').toLowerCase().trim();
  }

  const cards = games.map((game, index) => {
    const card = makeCard(game, index);
    const access = game.local ? '离线可玩 本地' : '需联网';
    const text = normalize([game.title, game.category, game.author, game.description, access].join(' '));
    return { card, category: game.category, text, local: Boolean(game.local) };
  });
  cards.sort((a, b) => Number(b.local) - Number(a.local));
  list.append(...cards.map(entry => entry.card));

  function filterGames() {
    const words = normalize(query.value).split(/\s+/);
    let matches = 0;
    for (const {card, category, text, local} of cards) {
      const visible = (selected === '全部' || category === selected || (local && selected === localFilter))
        && words.every(word => text.includes(word));
      card.hidden = !visible;
      if (visible) matches++;
    }
    count.textContent = matches;
    empty.hidden = matches !== 0;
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
  window.addEventListener('pageshow', filterGames);
  filterGames();
})();
