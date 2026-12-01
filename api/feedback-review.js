
/* Private admin API for reviewing feedback and reports. */

const {
  redis,
  cors,
  send,
  body,
  clean,
  isAdmin
} = require('./_lib');

module.exports = async (req, res) => {

  if (cors(req, res, 'GET, POST')) return;

  if (!isAdmin(req)) {
    return send(res, 401, {
      error: 'Incorrect review key.'
    });
  }

  try {

    // Retrieve pending reports and feedback.

    if (req.method === 'GET') {

      const ids = await redis(
        'LRANGE',
        'feedback:pending',
        0,
        199
      );

      const uniqueIds = [...new Set(ids || [])];

      let items = [];

      if (uniqueIds.length) {

        const raw = await redis(
          'MGET',
          ...uniqueIds.map(id => 'feedback:' + id)
        );

        items = (raw || [])
          .filter(Boolean)
          .map(value => {
            try {
              return typeof value === 'string'
                ? JSON.parse(value)
                : value;
            } catch (e) {
              return null;
            }
          })
          .filter(item =>
            item && item.status === 'pending'
          );

      }

      return send(res, 200, {
        reports: items.filter(
          item => item.type === 'report'
        ),

        feedback: items.filter(
          item => item.type === 'feedback'
        )
      });

    }

    // Resolve or dismiss a feedback item.

    if (req.method === 'POST') {

      const b = body(req);

      const id = clean(b.id, 32);
      const action = clean(b.action, 20);

      if (!/^[a-f0-9]{16}$/.test(id)) {

        return send(res, 400, {
          error: 'Invalid feedback ID.'
        });

      }

      if (!['resolve', 'dismiss'].includes(action)) {

        return send(res, 400, {
          error: 'Invalid review action.'
        });

      }

      const raw = await redis(
        'GET',
        'feedback:' + id
      );

      if (!raw) {

        return send(res, 404, {
          error: 'Feedback item not found.'
        });

      }

      const item = typeof raw === 'string'
        ? JSON.parse(raw)
        : raw;

      item.status = action === 'resolve'
        ? 'resolved'
        : 'dismissed';

      item.reviewedAt = new Date().toISOString();

      await redis(
        'SET',
        'feedback:' + id,
        JSON.stringify(item)
      );

      await redis(
        'LREM',
        'feedback:pending',
        0,
        id
      );

      return send(res, 200, {
        ok: true
      });

    }

    return send(res, 405, {
      error: 'Method not allowed.'
    });

  } catch (e) {

    return send(res, 500, {
      error: 'Unable to access feedback. Please try again.'
    });

  }

};
