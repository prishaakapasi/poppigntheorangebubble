
/* Official ODUS organization directory.
   Activity categories are assigned by pop. */

(function () {

  window.POP_ORGS = [];
  window.POP_ORG_PAGES = {};
  window.POP_ODUS = [];

  window.POP_ORG_CATS = {
    arts: 'Arts & Performance',
    culture: 'Culture & Identity',
    business: 'Business & Entrepreneurship',
    tech: 'Technology & Engineering',
    science: 'Science & Research',
    health: 'Health & Medicine',
    service: 'Service & Advocacy',
    politics: 'Politics, Law & Debate',
    media: 'Writing & Media',
    sports: 'Sports & Recreation',
    academic: 'Academic & Professional',
    hobbies: 'Hobbies & Special Interests',
    faith: 'Religion & Spirituality',
    community: 'Community & Support'
  };

  window.POP_ODUS_READY = fetch('js/odus-clubs.json')

    .then(function (response) {

      if (!response.ok) {
        throw new Error('Could not load ODUS data');
      }

      return response.json();

    })

    .then(function (rows) {

      if (!Array.isArray(rows)) {
        throw new Error('Invalid ODUS data format');
      }

      rows.sort(function (a, b) {
        return a.name.localeCompare(b.name);
      });

      window.POP_ODUS = rows;

      rows.forEach(function (club) {

        var categories = club.categories || [];

        var categoryKeys = Object.keys(
          window.POP_ORG_CATS
        ).filter(function (key) {

          return categories.indexOf(
            window.POP_ORG_CATS[key]
          ) >= 0;

        });

        window.POP_ORGS.push([
          club.name,
          club.name.charAt(0).toUpperCase(),
          categoryKeys[0] || 'other',
          categoryKeys
        ]);

      });

      return rows;

    })

    .catch(function (error) {

      console.error('ODUS directory error:', error);

      throw error;

    });

})();
