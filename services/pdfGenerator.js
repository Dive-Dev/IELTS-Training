const PDFDocument = require('pdfkit');
const { BAND_PROFILES, getBandPages } = require('../data/curriculum');
const { GRAMMAR_GUIDES } = require('../data/grammar');
const { CHEATSHEET } = require('../data/cheatsheet');
const { MOCK_TESTS } = require('../data/mockTests');

const COLORS = {
  primary: '#1e3a8a',
  accent: '#0f766e',
  dark: '#0f172a',
  muted: '#475569',
  lightBg: '#f1f5f9',
  danger: '#b91c1c',
  border: '#cbd5e1'
};

function drawSectionBox(doc, label, text, bgColor = COLORS.lightBg, labelColor = COLORS.primary) {
  if (!text) return;
  const startY = doc.y;
  const width = doc.page.width - 100;
  doc.font('Helvetica-Bold').fontSize(9.5).fillColor(labelColor).text(label, 58, startY + 6, { width: width - 16 });
  doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.dark).text(text, 58, doc.y + 2, { width: width - 16, lineGap: 2 });
  const endY = doc.y + 8;
  doc.save()
    .rect(50, startY, width, endY - startY)
    .strokeColor(COLORS.border)
    .lineWidth(0.75)
    .stroke()
    .restore();
  doc.y = endY + 8;
}

/**
 * Streams a 100-page PDF for the requested Band (6, 7, 8, or 9).
 * Page 1..100 correspond directly to the 100 study pages of that Band.
 */
