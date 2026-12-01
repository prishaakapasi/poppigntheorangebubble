/* Clubs: a directory (clubs.html), the eating clubs on the Street
   (clubs.html?view=street), or one club, one card at a time (clubs.html?club=<id>).
   Club pages also pull in approved "Add what you know" submissions. */
(function () {
  var P = window.Pop, D = window.POP_DATA, CLUBS = D.clubs, app = document.getElementById('app');
  var esc = P.escapeHtml, icon = P.icon;
  var params = new URLSearchParams(location.search);
  var id = params.get('club'), view = params.get('view');
  var EATING = {};
  D.eatingClubs.forEach(function (e) { EATING[e.id] = e; });

var directoryODUS = {};

function directoryNameKey(value) {
  var ignored = {
    princeton: true,
    university: true,
    the: true,
    of: true,
    at: true
  };

  return (String(value || '').toLowerCase()
    .match(/[a-z0-9]+/g) || [])
    .filter(function (word) {
      return !ignored[word];
    })
    .sort()
    .join(' ');
}

function directoryBadge(name) {
  var official = directoryODUS[directoryNameKey(name)];

  if (!official || typeof official.selective !== 'boolean') {
    return '';
  }

  var status = official.selective ? 'Selective' : 'Open';

  var colors = official.selective
    ? 'background:#fff0dc;color:#a64b00;'
    : 'background:#e5f5e9;color:#216e39;';

  return '<span style="display:inline-block;' +
    'padding:3px 9px;' +
    'border-radius:20px;' +
    'font-size:11px;' +
    'font-weight:600;' +
    'margin-left:8px;' +
    colors + '">' + status + '</span>';
}
function row(href, iconName, name, blurb, muted) {
  return '<a class="dir-row' + (muted ? ' muted' : '') + '" href="' + href + '">' +
    '<span class="dir-icon">' + icon(iconName) + '</span>' +
    '<span class="dir-text">' +
      '<span class="dir-name">' +
        esc(name) + directoryBadge(name) +
      '</span>' +
      '<span class="dir-blurb">' + esc(blurb) + '</span>' +
    '</span>' +
    icon('arrow') + '</a>';
}

  function head(eyebrow, title, lead) {
    return '<div class="club-head"><p class="eyebrow">' + esc(eyebrow) + '</p><h1>' + esc(title) + '</h1>' +
      '<p class="vibe">' + esc(lead) + '</p></div>';
  }

  // ---- Street list ----
  if (view === 'street') {
    document.title = 'Explore the Street · pop';
    app.innerHTML = head('Explore the Street', 'Eating clubs', 'Every club on Prospect Ave. Tap one to see what students say, or add what you know.') +
      '<div class="dir-list">' + D.eatingClubs.map(function (e) {
        return CLUBS[e.id]
          ? row('clubs.html?club=' + e.id, 'pin', e.name, CLUBS[e.id].category)
          : row('clubs.html?club=' + e.id, 'pin', e.name, 'Student info coming in · add what you know', true);
      }).join('') + '</div>';
    return;
  }

  // ---- Directory ----
  var C = CLUBS[id];
  if (!C && EATING[id]) {
    // Eating club with no hand-written page yet: built from submissions.
    C = { category: 'Eating club', name: EATING[id].name, vibe: 'What students say about ' + EATING[id].name + ', added through “Add what you know.”', facts: [], cards: [], generated: true };
  }
  var ORGS = window.POP_ORGS || [], PAGES = window.POP_ORG_PAGES || {};
  function orgId(name) { return PAGES[name] || P.slug(name); }
  function hasInfo(name) { return !!(PAGES[name] || CLUBS[P.slug(name)]); }
  if (!C && id) {
    var hit = ORGS.filter(function (o) { return P.slug(o[0]) === id; })[0];
    if (hit) C = { category: 'Student organization', name: hit[0], vibe: 'What students say about ' + hit[0] + ', added through “Add what you know.”', facts: [], cards: [], generated: true };
  }
  if (!C) {
    document.title = 'Clubs · pop';
    var CATS = window.POP_ORG_CATS || {};
    var catOrder = ['arts', 'culture', 'business', 'tech', 'science', 'politics', 'media', 'hobbies', 'sports', 'other'].filter(function (k) { return CATS[k]; });
    // "Start here": six pages with student info, mixed across categories and reshuffled on each visit.
    var eatingIds = {};
    D.eatingClubs.forEach(function (e) { eatingIds[e.id] = true; });
    var infoPages = Object.keys(CLUBS).filter(function (k) { return k !== 'consulting' && !eatingIds[k]; });
    var infoCount = ORGS.filter(function (o) { return hasInfo(o[0]); }).length;
    function pickFeatured() {
      var byKind = {}, order = [];
      infoPages.slice().sort(function () { return Math.random() - 0.5; }).forEach(function (k) {
        var kind = CLUBS[k].category.split(' · ')[0];
        if (!byKind[kind]) { byKind[kind] = []; order.push(kind); }
        byKind[kind].push(k);
      });
      var out = [];
      while (out.length < 6 && order.some(function (kind) { return byKind[kind].length; })) {
        order.forEach(function (kind) { if (out.length < 6 && byKind[kind].length) out.push(byKind[kind].shift()); });
      }
      return out.map(function (k) { return row('clubs.html?club=' + k, 'users', CLUBS[k].name, CLUBS[k].category); }).join('');
    }
    var featured = pickFeatured();
    app.innerHTML = head('Clubs', 'Find your people', 'Search for a group, or pick a category to browse.') +
      '<div class="finder">' +
        '<div class="field"><label class="sr-only" for="find">Search ' + ORGS.length + ' student groups</label>' +
        '<div class="search-box">' + icon('search') + '<input id="find" type="text" autocomplete="off" placeholder="Search ' + ORGS.length + ' student groups"></div></div>' +
        '<div class="chips" role="group" aria-label="Filter by category" id="filters">' +
          '<button class="chip" type="button" data-cat="info" aria-pressed="false">' + icon('sparkle') + 'Has student info</button>' + catOrder.map(function (k) {
          return '<button class="chip" type="button" data-cat="' + k + '" aria-pressed="false">' + esc(CATS[k]) + '</button>';
        }).join('') + '</div>' +
      '</div>' +
      '<div id="results" class="dir-results"></div>';
    var results = document.getElementById('results');
    var startCat = params.get('cat') || '';
    var view = { q: (params.get('q') || '').slice(0, 80), cat: startCat === 'info' || CATS[startCat] ? startCat : '', limit: 10 };
    document.getElementById('find').value = view.q;
    function show() {
      var q = view.q.trim().toLowerCase();
      if (q.length < 2 && !view.cat) {
        results.innerHTML = '<section class="dir-section"><h2 class="dir-title">Start here: a few groups students have written about</h2><div class="dir-list">' + featured + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:16px;align-items:center">' +
          '<button class="btn pill outline" type="button" id="all-info">' + icon('sparkle') + 'See all ' + infoCount + ' with student info</button>' +
          '<a class="ask-link" href="clubs.html?view=street" style="display:inline-flex;align-items:center;gap:8px">' + icon('pin') + 'Eating clubs on the Street</a>' +
          '<a class="ask-link" href="quiz.html" style="display:inline-flex;align-items:center;gap:8px">' + icon('compass') + 'Not sure? Take the club quiz</a></div></section>';
        return;
      }
      var m = ORGS.filter(function (o) {
        return (!view.cat || (view.cat === 'info' ? hasInfo(o[0]) : o[2] === view.cat)) && (q.length < 2 || o[0].toLowerCase().indexOf(q) >= 0);
      });
      m = m.filter(function (o) { return hasInfo(o[0]); }).concat(m.filter(function (o) { return !hasInfo(o[0]); }));
      var where = !view.cat ? '' : view.cat === 'info' ? ' with student info' : ' in ' + esc(CATS[view.cat]);
      if (!m.length) {
        results.innerHTML = '<p class="card-text" role="status">No group matches' + (q.length >= 2 ? ' “' + esc(view.q.trim()) + '”' : '') + where + '. Try a different word or category.</p>';
        return;
      }
      var shown = m.slice(0, view.limit);
      results.innerHTML = '<section class="dir-section"><p class="az-note" role="status">' + m.length + (m.length === 1 ? ' group' : ' groups') + where + '</p>' +
        '<div class="dir-list">' + shown.map(function (o) {
          return row('clubs.html?club=' + orgId(o[0]), 'users', o[0], hasInfo(o[0]) ? 'Has student info' : CATS[o[2]] || 'Student organization');
        }).join('') + '</div>' +
        (m.length > shown.length ? '<button class="btn pill outline" type="button" id="more" style="align-self:flex-start;margin-top:16px">Show ' + Math.min(10, m.length - shown.length) + ' more</button>' : '') +
        '</section>';
    }
    document.getElementById('find').addEventListener('input', function (ev) { view.q = ev.target.value; view.limit = 10; show(); });
    var filters = document.getElementById('filters');
    function setCat(k) {
      view.cat = k; view.limit = 10;
      filters.querySelectorAll('[data-cat]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-cat') === view.cat)); });
      show();
    }
    filters.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-cat]'); if (!b) return;
      var k = b.getAttribute('data-cat');
      setCat(view.cat === k ? '' : k);
    });
    results.addEventListener('click', function (ev) {
      if (ev.target.closest('#more')) { view.limit += 10; show(); }
      if (ev.target.closest('#all-info')) { setCat('info'); window.scrollTo(0, 0); }
    });
    setCat(view.cat);

   fetch('js/odus-clubs.json')
     .then(function (r) {
       if (!r.ok) throw new Error('ODUS data unavailable');
       return r.json();
     })
     .then(function (rows) {
       rows.forEach(function (item) {
         directoryODUS[directoryNameKey(item.name)] = item;
       });
   
       featured = pickFeatured();
       show();
     })
     .catch(function (error) {
       console.error('Directory ODUS error:', error);
     });
   
   return;
  }

  // ---- One club ----
  document.title = C.name + ' · pop';
  var isEating = !!EATING[id];
  var cards = C.cards.slice();
  var facts = C.facts.slice();
  if (C.updated) facts.push(['refresh', 'Updated ' + C.updated]);
  var back = isEating ? ['clubs.html?view=street', 'All eating clubs'] : ['clubs.html', 'All clubs'];
  var addHref = 'add.html?type=' + (isEating ? 'eating' : 'club') + '&target=' + encodeURIComponent(id);

  // Links out to the group's own website (js/data.js: sites). Groups we have no
  // verified link for get a web search instead.
  function ext(href, label, ic) {
    return '<a class="ask-link" href="' + esc(href) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px">' + icon(ic || 'external') + esc(label) + '</a>';
  }
  function siteLinks() {
    var list = (D.sites || {})[id];
    if (list && list.length) {
      return list.map(function (s) { return ext(s[1], s[0]); }).join('');
    }
    if (C.cards.some(function (k) { return k.title && (D.cardSites || {})[k.title]; })) return '';
    return ext('https://www.google.com/search?q=' + encodeURIComponent('Princeton ' + C.name), 'Search the web for this group', 'search');
  }

  app.innerHTML =
    '<a class="back-link" href="' + back[0] + '">' + icon('left') + back[1] + '</a>' +
    '<div class="club-head">' +
      '<p class="eyebrow">' + esc(C.category) + '</p>' +
      '<h1>' + esc(C.name) + '</h1>' +
      '<p class="vibe">' + esc(C.vibe) + '</p>' +
      '<p class="facts" id="facts" style="display:flex;flex-wrap:wrap;gap:8px 20px"></p>' +
    '</div>' +
    '<section id="official-section" aria-label="Official ODUS information" hidden></section>' +
    '<section aria-label="Student information" id="cards-section"></section>' +
    '<div style="display:flex;flex-wrap:wrap;gap:12px 28px">' +
      siteLinks() +
      '<a class="ask-link" href="' + addHref + '" style="display:inline-flex;align-items:center;gap:8px">' + icon('plus') + 'Know this ' + (isEating ? 'club' : 'group') + '? Add what you know</a>' +
    '</div>';

  var factsEl = document.getElementById('facts');
  var section = document.getElementById('cards-section');
  var i = 0;

  function renderFacts() {
    factsEl.innerHTML = facts.map(function (f) {
      return '<span style="display:inline-flex;align-items:center;gap:6px">' + icon(f[0]) + esc(f[1]) + '</span>';
    }).join('');
  }

  function kindTag(kind) {
    if (kind === 'fact') return '<span class="kind fact">Fact</span>';
    if (kind === 'take') return '<span class="kind take">Student take</span>';
    return '';
  }

  function buildSection() {
    if (!cards.length) {
      section.innerHTML = '<div class="card empty-card"><div class="card-inner">' +
        '<p class="eyebrow" style="display:flex;align-items:center;gap:8px">' + icon('sparkle') + 'Nothing here yet</p>' +
        '<p class="statement">No one has added info about ' + esc(C.name) + ' yet.</p>' +
        '<p class="card-text">Be the first. It takes about two minutes, and everything is reviewed before it goes up.</p>' +
        '<a class="btn pill" href="' + addHref + '" style="align-self:flex-start">' + icon('plus') + 'Add what you know</a></div></div>';
      return;
    }
    section.innerHTML =
      '<div class="card" id="card" aria-live="polite"></div>' +
      '<div class="card-nav">' +
        '<div class="dots" aria-hidden="true">' + cards.map(function () { return '<span></span>'; }).join('') + '</div>' +
        '<button class="round-btn" id="prev" type="button" aria-label="Previous">' + icon('left') + '</button>' +
        '<button class="btn pill" id="next" type="button"></button>' +
      '</div>';
    document.getElementById('next').addEventListener('click', function () { i = (i + 1) % cards.length; render(); });
    document.getElementById('prev').addEventListener('click', function () { i = Math.max(0, i - 1); render(); });
    render();
  }

  function render() {
    var c = cards[i];
    var card = document.getElementById('card');
    var label = '<p class="eyebrow" style="display:flex;align-items:center;gap:8px">' + icon(c.icon || 'sparkle') + esc(c.label) + kindTag(c.kind) + '</p>';
    card.innerHTML = c.quote
      ? '<figure class="card-inner slide">' + label + '<blockquote>' + esc(c.quote) + '</blockquote><figcaption>' + esc(c.by) + '</figcaption></figure>'
      : c.title
        ? '<div class="card-inner slide">' + label + '<h2 class="statement" style="font-weight:400">' + esc(c.title) + '</h2><p class="card-text">' + esc(c.text) + '</p>' +
          ((D.cardSites || {})[c.title] ? '<a class="card-site" href="' + esc(D.cardSites[c.title][1]) + '" target="_blank" rel="noopener">' + icon('external') + esc(D.cardSites[c.title][0]) + '</a>' : '') + '</div>'
        : '<div class="card-inner slide">' + label + '<p class="statement' + (c.long ? ' long' : '') + '">' + esc(c.text) + '</p>' + (c.by ? '<p class="card-by">' + esc(c.by) + '</p>' : '') + '</div>';
    section.querySelectorAll('.dots span').forEach(function (d, k) { d.className = k === i ? 'on' : ''; });
    document.getElementById('prev').hidden = i === 0;
    var last = i === cards.length - 1;
    document.getElementById('next').innerHTML = last
      ? icon('refresh') + 'Start over'
      : esc(cards[i + 1].title || cards[i + 1].label) + icon('arrow');
  }

  renderFacts();
  buildSection();

  // Pull in the official ODUS description and selectivity from js/odus-clubs.json.
  // The name matcher ignores generic words and word order (e.g. "ACM Group, Princeton"
  // still matches "Princeton ACM Group"). If no safe match exists, this section stays hidden.
  function officialNameKey(value) {
    var ignored = { princeton: true, university: true, the: true, of: true, at: true };
    return (String(value || '').toLowerCase().match(/[a-z0-9]+/g) || [])
      .filter(function (word) { return !ignored[word]; })
      .sort()
      .join(' ');
  }

  fetch('js/odus-clubs.json')
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var wanted = officialNameKey(C.name);
      if (!wanted || !Array.isArray(rows)) return;
      var official = rows.filter(function (item) {
        return officialNameKey(item.name) === wanted;
      })[0];
      if (!official) return;

      var status = official.selective ? 'Selective' : 'Open';

      var statusBadge = document.createElement('span');
      statusBadge.textContent = status;
      statusBadge.style.cssText =
        'display:inline-block;' +
        'padding:6px 14px;' +
        'border-radius:20px;' +
        'font-size:14px;' +
        'font-weight:600;' +
        'margin:8px 0 16px;' +
        (official.selective
          ? 'background:#fff0dc;color:#a64b00;'
          : 'background:#e5f5e9;color:#216e39;');

