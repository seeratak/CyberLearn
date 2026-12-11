#!/usr/bin/env node
/* Checks all CyberLearn content before you upload it.
   Run from the project folder:  node tools/validate.js
   Exit code 1 = errors found. */
const fs = require("fs"), path = require("path");
const { validateContent, validateLegal } = require("../js/validate.js");
const root = path.join(__dirname, "..");
const io = {
  json: async p => JSON.parse(fs.readFileSync(path.join(root, p), "utf8")),
  exists: async p => fs.existsSync(path.join(root, p))
};
Promise.all([validateContent(io), validateLegal(io)]).then(([R, X]) => {
  R.errors.push(...X.errors); R.warnings.push(...X.warnings);
  const lessons = R.courses.reduce((n, c) => n + c.lessons.length, 0);
  const qs = R.courses.reduce((n, c) => n + c.lessons.reduce((m, l) => m + l.qs.length, 0), 0);
  console.log(`Courses: ${R.courses.length} | Lessons: ${lessons} | Questions: ${qs}`);
  R.errors.forEach(e => console.log("ERROR   " + e));
  R.warnings.forEach(w => console.log("WARNING " + w));
  if (!R.errors.length && !R.warnings.length) console.log("All content is valid.");
  process.exit(R.errors.length ? 1 : 0);
});
