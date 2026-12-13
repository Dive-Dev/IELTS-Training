const fs = require('fs');
const path = require('path');

const { BAND_PROFILES, CURRICULUM } = require('../data/curriculum');
const { GRAMMAR_GUIDES } = require('../data/grammar');
const { MOCK_TESTS } = require('../data/mockTests');
const { CHEATSHEET } = require('../data/cheatsheet');
const { LISTENING_PRACTICE, READING_PRACTICE, WRITING_PRACTICE } = require('../data/skillsPractice');

const bundle = {
  BAND_PROFILES,
  CURRICULUM,
  GRAMMAR_GUIDES,
  MOCK_TESTS,
  CHEATSHEET,
  SKILLS: {
    listening: LISTENING_PRACTICE,
    reading: READING_PRACTICE,
    writing: WRITING_PRACTICE
  }
};

const outPath = path.join(__dirname, '..', 'public', 'data-bundle.js');
fs.writeFileSync(outPath, `window.IELTS_DATA = ${JSON.stringify(bundle)};\n`, 'utf8');
console.log('Generated', outPath, 'size:', fs.statSync(outPath).size, 'bytes');
