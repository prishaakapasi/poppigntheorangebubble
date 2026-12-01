
/* POP — Student organizations and eating clubs.
   Official information and student perspectives.
*/

(function () {

  var P = window.Pop;
  var D = window.POP_DATA;
  var CLUBS = D.clubs;
  var app = document.getElementById('app');

  var esc = P.escapeHtml;
  var icon = P.icon;

  var params = new URLSearchParams(location.search);
  var id = params.get('club');
  var view = params.get('view');

  // =========================================
  // EATING CLUB DATA
  // =========================================

  var EATING = {};

  D.eatingClubs.forEach(function (e) {
    EATING[e.id] = e;
  });

  var officialEating = window.POP_EATING_OFFICIAL || [];

  function key(v) {
    return String(v || '')
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]/g, '');
  }

  function eatingInfo(e) {

    return officialEating.find(function (c) {

      return [c.name]
        .concat(c.aliases || [])
        .some(function (n) {

          return key(n) === key(e.name) ||
            key(n) === key(e.id);

        });

    });
  }

  // =========================================
  // SHARED DISPLAY FUNCTIONS
  // =========================================

  function badge(status, selective) {

    var colors = selective
      ? 'background:#fff0dc;color:#a64b00;'
      : 'background:#e5f5e9;color:#216e39;';

    return '<span style="display:inline-block;' +
      'padding:4px 10px;' +
      'border-radius:20px;' +
      'font-size:12px;' +
      'font-weight:600;' +
      'margin-left:8px;' +
      colors +
      '">' +

      esc(status) +

      '</span>';
  }

  function row(href, iconName, name, blurb, muted, tag) {

    return '<a class="dir-row' +
      (muted ? ' muted' : '') +
      '" href="' + href + '">' +

      '<span class="dir-icon">' +
        icon(iconName) +
      '</span>' +

      '<span class="dir-text">' +

        '<span class="dir-name">' +
          esc(name) +
          (tag || '') +
        '</span>' +

        '<span class="dir-blurb">' +
          esc(blurb) +
        '</span>' +

      '</span>' +

      icon('arrow') +

      '</a>';
  }

  function head(eyebrow, title, lead) {

    return '<div class="club-head">' +

      '<p class="eyebrow">' +
        esc(eyebrow) +
      '</p>' +

      '<h1>' +
        esc(title) +
      '</h1>' +

      '<p class="vibe">' +
        esc(lead) +
      '</p>' +

      '</div>';
  }

  // =========================================
  // EATING CLUB DIRECTORY
  // =========================================

  // Eating clubs do not depend on ODUS data.

  if (view === 'street') {

    document.title = 'Explore the Street · pop';

    app.innerHTML = head(
      'Explore the Street',
      'Eating clubs',
      'Explore Princeton’s eating clubs, membership processes, dining options and student perspectives.'
    ) +

    '<div class="dir-list">' +

      D.eatingClubs.map(function (e) {

        var o = eatingInfo(e);

        var blurb = o
          ? [
              o.selective
                ? 'Selective membership'
                : 'Open membership',
              o.address
            ].filter(Boolean).join(' · ')
          : 'Eating club';

        return row(

          'clubs.html?club=' +
            encodeURIComponent(e.id),

          'pin',

          o ? o.name : e.name,

          blurb,

          false,

          o ? badge(o.membership, o.selective) : ''

        );

      }).join('') +

    '</div>';

    return;
  }

  // =========================================
  // LOAD OFFICIAL ODUS DIRECTORY
  // =========================================

  var ready = EATING[id]

    ? Promise.resolve([])

    : (
        window.POP_ODUS_READY ||

        fetch('js/odus-clubs.json')
          .then(function (r) {

            if (!r.ok) {
              throw new Error('ODUS unavailable');
            }

            return r.json();

          })
      );

  ready.then(function (rows) {

    var ORGS = (
      Array.isArray(rows)
        ? rows
        : window.POP_ODUS || []
    ).slice().sort(function (a, b) {

      return a.name.localeCompare(b.name);

    });

    var official = ORGS.find(function (o) {

      return P.slug(o.name) === id;

    });

    var e = EATING[id]
      ? eatingInfo(EATING[id])
      : null;

    var C = null;

    // Preserve existing student contributions.

    if (EATING[id] || official) {

      C = Object.assign(

        {
          facts: [],
          cards: []
        },

        CLUBS[id] || {},

        {
          name: EATING[id]
            ? (e ? e.name : EATING[id].name)
            : official.name,

          category: EATING[id]
            ? 'Eating club'
            : 'Student organization',

          vibe: ''
        }

      );
    }

    function hasInfo(name) {

      var p = CLUBS[P.slug(name)];

      return !!(
        p &&
        p.cards &&
        p.cards.length
      );
    }

    // =========================================
    // STUDENT ORGANIZATION DIRECTORY
    // =========================================

   
  if (!C) {

    document.title = 'Clubs · pop';

    var CATS = window.POP_ORG_CATS || {};

    var catOrder = [
      'arts',
      'culture',
      'business',
      'tech',
      'science',
      'health',
      'service',
      'politics',
      'media',
      'sports',
      'academic',
      'hobbies',
      'faith',
      'community'
    ];

    var initialCat = params.get('cat') || '';

    var directoryView = {

      q: (params.get('q') || '').slice(0, 200),

      category: CATS[initialCat]
        ? initialCat
        : '',

      membership:
        initialCat === 'open' ||
        initialCat === 'selective'
          ? initialCat
          : '',

      info: initialCat === 'info',

      limit: 15

    };

    function filterButton(attribute, value, label) {

      return '<button class="chip" type="button" ' +

        attribute + '="' + esc(value) + '" ' +

        'aria-pressed="false">' +

        esc(label) +

        '</button>';

    }

    app.innerHTML =

      head(
        'Clubs',
        'Find your people',
        'Explore Princeton’s student organizations by your interests, membership preferences or student perspectives.'
      ) +

      '<div class="finder">' +

        '<div class="field">' +

          '<label class="sr-only" for="find">' +

            'Search student organizations' +

          '</label>' +

          '<div class="search-box">' +

            icon('search') +

            '<input id="find" type="text" ' +

              'autocomplete="off" ' +

              'placeholder="Search ' +

              ORGS.length +

              ' student organizations">' +

          '</div>' +

        '</div>' +

        '<div id="filters" style="display:flex;flex-direction:column;gap:18px">' +

          // Activity categories

          '<div>' +

            '<p class="eyebrow" style="margin-bottom:10px">' +

              'Explore by interest' +

            '</p>' +

            '<div class="chips" role="group" aria-label="Activity categories">' +

              filterButton(
                'data-category',
                '',
                'All interests'
              ) +

              catOrder.map(function (k) {

                return filterButton(
                  'data-category',
                  k,
                  CATS[k]
                );

              }).join('') +

            '</div>' +

          '</div>' +

          // Membership filters

          '<div>' +

            '<p class="eyebrow" style="margin-bottom:10px">' +

              'Membership' +

            '</p>' +

            '<div class="chips" role="group" aria-label="Membership type">' +

              filterButton(
                'data-membership',
                '',
                'All'
              ) +

              filterButton(
                'data-membership',
                'open',
                'Open'
              ) +

              filterButton(
                'data-membership',
                'selective',
                'Selective'
              ) +

            '</div>' +

          '</div>' +

          // Student information filter

          '<div>' +

            '<p class="eyebrow" style="margin-bottom:10px">' +

              'Student perspectives' +

            '</p>' +

            '<div class="chips">' +

              '<button class="chip" type="button" ' +

                'data-info aria-pressed="false">' +

                icon('sparkle') +

                'Has student info' +

              '</button>' +

            '</div>' +

          '</div>' +

          '<button class="link-btn" type="button" ' +

            'data-clear style="align-self:flex-start;padding-left:0">' +

            icon('refresh') +

            ' Clear filters' +

          '</button>' +

        '</div>' +

      '</div>' +

      '<div id="results" class="dir-results"></div>';

    var results = document.getElementById('results');

    var filters = document.getElementById('filters');

    var search = document.getElementById('find');

    search.value = directoryView.q;

    function updateButtons() {

      filters.querySelectorAll('[data-category]')

        .forEach(function (button) {

          button.setAttribute(

            'aria-pressed',

            String(
              button.getAttribute('data-category') ===
              directoryView.category
            )

          );

        });

      filters.querySelectorAll('[data-membership]')

        .forEach(function (button) {

          button.setAttribute(

            'aria-pressed',

            String(
              button.getAttribute('data-membership') ===
              directoryView.membership
            )

          );

        });

      filters.querySelector('[data-info]')

        .setAttribute(
          'aria-pressed',
          String(directoryView.info)
        );

    }

    function show() {

      var q = directoryView.q
        .trim()
        .toLowerCase();

      var matches = ORGS.filter(function (o) {

        var categories = Array.isArray(o.categories) ? o.categories : [];

        // Search names, categories and official descriptions.

        var searchable = [

          o.name,

          o.description || '',

          categories.join(' ')

        ].join(' ').toLowerCase();

        var matchesSearch =

          !q || searchable.indexOf(q) >= 0;

        // Match activity category.

        var matchesCategory =

          !directoryView.category ||

          categories.indexOf(
            CATS[directoryView.category]
          ) >= 0;

        // Match membership independently.

        var matchesMembership = true;

        if (directoryView.membership === 'open') {

          matchesMembership = o.selective === false;

        }

        if (directoryView.membership === 'selective') {

          matchesMembership = o.selective === true;

        }

        // Match student information independently.

        var matchesInfo =

          !directoryView.info ||

          hasInfo(o.name);

        return (

          matchesSearch &&

          matchesCategory &&

          matchesMembership &&

          matchesInfo

        );

      });

      // Alphabetical results.

      matches.sort(function (a, b) {

        return a.name.localeCompare(b.name);

      });

      updateButtons();

      if (!matches.length) {

        results.innerHTML =

          '<div class="card empty-card">' +

            '<div class="card-inner">' +

              '<p class="eyebrow">No matching organizations</p>' +

              '<p class="statement">' +

                'Try exploring another combination.' +

              '</p>' +

              '<p class="card-text">' +

                'Change your search or remove one of the filters to see more organizations.' +

              '</p>' +

              '<button class="btn pill outline" type="button" data-reset>' +

                'Clear filters' +

              '</button>' +

            '</div>' +

          '</div>';

        return;

      }

      var shown = matches.slice(
        0,
        directoryView.limit
      );

      results.innerHTML =

        '<section class="dir-section">' +

          '<p class="az-note" role="status">' +

            'Showing ' +

            shown.length +

            ' of ' +

            matches.length +

            (
              matches.length === 1
                ? ' organization'
                : ' organizations'
            ) +

          '</p>' +

          '<div class="dir-list">' +

            shown.map(function (o) {

              var categoryText =

                (Array.isArray(o.categories) ? o.categories : []).join(' · ');

              if (!categoryText) {

                categoryText = 'Student organization';

              }

              if (hasInfo(o.name)) {

                categoryText += ' · Has student info';

              }

              var membershipBadge =

                typeof o.selective === 'boolean'

                  ? badge(

                      o.selective
                        ? 'Selective'
                        : 'Open',

                      o.selective

                    )

                  : '';

              return row(

                'clubs.html?club=' +

                  encodeURIComponent(P.slug(o.name)),

                'users',

                o.name,

                categoryText,

                false,

                membershipBadge

              );

            }).join('') +

          '</div>' +

          (
            matches.length > shown.length

              ? '<button class="btn pill outline" ' +

                  'type="button" id="more" ' +

                  'style="align-self:flex-start;margin-top:16px">' +

                  'Show ' +

                  Math.min(
                    15,
                    matches.length - shown.length
                  ) +

                  ' more' +

                '</button>'

              : ''
          ) +

        '</section>';

    }

    function resetFilters() {

      directoryView.q = '';

      directoryView.category = '';

      directoryView.membership = '';

      directoryView.info = false;

      directoryView.limit = 15;

      search.value = '';

      show();

    }

    search.addEventListener('input', function (ev) {

      directoryView.q = ev.target.value;

      directoryView.limit = 15;

      show();

    });

    filters.addEventListener('click', function (ev) {

      var categoryButton =

        ev.target.closest('[data-category]');

      if (categoryButton) {

        directoryView.category =

          categoryButton.getAttribute('data-category');

        directoryView.limit = 15;

        show();

        return;

      }

      var membershipButton =

        ev.target.closest('[data-membership]');

      if (membershipButton) {

        directoryView.membership =

          membershipButton.getAttribute(
            'data-membership'
          );

        directoryView.limit = 15;

        show();

        return;

      }

      if (ev.target.closest('[data-info]')) {

        directoryView.info = !directoryView.info;

        directoryView.limit = 15;

        show();

        return;

      }

      if (ev.target.closest('[data-clear]')) {

        resetFilters();

      }

    });

    results.addEventListener('click', function (ev) {

      if (ev.target.closest('#more')) {

        directoryView.limit += 15;

        show();

        return;

      }

      if (ev.target.closest('[data-reset]')) {

        resetFilters();

      }

    });

    show();

    return;

  }

    // =========================================
    // INDIVIDUAL CLUB PAGE
    // =========================================

    document.title = C.name + ' · pop';

    var isEating = !!EATING[id];

    var cards = C.cards.slice();

    // Official information is displayed separately.
    // Existing student cards remain intact.

    var facts = [];

    if (C.updated) {

      facts.push([
        'refresh',
        'Updated ' + C.updated
      ]);

    }

    var back = isEating

      ? [
          'clubs.html?view=street',
          'All eating clubs'
        ]

      : [
          'clubs.html',
          'All clubs'
        ];

    var addHref =

      'add.html?type=' +

      (isEating ? 'eating' : 'club') +

      '&target=' +

      encodeURIComponent(id);

    // =========================================
    // EXTERNAL LINKS
    // =========================================

    function ext(href, label, ic) {

      if (!href) return '';

      return '<a class="ask-link" href="' +

        esc(href) +

        '" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px">' +

        icon(ic || 'external') +

        esc(label) +

        '</a>';
    }

    function siteLinks() {

      if (e) {

        return (

          e.website
            ? ext(e.website, 'Club website')
            : ''

        ) +

        ext(e.profile, 'Official club profile');
      }

      var list = (D.sites || {})[id];

      if (list && list.length) {

        return list.map(function (s) {

          return ext(s[1], s[0]);

        }).join('');
      }

      if (
        C.cards.some(function (k) {

          return k.title &&
            (D.cardSites || {})[k.title];

        })
      ) {

        return '';
      }

      return ext(

        'https://www.google.com/search?q=' +

          encodeURIComponent('Princeton ' + C.name),

        'Search the web for this group',

        'search'

      );
    }

    // =========================================
    // CLUB PAGE LAYOUT
    // =========================================

    app.innerHTML =

      '<a class="back-link" href="' +

        back[0] +

        '">' +

        icon('left') +

        back[1] +

      '</a>' +

      '<div class="club-head">' +

        '<p class="eyebrow">' +

          esc(C.category) +

        '</p>' +

        '<h1>' +

          esc(C.name) +

        '</h1>' +

        '<p class="vibe">' +

          esc(C.vibe) +

        '</p>' +

        '<p class="facts" id="facts" style="display:flex;flex-wrap:wrap;gap:8px 20px"></p>' +

      '</div>' +

      '<section id="official-section" aria-label="Official club information" hidden></section>' +

      '<section aria-label="Student information" id="cards-section"></section>' +

      '<div style="display:flex;flex-wrap:wrap;gap:12px 28px">' +

        siteLinks() +

        '<a class="ask-link" href="' +

          addHref +

          '" style="display:inline-flex;align-items:center;gap:8px">' +

          icon('plus') +

          'Know this ' +

          (isEating ? 'club' : 'group') +

          '? Add what you know' +

        '</a>' +

      '</div>';

    var factsEl = document.getElementById('facts');

    var section = document.getElementById('cards-section');

    var i = 0;

    // =========================================
    // STUDENT INFORMATION CARDS
    // =========================================

    function renderFacts() {

      factsEl.innerHTML = facts.map(function (f) {

        return '<span style="display:inline-flex;align-items:center;gap:6px">' +

          icon(f[0]) +

          esc(f[1]) +

          '</span>';

      }).join('');
    }

    function kindTag(kind) {

      if (kind === 'fact') {

        return '<span class="kind fact">Fact</span>';
      }

      if (kind === 'take') {

        return '<span class="kind take">Student take</span>';
      }

      return '';
    }

    function buildSection() {

      if (!cards.length) {

        section.innerHTML =

          '<div class="card empty-card">' +

            '<div class="card-inner">' +

              '<p class="eyebrow" style="display:flex;align-items:center;gap:8px">' +

                icon('sparkle') +

                'Nothing here yet' +

              '</p>' +

              '<p class="statement">' +

                'No one has added student information about ' +

                esc(C.name) +

                ' yet.' +

              '</p>' +

              '<p class="card-text">' +

                'Be the first to share your experience. It takes about two minutes, and everything is reviewed before it goes up.' +

              '</p>' +

              '<a class="btn pill" href="' +

                addHref +

                '" style="align-self:flex-start">' +

                icon('plus') +

                'Add what you know' +

              '</a>' +

            '</div>' +

          '</div>';

        return;
      }

      section.innerHTML =

        '<div class="card" id="card" aria-live="polite"></div>' +

        '<div class="card-nav">' +

          '<div class="dots" aria-hidden="true">' +

            cards.map(function () {

              return '<span></span>';

            }).join('') +

          '</div>' +

          '<button class="round-btn" id="prev" type="button" aria-label="Previous">' +

            icon('left') +

          '</button>' +

          '<button class="btn pill" id="next" type="button"></button>' +

        '</div>';

      document.getElementById('next')
        .addEventListener('click', function () {

          i = (i + 1) % cards.length;

          render();

        });

      document.getElementById('prev')
        .addEventListener('click', function () {

          i = Math.max(0, i - 1);

          render();

        });

      render();
    }

    function render() {

      var c = cards[i];

      var card = document.getElementById('card');

      var label =

        '<p class="eyebrow" style="display:flex;align-items:center;gap:8px">' +

          icon(c.icon || 'sparkle') +

          esc(c.label) +

          kindTag(c.kind) +

        '</p>';

      if (c.quote) {

        card.innerHTML =

          '<figure class="card-inner slide">' +

            label +

            '<blockquote>' +

              esc(c.quote) +

            '</blockquote>' +

            '<figcaption>' +

              esc(c.by) +

            '</figcaption>' +

          '</figure>';

      } else if (c.title) {

        card.innerHTML =

          '<div class="card-inner slide">' +

            label +

            '<h2 class="statement" style="font-weight:400">' +

              esc(c.title) +

            '</h2>' +

            '<p class="card-text">' +

              esc(c.text) +

            '</p>' +

            (

              (D.cardSites || {})[c.title]

                ? '<a class="card-site" href="' +

                    esc(D.cardSites[c.title][1]) +

                    '" target="_blank" rel="noopener">' +

                    icon('external') +

                    esc(D.cardSites[c.title][0]) +

                  '</a>'

                : ''

            ) +

          '</div>';

      } else {

        card.innerHTML =

          '<div class="card-inner slide">' +

            label +

            '<p class="statement' +

              (c.long ? ' long' : '') +

              '">' +

              esc(c.text) +

            '</p>' +

            (

              c.by

                ? '<p class="card-by">' +

                    esc(c.by) +

                  '</p>'

                : ''

            ) +

          '</div>';
      }
      
      // Report the currently displayed student contribution.

      var reportParams = new URLSearchParams({

        type: 'report',

        club: C.name,

        target: id,

        content: [

          c.label,

          c.title,

          c.quote || c.text

        ].filter(Boolean).join('\n\n').slice(0, 1500),

        submission: c.submissionId || ''

      });

      card.insertAdjacentHTML(

        'beforeend',

        '<div style="padding:0 24px 18px">' +

          '<a href="feedback.html?' +

            esc(reportParams.toString()) +

            '" style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:inherit;opacity:0.7;text-decoration:underline">' +

            icon('flag') +

            'Report this content' +

          '</a>' +

        '</div>'

      );
      section.querySelectorAll('.dots span')
        .forEach(function (d, k) {

          d.className = k === i ? 'on' : '';

        });

      document.getElementById('prev').hidden =
        i === 0;

      var last = i === cards.length - 1;

      document.getElementById('next').innerHTML =

        last

          ? icon('refresh') + 'Start over'

          : esc(
              cards[i + 1].title ||
              cards[i + 1].label
            ) +

            icon('arrow');
    }

    renderFacts();

    buildSection();

    // =========================================
    // OFFICIAL INFORMATION HELPERS
    // =========================================

    var officialSection =
      document.getElementById('official-section');

    function field(label, value) {

      if (value == null || value === '') {
        return '';
      }

      return '<div style="margin:16px 0">' +

        '<p class="eyebrow" style="margin-bottom:5px">' +

          esc(label) +

        '</p>' +

        '<p class="card-text" style="line-height:1.65;margin:0">' +

          esc(String(value)) +

        '</p>' +

        '</div>';
    }

    function officialCard(title, content) {

      if (!content) return '';

      return '<div class="card" style="margin-bottom:18px">' +

        '<div class="card-inner">' +

          '<p class="eyebrow">' +

            'Official club information' +

          '</p>' +

          '<h2 class="statement" style="font-weight:400">' +

            esc(title) +

          '</h2>' +

          content +

        '</div>' +

        '</div>';
    }

    function money(n) {

      return n == null

        ? ''

        : '$' + Number(n).toLocaleString('en-US');
    }

    // =========================================
    // OFFICIAL EATING CLUB INFORMATION
    // =========================================

    if (e) {

      document.querySelector('.club-head h1')
        .insertAdjacentHTML(

          'afterend',

          badge(e.membership, e.selective)

        );

      var overview =

        field('About the club', e.description) +

        field('Location', e.address) +

        field(
          'Published membership count',
          e.members
        );

      var membership =

        field(

          'Membership process',

          e.selective

            ? 'Bicker · Selective membership'

            : 'Sign-in · Non-selective membership'

        ) +

        field(

          'Published annual junior and senior dues',

          money(e.annualDues)

        ) +

        field(

          'Published sophomore spring dues',

          money(e.sophomoreDues)

        ) +

        field(

          'Sophomore membership benefits',

          e.sophomoreBenefits

        ) +

        field(

          'Financial assistance',

          e.financialAid

        );

      var dining =

        field('Dining experience', e.dining) +

        field('Weekday meals', e.weekdayMeals) +

        field('Weekend meals', e.weekendMeals) +

        field('Additional meals', e.additionalMeals) +

        (

          e.menu

            ? ext(e.menu, 'View sample menu')

            : ''

        );

      var facilities =

        field('Clubhouse amenities', e.facilities);

      var links =

        (

          e.website

            ? ext(e.website, 'Visit club website') +

              '<div style="height:12px"></div>'

            : ''

        ) +

        ext(e.profile, 'View official eating club profile') +

        '<div style="height:12px"></div>' +

        ext(

          'https://princetoneatingclubs.org/',

          'Learn more about Princeton eating clubs'

        ) +

        '<div style="height:12px"></div>' +

        ext(

          'https://icc.princeton.edu/',

          'Interclub Council membership portal'

        );

      officialSection.innerHTML =

        officialCard('About ' + e.name, overview) +

        officialCard('Membership & dues', membership) +

        officialCard('Food & dining', dining) +

        officialCard('Clubhouse & facilities', facilities) +

        officialCard('Official resources', links) +

        '<p class="card-text" style="font-size:12px;line-height:1.6;margin:10px 0 24px">' +

          'Information is summarized from The Eating Clubs of Princeton University website. ' +

          'Published dues, membership figures, dining schedules and joining procedures may change. ' +

          'Consult the official club website for current information.' +

        '</p>';

      officialSection.hidden = false;

    // =========================================
    // OFFICIAL ODUS ORGANIZATION INFORMATION
    // =========================================

    } else if (official) {

      if (typeof official.selective === 'boolean') {

        document.querySelector('.club-head h1')
          .insertAdjacentHTML(

            'afterend',

            badge(

              official.selective
                ? 'Selective'
                : 'Open',

              official.selective

            )

          );
      }

      var description = String(
        official.description || ''
      )

        .replace(/_x000D_/g, '\n')
        .replace(/‚Äô/g, '’')
        .replace(/‚Äú/g, '“')
        .replace(/‚Äù/g, '”')
        .replace(/‚Äì/g, '–')
        .replace(/‚Äî/g, '—')
        .replace(/‚Äò/g, '‘')
        .replace(/‚Ä¶/g, '…')
        .trim();

      officialSection.innerHTML =

        '<div class="card" style="margin-bottom:18px">' +

          '<div class="card-inner">' +

            '<p class="eyebrow">' +

              'Official ODUS information' +

            '</p>' +

            '<h2 class="statement" style="font-weight:400">' +

              'Official description' +

            '</h2>' +

            '<p class="card-text" style="line-height:1.65">' +

              esc(
                description || 'No description provided.'
              ).replace(/\r?\n/g, '<br>') +

            '</p>' +

          '</div>' +

        '</div>';

      officialSection.hidden = false;
    }

    // =========================================
    // STUDENT PERSPECTIVES HEADING
    // =========================================

    section.insertAdjacentHTML(

      'beforebegin',

      '<div style="margin:30px 0 16px">' +

        '<p class="eyebrow">' +

          'The student perspective' +

        '</p>' +

        '<h2 class="statement" style="font-weight:400">' +

          'What students say' +

        '</h2>' +

        '<p class="card-text" style="line-height:1.6">' +

          'Student-contributed information and personal experiences. Individual perspectives may vary.' +

        '</p>' +

      '</div>'

    );

    // =========================================
    // APPROVED STUDENT SUBMISSIONS
    // =========================================

    var CONNECTION = {

      member: 'member',

      former: 'former member',

      applied: 'went through bicker/apps',

      friends: 'friends with members',

      outside: 'non-member',

      took: 'took the class',

      taking: 'taking the class'

    };

    fetch(

      D.apiBase +

      '/api/approved?target=' +

      encodeURIComponent(id)

    )

      .then(function (r) {

        return r.ok

          ? r.json()

          : { items: [] };

      })

      .then(function (data) {

        var extra = [];

        (data.items || [])
          .slice(0, 8)
          .forEach(function (s) {

            var who =

              'From a student' +

              (

                s.classYear

                  ? ' · Class of ’' +

                    String(s.classYear).slice(-2)

                  : ''

              ) +

              (

                CONNECTION[s.connection]

                  ? ' · ' +

                    CONNECTION[s.connection]

                  : ''

              );

            (s.answers || []).forEach(function (a) {

              if (!a.a || a.a.length < 3) {
                return;
              }

              extra.push({
                 submissionId: s.id || '',

                icon: a.kind === 'fact'
                  ? 'key'
                  : 'quote',

                kind: a.kind,

                label:

                  (

                    s.targetName &&
                    s.targetName !== C.name

                      ? s.targetName + ' · '

                      : ''

                  ) +

                  (a.label || 'From a student'),

                text: a.a,

                by: who,

                long: a.a.length > 140

              });

            });

          });

        if (!extra.length) return;

        if (

          !C.updated &&

          data.items[0] &&

          data.items[0].reviewedAt

        ) {

          facts.push([

            'refresh',

            'Updated ' +

              new Date(
                data.items[0].reviewedAt
              ).toLocaleDateString(

                'en-US',

                {
                  month: 'short',
                  year: 'numeric'
                }

              )

          ]);

          renderFacts();
        }

        cards = cards.concat(
          extra.slice(0, 12)
        );

        i = Math.min(i, cards.length - 1);

        buildSection();

      })

      .catch(function (error) {

        // If the backend is unavailable, existing
        // student cards and official information
        // will still be displayed.

        console.warn(
          'Student submissions unavailable:',
          error
        );

      });

  }).catch(function (error) {

    console.error('Club page error:', error);

    app.textContent =
      'Unable to load the club directory: ' + (error && error.message ? error.message : String(error));

  });

})();
