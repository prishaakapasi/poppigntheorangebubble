
/* POP — Find your clubs
   Club recommendations based on official ODUS
   organization names, descriptions and selectivity.
*/

(function () {
  var P = window.Pop;
  var esc = P.escapeHtml;
  var icon = P.icon;

  var art = document.getElementById('art');
  var panel = document.getElementById('panel');
  var bar = document.getElementById('bar');
  var progress = bar.parentNode;

  var ODUS = [];
  var s;
  var shown;
  var results;
  var busy = false;

  var NOTES = [
    'Explore your interests.',
    'Discover new opportunities.',
    'Find what matters to you.',
    'Narrow down your options.',
    'Ready to pop?'
  ];

  document.getElementById('logo').innerHTML =
    '<span>p</span>' +
    P.bubble({ stroke: 6 }) +
    '<span>p</span>';

  document.getElementById('exit').innerHTML =
    icon('x') + 'Exit';

  // =========================================
  // QUIZ QUESTIONS
  // =========================================

  var QUESTIONS = [

    // QUESTION 1: INTERESTS

    {
      id: 'interest',
      q: 'What are you interested in exploring?',
      cols: true,
      opts: [
        {
          t: 'Arts & performance',
          d: 'Dance, music, theater and visual arts',
          icon: 'music',
          words: 'dance|dancing|music|musical|singing|choir|orchestra|theater|theatre|acting|performance|art|arts|artistic|photography|film|ballet|choreography|painting|a cappella|acappella|comedy|improv'
        },
        {
          t: 'Technology & engineering',
          d: 'Coding, design and technical projects',
          icon: 'key',
          words: 'technology|engineering|computer|coding|software|robotics|programming|artificial intelligence|electronics|mechanical|aerospace|data science|computing|hackathon|design|technical|electric'
        },
        {
          t: 'Business & entrepreneurship',
          d: 'Finance, consulting and startups',
          icon: 'users',
          words: 'business|entrepreneurship|entrepreneur|startup|finance|financial|investment|investing|consulting|economics|trading|venture capital|marketing|management|real estate|accounting'
        },
        {
          t: 'Science & research',
          d: 'Scientific discovery, medicine and health',
          icon: 'sparkle',
          words: 'science|scientific|research|biology|chemistry|physics|medicine|medical|health|healthcare|neuroscience|mathematics|biomedical|astronomy|biotechnology|public health|premed|pre med|environmental science'
        },
        {
          t: 'Culture & identity',
          d: 'Cultural communities and shared identities',
          icon: 'users',
          words: 'culture|cultural|heritage|language|identity|international|traditions|intercultural|religious|faith|spiritual|diaspora|asian|african|latino|latina|hispanic|caribbean|european|indian|chinese|korean|japanese|south asian|middle eastern|jewish|muslim|christian'
        },
        {
          t: 'Service & advocacy',
          d: 'Volunteering and community engagement',
          icon: 'heart',
          words: 'service|volunteering|volunteer|advocacy|nonprofit|humanitarian|outreach|justice|equity|mentoring|sustainability|charity|philanthropy|community service|social impact|fundraising|accessibility|human rights'
        },
        {
          t: 'Sports & recreation',
          d: 'Athletics, fitness and recreational activities',
          icon: 'sparkle',
          words: 'sports|sport|athletic|athletics|fitness|recreation|soccer|basketball|volleyball|tennis|running|swimming|martial arts|rowing|sailing|climbing|cycling|rugby|badminton|squash|ultimate frisbee|baseball|hockey|golf|skiing|wrestling|boxing|fencing'
        },
        {
          t: 'Writing & publications',
          d: 'Journalism, literature and creative writing',
          icon: 'quote',
          words: 'writing|journalism|journalist|newspaper|magazine|publication|publishing|literary|literature|poetry|editorial|storytelling|creative writing|media|podcast|broadcasting|reporting'
        },
        {
          t: 'Politics & discussion',
          d: 'Debate, public policy and civic engagement',
          icon: 'users',
          words: 'politics|political|debate|public policy|government|civic|international relations|diplomacy|law|legal|mock trial|model united nations|philosophy|public speaking|political science|discussion|democracy'
        },
        {
          t: 'Hobbies & special interests',
          d: 'Games, food, crafts and other interests',
          icon: 'sparkle',
          words: 'games|gaming|chess|cooking|baking|food|crafts|knitting|crochet|hobbies|hobby|tea|board games|puzzles|anime|comics|collecting|gardening|outdoors|outdoor|recreational'
        },
        {
          t: 'Open to exploring',
          d: 'Discover organizations across different interests',
          icon: 'compass',
          words: ''
        }
      ]
    },

    // QUESTION 2: ACTIVITIES

    {
      id: 'activity',
      q: 'What kinds of activities would you like to participate in?',
      opts: [
        {
          t: 'Hands-on projects and creative work',
          d: 'Designing, building and creating',
          icon: 'sparkle',
          words: 'create|creative|build|building|project|design|production|develop|engineering|art|craft|hands on|innovation'
        },
        {
          t: 'Social events and community building',
          d: 'Meeting people and connecting with others',
          icon: 'users',
          words: 'community|social|friendship|friends|belonging|gathering|inclusive|connect|events|welcoming|celebration|social events'
        },
        {
          t: 'Workshops, discussions and educational activities',
          d: 'Learning and exchanging ideas',
          icon: 'key',
          words: 'learning|education|educational|workshop|discussion|research|lecture|training|knowledge|seminar|speaker|academic'
        },
        {
          t: 'Competitions and performances',
          d: 'Working toward events and shared achievements',
          icon: 'music',
          words: 'competition|competitive|compete|performance|perform|rehearsal|tournament|show|concert|championship|exhibition'
        },
        {
          t: 'Community service and outreach',
          d: 'Volunteering and supporting communities',
          icon: 'heart',
          words: 'service|volunteer|volunteering|outreach|mentoring|charity|nonprofit|fundraising|humanitarian|advocacy|community service'
        },
        {
          t: 'Open to any activities',
          d: 'Explore a variety of opportunities',
          icon: 'compass',
          words: ''
        }
      ]
    },

    // QUESTION 3: GOALS

    {
      id: 'goal',
      q: 'What are you hoping to gain from joining an organization?',
      opts: [
        {
          t: 'Build friendships and find community',
          d: 'Develop meaningful connections on campus',
          icon: 'users',
          words: 'community|friendship|friends|social|belonging|connect|inclusive|support|culture|relationships'
        },
        {
          t: 'Explore academic or professional interests',
          d: 'Learn more about potential fields and careers',
          icon: 'compass',
          words: 'academic|professional|career|research|industry|networking|mentorship|education|internship|career development'
        },
        {
          t: 'Develop new skills and leadership experience',
          d: 'Build practical experience outside the classroom',
          icon: 'key',
          words: 'skills|leadership|training|development|experience|management|teamwork|workshop|collaboration|professional development'
        },
        {
          t: 'Make a positive impact',
          d: 'Contribute to campus and wider communities',
          icon: 'heart',
          words: 'impact|service|volunteering|advocacy|nonprofit|outreach|humanitarian|sustainability|justice|change|philanthropy'
        },
        {
          t: 'Pursue a personal interest or hobby',
          d: 'Make time for activities you enjoy',
          icon: 'sparkle',
          words: 'fun|enjoyment|recreational|recreation|creativity|hobby|passion|games|art|music|sports'
        },
        {
          t: 'Discover new interests',
          d: 'Explore opportunities without a specific goal',
          icon: 'compass',
          words: 'explore|discovery|learning|beginner|introduction|new interests|opportunities'
        }
      ]
    },

    // QUESTION 4: EXPERIENCE

    {
      id: 'experience',
      q: 'What level of experience are you looking to build on?',
      opts: [
        {
          t: 'Explore something completely new',
          d: 'Find opportunities to learn from the beginning',
          icon: 'sparkle',
          words: 'beginner|beginners|introductory|introduction|all levels|no experience|no prior experience|all skill levels|newcomers|training|learn'
        },
        {
          t: 'Continue developing an existing interest',
          d: 'Expand your knowledge and abilities',
          icon: 'key',
          words: 'skills|development|practice|learning|training|workshop|growth|improve'
        },
        {
          t: 'Build on previous experience',
          d: 'Pursue more advanced opportunities',
          icon: 'compass',
          words: 'advanced|competitive|competition|research|performance|excellence|challenge|tournament|experienced'
        },
        {
          t: 'No preference',
          d: 'Consider opportunities at any experience level',
          icon: 'users',
          words: ''
        }
      ]
    },

    // QUESTION 5: SELECTIVITY

    {
      id: 'selectivity',
      q: 'What type of membership process are you comfortable with?',
      opts: [
        {
          t: 'Open membership only',
          d: 'Organizations without selective membership',
          icon: 'users',
          preference: 'open'
        },
        {
          t: 'Prefer open membership, but willing to apply',
          d: 'Prioritize open organizations while considering others',
          icon: 'heart',
          preference: 'prefer-open'
        },
        {
          t: 'Open to both open and selective organizations',
          d: 'Consider all organizations regardless of selectivity',
          icon: 'key',
          preference: 'either'
        },
        {
          t: 'Specifically interested in selective organizations',
          d: 'Explore organizations with selective membership',
          icon: 'sparkle',
          preference: 'selective'
        }
      ]
    }

  ];

  // =========================================
  // QUIZ STATE
  // =========================================

  function reset() {
    s = {
      step: 0,
      a: {}
    };

    shown = 5;
    results = null;
    busy = false;
  }

  function total() {
    return QUESTIONS.length;
  }

  function answer(id) {
    var question = QUESTIONS.find(function (q) {
      return q.id === id;
    });

    if (!question || s.a[id] == null) {
      return null;
    }

    return question.opts[s.a[id]];
  }

  // =========================================
  // TEXT PROCESSING
  // =========================================

  function cleanText(value) {
    return String(value || '')
      .replace(/_x000D_/g, ' ')
      .replace(/‚Äô/g, '’')
      .replace(/‚Äú/g, '“')
      .replace(/‚Äù/g, '”')
      .replace(/‚Äì/g, '–')
      .replace(/‚Äî/g, '—')
      .replace(/‚Äò/g, '‘')
      .replace(/‚Ä¶/g, '…')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalize(value) {
    return cleanText(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function keywordMatches(text, words) {
    if (!words) return [];

    var normalized = ' ' + normalize(text) + ' ';
    var seen = {};
    var found = [];

    words.split('|').forEach(function (word) {
      word = normalize(word);

      if (!word || seen[word]) return;

      seen[word] = true;

      var variations = [
        word,
        word + 's',
        word + 'es',
        word + 'ing',
        word + 'ed'
      ];

      var matched = variations.some(function (v) {
        return normalized.indexOf(' ' + v + ' ') >= 0;
      });

      if (matched) {
        found.push(word);
      }
    });

    return found;
  }

  function keywordScore(text, words) {
    return keywordMatches(text, words).length;
  }

  function descriptionPreview(value) {
    var text = cleanText(value);

    if (!text) {
      return 'View the organization page for more information.';
    }

    if (text.length <= 220) {
      return text;
    }

    var cut = text.lastIndexOf(' ', 220);

    if (cut < 100) cut = 220;

    return text.slice(0, cut) + '…';
  }

  // =========================================
  // MATCHING ENGINE
  // =========================================

  function matches() {
    var interest = answer('interest');
    var activity = answer('activity');
    var goal = answer('goal');
    var experience = answer('experience');
    var selectivity = answer('selectivity');

    var preference = selectivity
      ? selectivity.preference
      : 'either';

    var out = [];

    ODUS.forEach(function (club) {

      if (!club || !club.name) return;

      // Respect strict membership preferences.

      if (
        preference === 'open' &&
        club.selective !== false
      ) {
        return;
      }

      if (
        preference === 'selective' &&
        club.selective !== true
      ) {
        return;
      }

      var name = cleanText(club.name);
      var description = cleanText(club.description);

      var score = 0;
      var why = [];

      var interestScore = 0;
      var activityScore = 0;
      var goalScore = 0;
      var experienceScore = 0;

      // PRIMARY INTEREST
      // Club names receive more weight than descriptions.

      if (interest && interest.words) {

        var nameMatches = keywordMatches(
          name,
          interest.words
        );

        var descriptionMatches = keywordMatches(
          description,
          interest.words
        );

        interestScore =
          Math.min(nameMatches.length, 4) * 8 +
          Math.min(descriptionMatches.length, 6) * 4;

        score += interestScore;

        if (interestScore > 0) {
          why.push('Related to your interests');
        }
      }

      // PREFERRED ACTIVITIES

      if (activity && activity.words) {

        activityScore =
          keywordScore(name, activity.words) * 2 +
          keywordScore(description, activity.words);

        score += Math.min(activityScore * 2, 12);

        if (activityScore > 0) {
          why.push('Related to your preferred activities');
        }
      }

      // PERSONAL GOALS

      if (goal && goal.words) {

        goalScore =
          keywordScore(name, goal.words) +
          keywordScore(description, goal.words);

        score += Math.min(goalScore * 2, 12);

        if (goalScore > 0) {
          why.push('Related to your goals');
        }
      }

      // EXPERIENCE PREFERENCE
      // This is inferred from descriptions,
      // not verified experience requirements.

      if (experience && experience.words) {

        experienceScore = keywordScore(
          description,
          experience.words
        );

        score += Math.min(experienceScore, 5);

        if (
          s.a.experience === 0 &&
          keywordScore(
            description,
            'beginner|beginners|all levels|all skill levels|no experience|no prior experience|newcomers'
          ) > 0
        ) {
          why.push('Description mentions beginner-friendly opportunities');
        }
      }

      // OFFICIAL SELECTIVITY

      if (
        preference === 'prefer-open' &&
        club.selective === false
      ) {
        score += 8;
      }

      if (
        club.selective === false &&
        (
          preference === 'open' ||
          preference === 'prefer-open'
        )
      ) {
        why.push('Open membership');
      }

      if (
        club.selective === true &&
        preference === 'selective'
      ) {
        why.push('Selective membership');
      }

      out.push({
        name: club.name,
        description: description,
        selective: club.selective,

        href: 'clubs.html?club=' +
          encodeURIComponent(P.slug(club.name)),

        score: score,
        interestScore: interestScore,

        relevance:
          interestScore +
          activityScore +
          goalScore +
          experienceScore,

        why: why
      });

    });

    // Stable ranking. Results do not change
    // randomly when Show More is clicked.

    out.sort(function (a, b) {
      return b.score - a.score ||
        a.name.localeCompare(b.name);
    });

    // Prioritize organizations related to
    // the student's primary interest.

    if (interest && interest.words) {

      var direct = out.filter(function (m) {
        return m.interestScore > 0;
      });

      var related = out.filter(function (m) {
        return m.interestScore === 0 &&
          m.relevance > 0;
      });

      if (direct.length >= 5) {
        return direct;
      }

      if (direct.length || related.length) {
        return direct.concat(related);
      }
    }

    // Broader suggestions when no primary
    // interest is selected or found.

    var relevant = out.filter(function (m) {
      return m.relevance > 0;
    });

    return relevant.length ? relevant : out;
  }

  // =========================================
  // BUBBLE ANIMATION
  // =========================================

  function renderArt() {

    var n = total();

    if (s.step >= n) {

      art.innerHTML =
        P.BIG_BURST +
        '<span class="pop-word" aria-hidden="true">pop!</span>';

      return;
    }

    var scale =
      0.45 +
      0.5 * (s.step / Math.max(1, n - 1));

    var existing =
      art.querySelector('.quiz-bubble');

    if (existing) {

      existing.style.transform =
        'scale(' + scale + ')';

      var note = art.querySelector('.quiz-note');

      if (note) {
        note.textContent = NOTES[s.step];
      }

      return;
    }

    art.innerHTML =
      '<span class="quiz-bubble" style="transform:scale(' +
        scale +
      ')">' +

      P.bubble({
        stroke: 2.4,
        extra: '<circle cx="22" cy="51" r="2.6" fill="#FFFDF8"/>'
      }) +

      '</span>' +

      '<p class="quiz-note">' +
        NOTES[s.step] +
      '</p>';
  }

  // =========================================
  // QUESTION DISPLAY
  // =========================================

  function renderQuestion() {

    var st = QUESTIONS[s.step];

    var tiles = st.opts.map(function (o, k) {

      return '<button class="tile' +
        (st.cols ? ' compact' : '') +
        '" type="button" data-pick="' + k +
        '" aria-pressed="' +
        (s.a[st.id] === k) + '">' +

        '<span style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">' +

          '<span class="t">' +
            esc(o.t) +
          '</span>' +

          icon(o.icon) +

        '</span>' +

        '<span class="s">' +
          esc(o.d) +
        '</span>' +

      '</button>';

    }).join('');

    panel.innerHTML =

      '<div class="rise">' +

        '<p class="eyebrow">Find your clubs · ' +
          (s.step + 1) +
          ' of ' +
          total() +
        '</p>' +

        '<h1 tabindex="-1">' +
          esc(st.q) +
        '</h1>' +

      '</div>' +

      '<div class="tiles rise">' +
        tiles +
      '</div>' +

      '<div class="quiz-foot">' +

        (
          s.step > 0
            ? '<button class="link-btn" type="button" data-back style="padding-left:0;display:inline-flex;gap:4px;align-items:center">' +
                icon('left') +
                'Back</button>'
            : ''
        ) +

        (
          s.step > 0
            ? '<button class="link-btn" type="button" data-skip>Skip this question</button>'
            : ''
        ) +

      '</div>';
  }

  // =========================================
  // SELECTIVITY BADGES
  // =========================================

  function badge(selective) {

    if (typeof selective !== 'boolean') {

      return '<span style="font-size:11px">Selectivity not listed</span>';
    }

    var status = selective
      ? 'Selective'
      : 'Open';

    var colors = selective
      ? 'background:#fff0dc;color:#a64b00;'
      : 'background:#e5f5e9;color:#216e39;';

    return '<span style="display:inline-block;' +
      'padding:3px 9px;' +
      'border-radius:20px;' +
      'font-size:11px;' +
      'font-weight:600;' +
      'margin:5px 0;' +
      colors +
      '">' +

      status +

      '</span>';
  }

  // =========================================
  // RESULTS DISPLAY
  // =========================================

  function renderResults() {

    if (!results) {
      results = matches();
    }

    var all = results;
    var interest = answer('interest');
    var preference = answer('selectivity');

    var browseHref = 'clubs.html';

    if (preference) {

      if (preference.preference === 'open') {
        browseHref += '?cat=open';
      }

      if (preference.preference === 'selective') {
        browseHref += '?cat=selective';
      }
    }

    var list = all.slice(0, shown)
      .map(function (m, k) {

        var reasons = m.why.length
          ? m.why
          : ['An organization to explore'];

        return '<a class="rise" href="' +
          esc(m.href) + '">' +

          '<span class="n">' +
            (k < 9 ? '0' : '') +
            (k + 1) +
          '</span>' +

          '<span style="flex:1;min-width:0">' +

            '<span class="name">' +
              esc(m.name) +
            '</span>' +

            '<span style="display:block">' +
              badge(m.selective) +
            '</span>' +

            '<span class="why" style="display:block;line-height:1.5;margin:4px 0 8px">' +

              esc(descriptionPreview(m.description)) +

            '</span>' +

            '<span class="fit">' +

              reasons.slice(0, 3)
                .map(function (reason) {

                  return '<span>' +
                    icon('sparkle') +
                    esc(reason) +
                  '</span>';

                }).join('') +

            '</span>' +

          '</span>' +

          icon('arrow') +

        '</a>';

      }).join('');

    var head;

    if (all.length) {

      var directCount = all.filter(function (m) {
        return m.interestScore > 0;
      }).length;

      var hasRelevance = all.some(function (m) {
        return m.relevance > 0;
      });

      var heading =
        'Explore your recommended organizations';

      var lead =
        'Based on your interests and preferences, these Princeton student organizations may be a good fit. Explore their official descriptions and student perspectives to learn more.';

      if (
        interest &&
        interest.words &&
        directCount === 0
      ) {

        heading =
          'Explore additional opportunities';

        lead =
          'We could not identify a direct match for your primary interest. These organizations are broader suggestions based on your other preferences.';
      }

      if (!hasRelevance) {

        heading =
          'Discover more student organizations';

        lead =
          'These organizations meet your membership preferences, although we could not identify a strong match for your other answers.';
      }

      head =

        '<h1 tabindex="-1">' +
          esc(heading) +
        '</h1>' +

        '<p style="margin:10px 0 0;color:var(--text-2);line-height:1.6">' +
          esc(lead) +
        '</p>' +

        '<p style="font-size:13px;margin-top:14px;color:var(--text-2)">' +

          'Showing ' +
          Math.min(shown, all.length) +
          ' of ' +
          all.length +
          ' organizations' +

        '</p>' +

        '<p style="font-size:12px;line-height:1.5;color:var(--text-2);margin-top:8px">' +

          'Recommendations are based on official ODUS organization descriptions and your quiz responses. Membership requirements and activities may vary.' +

        '</p>';

    } else {

      head =

        '<h1 tabindex="-1">No organizations meet that preference.</h1>' +

        '<p style="margin:10px 0 0;color:var(--text-2)">' +

          'Try adjusting your membership preferences or explore the full organization directory.' +

        '</p>';
    }

    panel.innerHTML =

      '<div class="rise">' +

        '<p class="eyebrow">Your recommendations</p>' +

        head +

      '</div>' +

      '<div class="results">' +
        list +
      '</div>' +

      '<div class="results-actions">' +

        (
          all.length > shown
            ? '<button class="btn pill" type="button" data-more>Show ' +
                Math.min(5, all.length - shown) +
                ' more</button>'
            : ''
        ) +

        '<a class="btn pill outline" href="' +
          esc(browseHref) +
        '">' +

          icon('users') +
          'Browse organizations' +

        '</a>' +

        '<button class="link-btn" type="button" data-back style="display:inline-flex;gap:6px;align-items:center">' +

          icon('left') +
          'Adjust your answers' +

        '</button>' +

        '<button class="link-btn" type="button" data-restart style="display:inline-flex;gap:6px;align-items:center">' +

          icon('refresh') +
          'Retake the quiz' +

        '</button>' +

      '</div>';
  }

  // =========================================
  // PROGRESS AND RENDERING
  // =========================================

  function render(focus) {

    var n = total();
    var done = s.step >= n;

    bar.style.width =
      Math.round(
        Math.min(s.step, n) / n * 100
      ) + '%';

    progress.setAttribute(
      'aria-valuemax',
      n
    );

    progress.setAttribute(
      'aria-valuenow',
      Math.min(s.step, n)
    );

    renderArt();

    if (done) {
      renderResults();
    } else {
      renderQuestion();
    }

    if (focus) {

      var h = panel.querySelector('h1');

      if (h) {
        h.focus({ preventScroll: true });
      }

      window.scrollTo(0, 0);
    }
  }

  // =========================================
  // USER INTERACTIONS
  // =========================================

  panel.addEventListener('click', function (ev) {

    if (busy || !s) return;

    var t = ev.target.closest('[data-pick]');

    // Select an answer.

    if (t && s.step < total()) {

      var st = QUESTIONS[s.step];

      var k = Number(
        t.getAttribute('data-pick')
      );

      if (!st.opts[k]) return;

      s.a[st.id] = k;

      results = null;
      shown = 5;

      panel.querySelectorAll('[data-pick]')
        .forEach(function (x) {

          x.setAttribute(
            'aria-pressed',
            String(x === t)
          );

        });

      busy = true;

      setTimeout(function () {

        busy = false;
        s.step++;

        render(true);

      }, 240);

      return;
    }

    // Return to previous question.

    if (ev.target.closest('[data-back]')) {

      s.step = Math.max(0, s.step - 1);

      results = null;
      shown = 5;

      render(true);

      return;
    }

    // Skip an optional question.

    if (
      ev.target.closest('[data-skip]') &&
      s.step < total()
    ) {

      delete s.a[QUESTIONS[s.step].id];

      results = null;
      shown = 5;

      s.step++;

      render(true);

      return;
    }

    // Display additional recommendations.

    if (ev.target.closest('[data-more]')) {

      shown += 5;

      renderResults();

      return;
    }

    // Restart quiz.

    if (ev.target.closest('[data-restart]')) {

      reset();

      art.innerHTML = '';

      render(true);
    }

  });

  // =========================================
  // LOAD OFFICIAL ODUS DATA
  // =========================================

  panel.innerHTML =

    '<div class="rise">' +

      '<p class="eyebrow">Find your clubs</p>' +

      '<h1>Explore student organizations</h1>' +

      '<p>Loading the official organization directory…</p>' +

    '</div>';

  var ready = window.POP_ODUS_READY ||

    fetch('js/odus-clubs.json')

      .then(function (response) {

        if (!response.ok) {
          throw new Error('ODUS data unavailable');
        }

        return response.json();

      });

  ready.then(function (rows) {

    if (!Array.isArray(rows) || !rows.length) {

      throw new Error('ODUS directory is empty');
    }

    ODUS = rows.filter(function (club) {

      return club &&
        typeof club.name === 'string' &&
        club.name.trim().length > 0;

    });

    if (!ODUS.length) {

      throw new Error('No valid organizations found');
    }

    reset();

    render(false);

  }).catch(function (error) {

    console.error('Quiz loading error:', error);

    panel.innerHTML =

      '<div class="rise">' +

        '<h1>Unable to load the organization directory.</h1>' +

        '<p>Please refresh the page and try again.</p>' +

        '<a class="btn pill outline" href="clubs.html">Browse organizations</a>' +

      '</div>';

  });

})();
