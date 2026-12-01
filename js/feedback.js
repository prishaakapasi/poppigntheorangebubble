
/* Feedback and reporting for pop. */

(function () {

  var P = window.Pop;
  var D = window.POP_DATA;
  var app = document.getElementById('app');

  var esc = P.escapeHtml;
  var icon = P.icon;

  var params = new URLSearchParams(location.search);

  var s = {
    type: params.get('type') === 'report' ? 'report' : '',
    club: params.get('club') || '',
    target: params.get('target') || '',
    content: params.get('content') || '',
    submissionId: params.get('submission') || '',
    reason: '',
    detail: '',
    email: '',
    error: '',
    sending: false
  };

  var REASONS = {
    report: [
      'Inaccurate or outdated information',
      'Inappropriate or offensive content',
      'Unfair or misleading representation',
      'Privacy concerns',
      'Other'
    ],

    feedback: [
      'Website bug',
      'Feature suggestion',
      'Missing information',
      'Website design or usability',
      'General feedback',
      'Other'
    ]
  };

  function head(title, lead) {

    return '<div class="club-head">' +
      '<p class="eyebrow">Help us improve</p>' +
      '<h1>' + esc(title) + '</h1>' +
      '<p class="vibe">' + esc(lead) + '</p>' +
      '</div>';

  }

  function tile(type, title, description, ic) {

    return '<button class="tile" type="button" ' +
      'data-type="' + type + '" ' +
      'aria-pressed="' + (s.type === type) + '">' +

      '<span style="display:flex;justify-content:space-between;gap:12px">' +
        '<span class="t">' + esc(title) + '</span>' +
        icon(ic) +
      '</span>' +

      '<span class="s">' +
        esc(description) +
      '</span>' +

      '</button>';

  }

  function render() {

    app.innerHTML = head(

      'Feedback & reporting',

      'Help us keep pop accurate, useful and fair for everyone in the Orange Bubble.'

    ) +

    '<div class="tiles">' +

      tile(
        'report',
        'Report posted content',
        'Flag inaccurate, inappropriate or concerning information.',
        'flag'
      ) +

      tile(
        'feedback',
        'Give website feedback',
        'Share suggestions, report bugs or tell us what could be better.',
        'chat'
      ) +

    '</div>' +

    (s.type ? renderForm() : '');

  }

  function renderForm() {

    var isReport = s.type === 'report';

    return '<form data-feedback class="add-form" style="margin-top:24px">' +

      (isReport ?

        '<div class="field">' +
          '<label for="club">Which club or organization is this about?</label>' +
          '<input id="club" type="text" maxlength="200" required ' +
          'placeholder="Name of the organization" value="' +
          esc(s.club) + '">' +
        '</div>' +

        '<div class="field">' +
          '<label for="content">Which statement or information are you reporting?</label>' +
          '<textarea id="content" rows="3" maxlength="1500" ' +
          'placeholder="Paste or describe the content you are reporting.">' +
          esc(s.content) +
          '</textarea>' +
        '</div>'

        : '') +

      '<div class="field">' +

        '<label for="reason">' +

          (isReport
            ? 'Why are you reporting this content?'
            : 'What is your feedback about?') +

        '</label>' +

        '<select id="reason" required ' +
          'style="width:100%;padding:12px;border:1px solid #ccc;border-radius:10px;font:inherit;background:transparent;color:inherit">' +

          '<option value="">Choose an option</option>' +

          REASONS[s.type].map(function (r) {

            return '<option value="' + esc(r) + '"' +

              (s.reason === r ? ' selected' : '') +

              '>' + esc(r) + '</option>';

          }).join('') +

        '</select>' +

      '</div>' +

      '<div class="field">' +

        '<label for="detail">' +

          (isReport
            ? 'Tell us more about your concern'
            : 'Tell us more') +

        '</label>' +

        '<textarea id="detail" rows="5" maxlength="3000" required ' +

          'placeholder="' +

          (isReport
            ? 'Explain your concern and what you think should be reviewed.'
            : 'What could we improve?') +

          '">' +

          esc(s.detail) +

        '</textarea>' +

      '</div>' +

      '<div class="field">' +

        '<label for="email">Email address <span class="optional">(optional)</span></label>' +

        '<input id="email" type="email" maxlength="254" ' +

          'placeholder="Only if you would like a response" value="' +

          esc(s.email) + '">' +

      '</div>' +

      '<div class="guide">' +

        icon('help') +

        '<span>Your submission will be reviewed privately by the pop team. ' +

        'It will not be posted publicly. You do not need to provide your name or email.</span>' +

      '</div>' +

      '<div class="hp" aria-hidden="true">' +
        '<label for="website">Leave this empty</label>' +
        '<input id="website" type="text" tabindex="-1" autocomplete="off">' +
      '</div>' +

      '<p class="form-error" role="alert" id="err">' +

        esc(s.error) +

      '</p>' +

      '<button class="btn pill" type="submit" style="align-self:flex-start"' +

        (s.sending ? ' disabled' : '') +

        '>' +

        (s.sending

          ? 'Sending…'

          : isReport
            ? 'Submit report'
            : 'Submit feedback') +

        icon('send') +

      '</button>' +

    '</form>';

  }

  function keepTyped() {

    ['club', 'content', 'reason', 'detail', 'email']
      .forEach(function (key) {

        var el = document.getElementById(key);

        if (el) s[key] = el.value.trim();

      });

  }

  function thanks() {

    app.innerHTML =

      '<div class="thanks">' +

        '<div class="thanks-art">' +

          P.BIG_BURST +

          '<span class="pop-word" aria-hidden="true">pop!</span>' +

        '</div>' +

        '<div class="club-head">' +

          '<p class="eyebrow">Thank you</p>' +

          '<h1>Thanks for helping us improve.</h1>' +

          '<p class="vibe">' +

            (s.type === 'report'

              ? 'Your report has been received. Our team will review the content and take appropriate action.'

              : 'Your feedback has been received. We appreciate you helping us make pop better.') +

          '</p>' +

        '</div>' +

        '<div style="display:flex;flex-wrap:wrap;gap:16px">' +

          '<a class="btn pill" href="index.html">Back to home</a>' +

          '<a class="ask-link" href="feedback.html">Send another response</a>' +

        '</div>' +

      '</div>';

  }

  app.addEventListener('click', function (ev) {

    var b = ev.target.closest('[data-type]');

    if (!b || s.sending) return;

    keepTyped();

    var next = b.getAttribute('data-type');

    if (next !== s.type) {

      s.type = next;
      s.reason = '';
      s.detail = '';
      s.error = '';

    }

    render();

  });

  app.addEventListener('submit', function (ev) {

    if (!ev.target.hasAttribute('data-feedback')) return;

    ev.preventDefault();

    if (s.sending) return;

    keepTyped();

    function fail(message) {

      s.error = message;
      s.sending = false;
      render();

    }

    if (s.type === 'report' && !s.club) {

      return fail('Please enter the club or organization name.');

    }

    if (s.type === 'report' && !s.content) {

      return fail('Please identify the content you are reporting.');

    }

    if (!s.reason) {

      return fail('Please choose a reason.');

    }

    if (s.detail.length < 10) {

      return fail('Please provide a little more detail.');

    }

    var payload = {

      type: s.type,

      club: s.type === 'report' ? s.club : '',

      target: s.type === 'report' ? s.target : '',

      content: s.type === 'report' ? s.content : '',

      submissionId: s.type === 'report'
        ? s.submissionId
        : '',

      reason: s.reason,

      detail: s.detail,

      email: s.email,

      website: document.getElementById('website').value

    };

    s.sending = true;
    s.error = '';

    render();

    fetch((D.apiBase || '') + '/api/feedback', {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify(payload)

    })

    .then(function (r) {

      return r.json().catch(function () {
        return {};
      }).then(function (data) {

        return {
          ok: r.ok,
          data: data
        };

      });

    })

    .then(function (result) {

      if (!result.ok) {

        return fail(

          result.data.error ||

          'We couldn’t save your response. Please try again.'

        );

      }

      s.sending = false;

      thanks();

    })

    .catch(function () {

      fail('We couldn’t reach the server. Your response is still here. Please try again.');

    });

  });

  render();

})();
