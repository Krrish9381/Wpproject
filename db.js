const Datastore = require('@seald-io/nedb');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = {
  candidates: new Datastore({ filename: path.join(dataDir, 'candidates.db'), autoload: true }),
  results:    new Datastore({ filename: path.join(dataDir, 'results.db'),    autoload: true }),
  selections: new Datastore({ filename: path.join(dataDir, 'selections.db'), autoload: true }),
};

// Auto-compact every 10 minutes
db.candidates.setAutocompactionInterval(600000);
db.results.setAutocompactionInterval(600000);
db.selections.setAutocompactionInterval(600000);

module.exports = db;