function streamBandPdf(res, band, trackFilter = 'all') {
  const bandNum = Number(band);
  const profile = BAND_PROFILES[bandNum];
  const pages = getBandPages(bandNum);
  if (!profile || pages.length === 0) {
    res.status(404).json({ error: 'Invalid band requested' });
    return;
  }

  const filename = `IELTS-Band-${bandNum}-100-Pages-${trackFilter}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: false });
  doc.pipe(res);

  pages.forEach((p, index) => {
    if (index > 0) doc.addPage();

    // Header bar
    doc.save().rect(50, 40, doc.page.width - 100, 34).fill(COLORS.primary).restore();
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#ffffff')
      .text(`IELTS Mastery — Band ${bandNum}.0 (${p.module})`, 60, 51, { width: 340 });
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#e2e8f0')
      .text(`Page ${p.pageNumber} of 100`, 50, 52, { width: doc.page.width - 110, align: 'right' });

    doc.y = 90;
    doc.font('Helvetica-Bold').fontSize(15).fillColor(COLORS.dark).text(p.title, { lineGap: 3 });
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.accent)
      .text(`Track Focus: ${p.trackFocus}  |  Target: ${profile.label}`);
    doc.moveDown(0.6);

    drawSectionBox(doc, 'LEARNING OBJECTIVE', p.objective);
    drawSectionBox(doc, 'CORE EXPLANATION & BAND STRATEGY', p.explanation);

    if (trackFilter === 'all' || trackFilter.toLowerCase() === 'academic') {
      drawSectionBox(doc, 'ACADEMIC EXAMPLE', p.academicExample, '#eff6ff', '#1d4ed8');
    }
    if (trackFilter === 'all' || trackFilter.toLowerCase() === 'professional') {
      drawSectionBox(doc, 'PROFESSIONAL / GENERAL TRAINING EXAMPLE', p.professionalExample, '#f0fdfa', '#0f766e');
    }

    drawSectionBox(doc, 'COMMON MISTAKE TO AVOID', p.commonMistake, '#fef2f2', COLORS.danger);
    drawSectionBox(doc, 'EXAMINER PRO TIP', p.proTip);

    // Quick Check
    const qc = p.quickCheck;
    const optsText = qc.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n');
    drawSectionBox(
      doc,
      'QUICK CHECK',
      `${qc.question}\n${optsText}\n\nAnswer: ${String.fromCharCode(65 + qc.answerIndex)} — ${qc.explanation}`
    );

    // Footer
    doc.font('Helvetica').fontSize(8.5).fillColor(COLORS.muted)
      .text(`IELTS Training Platform (Academic & Professional) • Band ${bandNum} • Page ${p.pageNumber}/100`, 50, doc.page.height - 40, {
        align: 'center',
        width: doc.page.width - 100
      });
  });

  doc.end();
}

function streamCheatsheetPdf(res) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="IELTS-Master-Cheatsheet.pdf"');

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  doc.pipe(res);

  doc.font('Helvetica-Bold').fontSize(20).fillColor(COLORS.primary).text(CHEATSHEET.title);
  doc.moveDown(0.2);
  doc.font('Helvetica').fontSize(11).fillColor(COLORS.muted).text(CHEATSHEET.subtitle);
  doc.moveDown(0.8);

  CHEATSHEET.sections.forEach((sec) => {
    if (doc.y > doc.page.height - 140) doc.addPage();
    doc.font('Helvetica-Bold').fontSize(12.5).fillColor(COLORS.accent).text(sec.heading);
    doc.moveDown(0.25);
    sec.items.forEach((item) => {
      if (doc.y > doc.page.height - 70) doc.addPage();
      doc.font('Helvetica').fontSize(10).fillColor(COLORS.dark).text(`•  ${item}`, { indent: 10, lineGap: 2 });
      doc.moveDown(0.2);
    });
    doc.moveDown(0.5);
  });

  doc.end();
}

function streamGrammarPdf(res) {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="IELTS-Complete-Grammar-Guide.pdf"');

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  doc.pipe(res);

  doc.font('Helvetica-Bold').fontSize(20).fillColor(COLORS.primary).text('IELTS Complete Grammar Guide (Bands 6 to 9)');
  doc.moveDown(0.2);
  doc.font('Helvetica').fontSize(10.5).fillColor(COLORS.muted)
    .text('Academic & Professional Syntax Progression, Rules, and Common Pitfalls');
  doc.moveDown(0.8);

  GRAMMAR_GUIDES.forEach((g) => {
    if (doc.y > doc.page.height - 190) doc.addPage();
    doc.font('Helvetica-Bold').fontSize(13).fillColor(COLORS.primary).text(`${g.title} [${g.category}]`);
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(10).fillColor(COLORS.dark).text(g.summary);
    doc.moveDown(0.3);

    g.rules.forEach((r) => {
      doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.dark).text(`• ${r}`, { indent: 10, lineGap: 2 });
    });
    doc.moveDown(0.3);

    drawSectionBox(
      doc,
      'BAND 6 -> 9 PROGRESSION',
      `Band 6: ${g.bandUpgrade.band6}\nBand 7: ${g.bandUpgrade.band7}\nBand 8: ${g.bandUpgrade.band8}\nBand 9: ${g.bandUpgrade.band9}`
    );
    drawSectionBox(doc, 'COMMON PITFALL', g.commonPitfall, '#fef2f2', COLORS.danger);
    doc.moveDown(0.4);
  });

  doc.end();
}

function streamAllMaterialsPdf(res, track = 'all') {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="IELTS-Complete-Study-Bundle-${track}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  doc.pipe(res);

  // Cover Page
  doc.moveDown(4);
  doc.font('Helvetica-Bold').fontSize(26).fillColor(COLORS.primary)
    .text('IELTS Complete Training Bundle', { align: 'center' });
  doc.moveDown(0.4);
  doc.font('Helvetica').fontSize(13).fillColor(COLORS.accent)
    .text('Academic & Professional • Bands 6.0, 7.0, 8.0 & 9.0', { align: 'center' });
  doc.moveDown(1.5);
  doc.font('Helvetica').fontSize(11).fillColor(COLORS.dark)
    .text(
      'Includes:\n• Master Cheatsheet & Band Descriptors\n• Complete Grammar Guide (Band 6 -> 9 Upgrades)\n• Practice Mock Tests & Answer Explanations\n• Band 6–9 Curriculum Highlights (Download individual 100-page Band PDFs from each Band view)',
      { align: 'center', lineGap: 5 }
    );

  // Section 1: Cheatsheet
  doc.addPage();
  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary).text(CHEATSHEET.title);
  doc.moveDown(0.5);
  CHEATSHEET.sections.forEach((sec) => {
    if (doc.y > doc.page.height - 130) doc.addPage();
    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLORS.accent).text(sec.heading);
    doc.moveDown(0.2);
    sec.items.forEach((item) => {
      if (doc.y > doc.page.height - 65) doc.addPage();
      doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.dark).text(`•  ${item}`, { indent: 10, lineGap: 2 });
    });
    doc.moveDown(0.4);
  });

  // Section 2: Grammar Guide
  doc.addPage();
  doc.font('Helvetica-Bold').fontSize(18).fillColor(COLORS.primary).text('Complete IELTS Grammar Guide');
  doc.moveDown(0.5);
  GRAMMAR_GUIDES.forEach((g) => {
    if (doc.y > doc.page.height - 180) doc.addPage();
    doc.font('Helvetica-Bold').fontSize(12).fillColor(COLORS.accent).text(g.title);
    doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.dark).text(g.summary);
    doc.moveDown(0.2);
    g.rules.forEach((r) => doc.text(`• ${r}`, { indent: 10 }));
    doc.moveDown(0.2);
    drawSectionBox(
      doc,
      'BAND UPGRADE EXAMPLES',
      `Band 6: ${g.bandUpgrade.band6}\nBand 7: ${g.bandUpgrade.band7}\nBand 8: ${g.bandUpgrade.band8}\nBand 9: ${g.bandUpgrade.band9}`
    );
  });

  // Section 3: Mock Tests
  const filteredMocks = track === 'all'
    ? MOCK_TESTS
    : MOCK_TESTS.filter((m) => m.track.toLowerCase() === track.toLowerCase());

  filteredMocks.forEach((m) => {
    doc.addPage();
    doc.font('Helvetica-Bold').fontSize(15).fillColor(COLORS.primary).text(m.title);
    doc.font('Helvetica').fontSize(10).fillColor(COLORS.accent).text(`${m.track} • ${m.targetBand}`);
    doc.moveDown(0.5);
    doc.font('Helvetica-Bold').fontSize(11).fillColor(COLORS.dark).text(m.passageTitle);
    doc.moveDown(0.2);
    doc.font('Helvetica').fontSize(9.5).fillColor(COLORS.dark).text(m.passage, { lineGap: 2 });
    doc.moveDown(0.5);

    m.questions.forEach((q) => {
      if (doc.y > doc.page.height - 110) doc.addPage();
      doc.font('Helvetica-Bold').fontSize(9.5).fillColor(COLORS.dark).text(`Q${q.id} (${q.type}): ${q.prompt}`);
      q.options.forEach((o, i) => {
        doc.font('Helvetica').fontSize(9).text(`   ${String.fromCharCode(65 + i)}. ${o}`);
      });
      doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(COLORS.accent)
        .text(`   Answer: ${String.fromCharCode(65 + q.answerIndex)} — ${q.explanation}`);
      doc.moveDown(0.3);
    });

    if (doc.y > doc.page.height - 120) doc.addPage();
    drawSectionBox(doc, 'WRITING TASK', `${m.writingTask.prompt}\n\nChecklist:\n- ${m.writingTask.checklist.join('\n- ')}`);
  });

  doc.end();
}

module.exports = {
  streamBandPdf,
  streamCheatsheetPdf,
  streamGrammarPdf,
  streamAllMaterialsPdf
};