document.querySelector('.club-head h1')
  .insertAdjacentElement('afterend', statusBadge);
      var description = String(official.description || '')
        .replace(/_x000D_/g, '\n')
        .trim();
      if (!status && !description) return;

      var officialSection = document.getElementById('official-section');
      officialSection.innerHTML =
        '<div class="card"><div class="card-inner">' +
          '<p class="eyebrow">Official ODUS information</p>' +
          
          (description
            ? '<h2 class="statement" style="font-weight:400">Official description</h2>' +
              '<p class="card-text">' + esc(description).replace(/\r?\n/g, '<br>') + '</p>'
            : '') +
        '</div></div>';
      officialSection.hidden = false;
    })
    .catch(function (error) {
      console.error('ODUS loading error:', error);
   });

  // Pull in approved student submissions for this club.
  var CONNECTION = { member: 'member', former: 'former member', applied: 'went through bicker/apps', friends: 'friends with members', outside: 'non-member', took: 'took the class', taking: 'taking the class' };
  fetch(D.apiBase + '/api/approved?target=' + encodeURIComponent(id))
    .then(function (r) { return r.ok ? r.json() : { items: [] }; })
    .then(function (data) {
      var extra = [];
      (data.items || []).slice(0, 8).forEach(function (s) {
        var who = 'From a student' + (s.classYear ? ' · Class of ’' + String(s.classYear).slice(-2) : '') + (CONNECTION[s.connection] ? ' · ' + CONNECTION[s.connection] : '');
        (s.answers || []).forEach(function (a) {
          if (!a.a || a.a.length < 3) return;
          extra.push({ icon: a.kind === 'fact' ? 'key' : 'quote', kind: a.kind, label: (s.targetName && s.targetName !== C.name ? s.targetName + ' · ' : '') + (a.label || 'From a student'), text: a.a, by: who, long: a.a.length > 140 });
        });
      });
      if (!extra.length) return;
      if (!C.updated && data.items[0] && data.items[0].reviewedAt) {
        facts.push(['refresh', 'Updated ' + new Date(data.items[0].reviewedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })]);
        renderFacts();
      }
      cards = cards.concat(extra.slice(0, 12));
      i = Math.min(i, cards.length - 1);
      buildSection();
    })
    .catch(function () { /* offline or no backend: the hand-written cards still show */ });
})();
