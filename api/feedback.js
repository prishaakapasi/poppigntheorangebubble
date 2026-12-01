
/* POST /api/feedback
   Private website feedback and content reports.
   Never included in public club submissions.
*/

const {
  redis,
  cors,
  send,
  body,
  clean,
  rateLimit,
  crypto
} = require('./_lib');

const REASONS = {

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

module.exports = async (req, res) => {

  if (cors(req, res, 'POST')) return;

  if (req.method !== 'POST') {

    return send(res, 405, {
      error: 'Use POST'
    });

  }

  const b = body(req) || {};

  // Honeypot for automated spam.

  if (clean(b.website, 100)) {

    return send(res, 200, {
      ok: true
    });

  }

  const type = clean(b.type, 20);
  const reason = clean(b.reason, 100);
  const detail = clean(b.detail, 3000);
  const email = clean(b.email, 254);

  if (type !== 'report' && type !== 'feedback') {

    return send(res, 400, {
      error: 'Please select a feedback type.'
    });

  }

  if (!REASONS[type].includes(reason)) {

    return send(res, 400, {
      error: 'Please select a valid reason.'
    });

  }

  if (detail.length < 10) {

    return send(res, 400, {
      error: 'Please provide a little more detail.'
    });

  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

    return send(res, 400, {
      error: 'Please enter a valid email address or leave it blank.'
    });

  }

  const club = type === 'report'
    ? clean(b.club, 200)
    : '';

  const target = type === 'report'
    ? clean(b.target, 60)
    : '';

  const content = type === 'report'
    ? clean(b.content, 1500)
    : '';

  const submissionId = type === 'report'
    ? clean(b.submissionId, 80)
    : '';

  if (type === 'report' && (!club || !content)) {

    return send(res, 400, {
      error: 'Please identify the organization and content being reported.'
    });

  }

  try {

    if (!(await rateLimit('feedback', req, 5, 3600))) {

      return send(res, 429, {
        error: 'You’ve sent several responses recently. Please try again in an hour.'
      });

    }

    const id = crypto.randomBytes(8).toString('hex');

    const item = {

      id,

      type,

      club,

      target,

      content,

      submissionId,

      reason,

      detail,

      email,

      status: 'pending',

      createdAt: new Date().toISOString()

    };

    await redis(

      'SET',

      'feedback:' + id,

      JSON.stringify(item)

    );

    await redis(

      'LPUSH',

      'feedback:pending',

      id

    );

    return send(res, 200, {
      ok: true
    });

  } catch (e) {

    return send(res, e.code === 'no_db' ? 503 : 500, {

      error: 'We couldn’t save your response right now. Please try again in a minute.'

    });

  }

};
