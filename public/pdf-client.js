/**
 * Client-side PDF Generator for GitHub Pages (uses jsPDF)
 */
(function () {
  function getJsPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF library is still loading or blocked. Please check your internet connection and try again.');
      return null;
    }
    return window.jspdf.jsPDF;
  }

  function addWrappedText(doc, text, x, y, maxWidth, lineHeight) {
    const lines = doc.splitTextToSize(String(text || ''), maxWidth);
    doc.text(lines, x, y);
    return y + lines.length * lineHeight;
  }

  function ensureSpace(doc, y, needed) {
    if (y + needed > 275) {
      doc.addPage();
      return 20;
    }
    return y;
  }

  window.downloadBandPdf = function (band) {
    const jsPDF = getJsPDF();
    if (!jsPDF) return;
    const bandNum = Number(band);
    const pages = window.IELTS_DATA.CURRICULUM[bandNum] || [];
    const profile = window.IELTS_DATA.BAND_PROFILES[bandNum];
    if (!pages.length) return;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    pages.forEach((p, idx) => {
      if (idx > 0) doc.addPage();

      // Header bar
      doc.setFillColor(30, 58, 138);
      doc.rect(14, 12, 182, 12, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`IELTS Mastery — Band ${bandNum}.0 (${p.module})`, 18, 19.5);
      doc.text(`Page ${p.pageNumber} of 100`, 192, 19.5, { align: 'right' });

      let y = 32;
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(14);
      y = addWrappedText(doc, p.title, 14, y, 182, 6);

      doc.setFontSize(9.5);
      doc.setTextColor(15, 118, 110);
      doc.setFont('helvetica', 'normal');
      y = addWrappedText(doc, `Track Focus: ${p.trackFocus}  |  ${profile.label}`, 14, y + 1, 182, 4.5) + 4;

      const blocks = [
        ['LEARNING OBJECTIVE', p.objective],
        ['CORE EXPLANATION', p.explanation],
        ['ACADEMIC EXAMPLE', p.academicExample],
        ['PROFESSIONAL EXAMPLE', p.professionalExample],
        ['COMMON MISTAKE TO AVOID', p.commonMistake],
        ['EXAMINER PRO TIP', p.proTip]
      ];

      doc.setFontSize(9.5);
      blocks.forEach(([label, content]) => {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 58, 138);
        doc.text(label, 14, y);
        y += 4.5;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        y = addWrappedText(doc, content, 14, y, 182, 4.4) + 4;
      });

      const qc = p.quickCheck;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 118, 110);
      doc.text('QUICK CHECK', 14, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const opts = qc.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('   |   ');
      y = addWrappedText(doc, `${qc.question}\n${opts}\nAnswer: ${String.fromCharCode(65 + qc.answerIndex)} — ${qc.explanation}`, 14, y, 182, 4.3);

      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`IELTS Mastery (Academic & Professional) • Band ${bandNum} • Page ${p.pageNumber}/100`, 105, 287, { align: 'center' });
    });

    doc.save(`IELTS-Band-${bandNum}-100-Pages.pdf`);
  };

  window.downloadCheatsheetPdf = function () {
    const jsPDF = getJsPDF();
    if (!jsPDF) return;
    const cs = window.IELTS_DATA.CHEATSHEET;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    let y = 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text(cs.title, 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(cs.subtitle, 14, y);
    y += 10;

    cs.sections.forEach((sec) => {
      y = ensureSpace(doc, y, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 118, 110);
      doc.text(sec.heading, 14, y);
      y += 6;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      sec.items.forEach((item) => {
        y = ensureSpace(doc, y, 12);
        y = addWrappedText(doc, `•  ${item}`, 16, y, 178, 4.5) + 1.5;
      });
      y += 4;
    });

    doc.save('IELTS-Master-Cheatsheet.pdf');
  };

  window.downloadGrammarPdf = function () {
    const jsPDF = getJsPDF();
    if (!jsPDF) return;
    const guides = window.IELTS_DATA.GRAMMAR_GUIDES;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    let y = 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text('IELTS Complete Grammar Guide (Bands 6 to 9)', 14, y);
    y += 10;

    guides.forEach((g) => {
      y = ensureSpace(doc, y, 50);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(30, 58, 138);
      doc.text(`${g.title} [${g.category}]`, 14, y);
      y += 5.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      y = addWrappedText(doc, g.summary, 14, y, 182, 4.5) + 2;

      g.rules.forEach((r) => {
        y = ensureSpace(doc, y, 10);
        y = addWrappedText(doc, `• ${r}`, 16, y, 178, 4.4) + 1;
      });
      y += 2;

      y = ensureSpace(doc, y, 28);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 118, 110);
      doc.text('Band 6 -> 9 Progression:', 14, y);
      y += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      y = addWrappedText(
        doc,
        `Band 6: ${g.bandUpgrade.band6}\nBand 7: ${g.bandUpgrade.band7}\nBand 8: ${g.bandUpgrade.band8}\nBand 9: ${g.bandUpgrade.band9}`,
        14,
        y,
        182,
        4.4
      ) + 3;

      y = ensureSpace(doc, y, 12);
      doc.setTextColor(185, 28, 28);
      y = addWrappedText(doc, `Common Pitfall: ${g.commonPitfall}`, 14, y, 182, 4.4) + 6;
    });

    doc.save('IELTS-Complete-Grammar-Guide.pdf');
  };

  window.downloadAllMaterialsPdf = function () {
    const jsPDF = getJsPDF();
    if (!jsPDF) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const cs = window.IELTS_DATA.CHEATSHEET;
    const guides = window.IELTS_DATA.GRAMMAR_GUIDES;
    const mocks = window.IELTS_DATA.MOCK_TESTS;

    // Cover
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(30, 58, 138);
    doc.text('IELTS Complete Training Bundle', 105, 90, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.setTextColor(15, 118, 110);
    doc.text('Academic & Professional • Bands 6.0, 7.0, 8.0 & 9.0', 105, 102, { align: 'center' });
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text('Includes Master Cheatsheet, Complete Grammar Guide, and All Mock Tests.', 105, 116, { align: 'center' });

    // Cheatsheet
    doc.addPage();
    let y = 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text(cs.title, 14, y);
    y += 8;
    cs.sections.forEach((sec) => {
      y = ensureSpace(doc, y, 22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 118, 110);
      doc.text(sec.heading, 14, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      sec.items.forEach((item) => {
        y = ensureSpace(doc, y, 10);
        y = addWrappedText(doc, `• ${item}`, 16, y, 178, 4.4) + 1;
      });
      y += 3;
    });

    // Grammar
    doc.addPage();
    y = 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text('Complete Grammar Guide (Band 6 -> 9)', 14, y);
    y += 8;
    guides.forEach((g) => {
      y = ensureSpace(doc, y, 36);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 118, 110);
      doc.text(g.title, 14, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      y = addWrappedText(
        doc,
        `Band 6: ${g.bandUpgrade.band6}\nBand 7: ${g.bandUpgrade.band7}\nBand 8: ${g.bandUpgrade.band8}\nBand 9: ${g.bandUpgrade.band9}`,
        14,
        y,
        182,
        4.4
      ) + 4;
    });

    // Mocks
    mocks.forEach((m) => {
      doc.addPage();
      y = 20;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 58, 138);
      y = addWrappedText(doc, `${m.title} (${m.track} • ${m.targetBand})`, 14, y, 182, 6) + 3;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      y = addWrappedText(doc, m.passage, 14, y, 182, 4.4) + 5;

      m.questions.forEach((q) => {
        y = ensureSpace(doc, y, 22);
        doc.setFont('helvetica', 'bold');
        y = addWrappedText(doc, `Q${q.id}: ${q.prompt}`, 14, y, 182, 4.4);
        doc.setFont('helvetica', 'normal');
        y = addWrappedText(
          doc,
          `Answer: ${q.options[q.answerIndex]} — ${q.explanation}`,
          16,
          y,
          178,
          4.3
        ) + 2;
      });
    });

    doc.save('IELTS-Complete-Study-Bundle.pdf');
  };
})();
