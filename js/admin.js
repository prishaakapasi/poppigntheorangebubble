
/* Team review dashboard:
   Student submissions, content reports and website feedback.
*/

(function () {

  var P = window.Pop;
  var D = window.POP_DATA;
  var app = document.getElementById('app');

  var esc = P.escapeHtml;
  var icon = P.icon;

  var key = '';
  var activeTab = 'submissions';

  var state = {
    submissions: [],
    reports: [],
    feedback: [],
    feedbackError: ''
  };

  try {
    key = sessionStorage.getItem('pop-admin') || '';
  } catch (e) {}

  // =========================================
  // API REQUESTS
  // =========================================

  function api(endpoint, method, payload) {

    return fetch(
      (D.apiBase || '') + '/api/' + endpoint,
      {
        method: method,

        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': key
        },

        body: payload
          ? JSON.stringify(payload)
          : undefined
      }
    )

    .then(function (r) {

      return r.json()
        .catch(function () {
          return {};
        })
        .then(function (j) {

          if (!r.ok) {
            var error = new Error(
              j.error || 'Something went wrong.'
            );

            error.status = r.status;
            throw error;
          }

          return j;

        });

    });

  }

  // =========================================
  // ADMIN LOGIN
  // =========================================

  function login(msg) {

    app.innerHTML =

      '<div class="club-head">' +

        '<p class="eyebrow">Team only</p>' +

        '<h1>Review dashboard</h1>' +

        '<p class="vibe">' +

          'Enter the review key to manage student submissions, content reports and website feedback.' +

        '</p>' +

      '</div>' +

      '<form class="field" id="login">' +

        '<label for="k">Review key</label>' +

        '<div class="field-row">' +

          '<input id="k" type="password" autocomplete="off" required>' +

          '<button class="btn pill" type="submit">Open</button>' +

        '</div>' +

        '<p class="form-error" role="alert">' +

          esc(msg || '') +

        '</p>' +

      '</form>';

    document.getElementById('login')
      .addEventListener('submit', function (ev) {

        ev.preventDefault();

        key = document.getElementById('k').value;

        load();

      });

  }

  // =========================================
  // LOAD DASHBOARD DATA
  // =========================================

  function load() {

    app.innerHTML =
      '<p class="vibe">Loading dashboard…</p>';

    api('review', 'GET')

      .then(function (data) {

        state.submissions = data.pending || [];

        try {

          sessionStorage.setItem('pop-admin', key);

        } catch (e) {}

        return api('feedback-review', 'GET')

          .then(function (feedbackData) {

            state.reports =
              feedbackData.reports || [];

            state.feedback =
              feedbackData.feedback || [];

            state.feedbackError = '';

          })

          .catch(function (error) {

            state.reports = [];
            state.feedback = [];

            state.feedbackError =
              error.message ||
              'Unable to load feedback.';

          });

      })

      .then(render)

      .catch(function (e) {

        login(e.message);

      });

  }

  // =========================================
  // DISPLAY HELPERS
  // =========================================

  function formatDate(value) {

    if (!value) return '';

    var date = new Date(value);

    if (isNaN(date.getTime())) return '';

    return date.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }
    );

  }

  function tab(id, label, count) {

    return '<button class="chip" type="button" ' +

      'data-tab="' + id + '" ' +

      'aria-pressed="' + (activeTab === id) + '">' +

      esc(label) +

      ' (' + count + ')' +

      '</button>';

  }

  function field(label, value) {

    if (!value) return '';

    return '<div style="margin:12px 0">' +

      '<p class="review-q">' +

        esc(label) +

      '</p>' +

      '<p class="card-text" style="white-space:pre-wrap;overflow-wrap:anywhere">' +

        esc(value) +

      '</p>' +

      '</div>';

  }

  function empty(message) {

    return '<div class="card">' +

      '<div class="card-inner">' +

        '<p class="eyebrow">' +

          icon('sparkle') +

          ' All caught up' +

        '</p>' +

        '<p class="card-text">' +

          esc(message) +

        '</p>' +

      '</div>' +

      '</div>';

  }

  // =========================================
  // STUDENT SUBMISSION CARDS
  // =========================================

  function submissionCard(s) {

    return '<article class="card review" ' +

      'data-id="' + esc(s.id) + '" ' +

      'data-kind="submission">' +

      '<p class="eyebrow">' +

        esc(s.type) +

        ' · ' +

        esc(s.targetName) +

        ' · ' +

        esc(s.connection) +

        (
          s.classYear

            ? ' · ’' + esc(s.classYear.slice(-2))

            : ''
        ) +

      '</p>' +

      (s.answers || []).map(function (a) {

        return '<div>' +

          '<p class="review-q">' +

            esc(a.label) +

            '<span class="kind ' +

              (a.kind === 'fact' ? 'fact' : 'take') +

              '">' +

              (a.kind === 'fact' ? 'Fact' : 'Take') +

            '</span>' +

          '</p>' +

          '<p class="card-text">' +

            esc(a.a) +

          '</p>' +

          '</div>';

      }).join('') +

      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">' +

        '<button class="btn pill" type="button" data-act="approve">' +

          'Approve' +

        '</button>' +

        '<button class="btn pill outline" type="button" data-act="reject">' +

          'Reject' +

        '</button>' +

      '</div>' +

      '</article>';

  }

  // =========================================
  // CONTENT REPORT CARDS
  // =========================================

  function reportCard(r) {

    return '<article class="card review" ' +

      'data-id="' + esc(r.id) + '" ' +

      'data-kind="feedback">' +

      '<p class="eyebrow" style="color:#a64b00">' +

        icon('flag') +

        ' Content report · ' +

        esc(formatDate(r.createdAt)) +

      '</p>' +

      '<h2 class="statement" style="font-weight:400">' +

        esc(r.club || 'Unknown organization') +

      '</h2>' +

      field('Reason for reporting', r.reason) +

      '<div style="background:rgba(128,128,128,0.08);padding:16px;border-radius:12px">' +

        field('Reported content', r.content) +

      '</div>' +

      field('Explanation', r.detail) +

      field(
        'Contact email',
        r.email || 'Not provided'
      ) +

      field(
        'Original submission ID',
        r.submissionId
      ) +

      '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:12px">' +

        (
          r.target

            ? '<a class="ask-link" href="clubs.html?club=' +

                encodeURIComponent(r.target) +

                '" target="_blank" rel="noopener">' +

                icon('external') +

                'View club page' +

              '</a>'

            : ''
        ) +

      '</div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">' +

        '<button class="btn pill" type="button" data-act="resolve">' +

          'Mark resolved' +

        '</button>' +

        '<button class="btn pill outline" type="button" data-act="dismiss">' +

          'Dismiss' +

        '</button>' +

      '</div>' +

      '</article>';

  }

  // =========================================
  // WEBSITE FEEDBACK CARDS
  // =========================================

  function feedbackCard(f) {

    return '<article class="card review" ' +

      'data-id="' + esc(f.id) + '" ' +

      'data-kind="feedback">' +

      '<p class="eyebrow">' +

        icon('chat') +

        ' Website feedback · ' +

        esc(formatDate(f.createdAt)) +

      '</p>' +

      '<h2 class="statement" style="font-weight:400">' +

        esc(f.reason || 'General feedback') +

      '</h2>' +

      field('Feedback', f.detail) +

      field(
        'Contact email',
        f.email || 'Not provided'
      ) +

      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px">' +

        '<button class="btn pill" type="button" data-act="resolve">' +

          'Mark resolved' +

        '</button>' +

        '<button class="btn pill outline" type="button" data-act="dismiss">' +

          'Dismiss' +

        '</button>' +

      '</div>' +

      '</article>';

  }

  // =========================================
  // MAIN DASHBOARD
  // =========================================

  function render() {

    var heading = '';
    var description = '';
    var content = '';

    if (activeTab === 'submissions') {

      heading = 'Student submissions';

      description =
        'Approve what is fair and useful. Reject anything that names people, generalizes about who belongs, or is inaccurate.';

      content = state.submissions
        .map(submissionCard)
        .join('');

      if (!content) {

        content = empty(
          'No student submissions are waiting for review.'
        );

      }

    } else if (activeTab === 'reports') {

      heading = 'Content reports';

      description =
        'Review concerns about posted information. Resolving a report does not automatically remove the original contribution.';

      content = state.reports
        .map(reportCard)
        .join('');

      if (!content) {

        content = empty(
          'No content reports are waiting for review.'
        );

      }

    } else {

      heading = 'Website feedback';

      description =
        'Review suggestions, bug reports and ideas for improving pop.';

      content = state.feedback
        .map(feedbackCard)
        .join('');

      if (!content) {

        content = empty(
          'No website feedback is waiting for review.'
        );

      }

    }

    if (
      activeTab !== 'submissions' &&
      state.feedbackError
    ) {

      content = '<p class="form-error" role="alert">' +

        esc(state.feedbackError) +

        '</p>';

    }

    app.innerHTML =

      '<div class="club-head">' +

        '<p class="eyebrow">Team only</p>' +

        '<h1>Review dashboard</h1>' +

        '<p class="vibe">' +

          'Manage student contributions and help keep pop accurate, useful and fair.' +

        '</p>' +

      '</div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:16px;margin-bottom:20px">' +

        '<button class="link-btn" type="button" data-refresh>' +

          icon('refresh') +

          ' Refresh' +

        '</button>' +

        '<button class="link-btn" type="button" data-logout>' +

          'Log out' +

        '</button>' +

      '</div>' +

      '<div class="chips" role="group" aria-label="Review categories">' +

        tab(
          'submissions',
          'Student submissions',
          state.submissions.length
        ) +

        tab(
          'reports',
          'Content reports',
          state.reports.length
        ) +

        tab(
          'feedback',
          'Website feedback',
          state.feedback.length
        ) +

      '</div>' +

      '<section class="dir-section" style="margin-top:24px">' +

        '<h2 class="dir-title">' +

          esc(heading) +

        '</h2>' +

        '<p class="card-text" style="margin-bottom:20px">' +

          esc(description) +

        '</p>' +

        '<p class="form-error" id="admin-error" role="alert"></p>' +

        content +

      '</section>';

  }

  // =========================================
  // ADMIN BUTTONS
  // =========================================

  app.addEventListener('click', function (ev) {

    var tabButton = ev.target.closest('[data-tab]');

    if (tabButton) {

      activeTab = tabButton.getAttribute('data-tab');

      render();

      return;

    }

    if (ev.target.closest('[data-refresh]')) {

      load();

      return;

    }

    if (ev.target.closest('[data-logout]')) {

      key = '';

      state.submissions = [];
      state.reports = [];
      state.feedback = [];
      state.feedbackError = '';

      activeTab = 'submissions';

      try {

        sessionStorage.removeItem('pop-admin');

      } catch (e) {}

      login();

      return;

    }

    var b = ev.target.closest('[data-act]');

    if (!b) return;

    var card = b.closest('[data-id]');

    if (!card) return;

    var action = b.getAttribute('data-act');

    var itemId = card.getAttribute('data-id');

    var kind = card.getAttribute('data-kind');

    var endpoint = kind === 'submission'

      ? 'review'

      : 'feedback-review';

    card.querySelectorAll('button')
      .forEach(function (button) {

        button.disabled = true;

      });

    api(endpoint, 'POST', {

      id: itemId,

      action: action

    })

      .then(load)

      .catch(function (error) {

        card.querySelectorAll('button')
          .forEach(function (button) {

            button.disabled = false;

          });

        var errorEl =
          document.getElementById('admin-error');

        if (errorEl) {

          errorEl.textContent = error.message;

        }

      });

  });

  // =========================================
  // INITIAL LOAD
  // =========================================

  if (key) {

    load();

  } else {

    login();

  }

})();
