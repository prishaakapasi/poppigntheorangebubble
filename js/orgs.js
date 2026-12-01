(function () {
  window.POP_ORGS = [];
  window.POP_ORG_PAGES = {};

  window.POP_ORG_CATS = {
    arts: 'Arts & Performance',
    culture: 'Culture & Identity',
    business: 'Business & Entrepreneurship',
    tech: 'Technology',
    science: 'Science & Research',
    politics: 'Politics & Service',
    media: 'Media & Publications',
    hobbies: 'Hobbies & Interests',
    sports: 'Sports & Recreation',
    other: 'Other'
  };

  window.POP_ODUS = [];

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

      window.POP_ODUS = rows;

      rows.forEach(function (club) {
        window.POP_ORGS.push([
          club.name,
          club.name.charAt(0).toUpperCase(),
          'other'
        ]);
      });

      window.POP_ORGS.sort(function (a, b) {
        return a[0].localeCompare(b[0]);
      });

      return rows;
    })
    .catch(function (error) {
      console.error('ODUS directory error:', error);
      throw error;
    });
})();
