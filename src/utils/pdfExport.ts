import type { AnalysisResult } from '../engine/types';

function escapePdfText(input: string): string {
  // Strip non-ASCII characters cleanly for standard Helvetica PDF Type1 encoding, replacing common punctuation
  const asciiSafe = input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
  return asciiSafe.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ` ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Generates a valid, self-contained PDF 1.4 Blob client-side without external libraries or network calls.
 */
export function buildAnalysisPdfBlob(result: AnalysisResult): Blob {
  const lines: Array<{ text: string; bold?: boolean; size?: number }> = [
    { text: 'CyberShield Awareness Platform - Risk Assessment Report', bold: true, size: 14 },
    { text: `Generated locally in browser (${new Date().toISOString().slice(0, 10)})`, size: 9 },
    { text: '------------------------------------------------------------------------------------', size: 10 },
    { text: `Overall Risk Score: ${result.overallScore}/100 (${result.band} Risk)`, bold: true, size: 12 },
    { text: `Confidence: ${result.confidence} - ${result.confidenceReason}`, size: 10 },
    { text: `Assessment: ${result.verdictHeadline}`, bold: true, size: 10 },
    { text: '', size: 8 },
    {
      text: `Breakdown -> Phishing: ${result.subScores.phishing}/100 | Digital Arrest: ${result.subScores.digital_arrest}/100 | Malicious App: ${result.subScores.malicious_app}/100`,
      size: 10,
    },
    { text: '', size: 8 },
    { text: 'Redacted Input Preview (OTPs & account numbers masked):', bold: true, size: 10 },
  ];

  for (const wrapped of wrapText(result.inputSummary.redactedPreview || '[Empty]', 86)) {
    lines.push({ text: wrapped, size: 9 });
  }

  lines.push({ text: '', size: 8 });
  lines.push({ text: 'Top Reasons & Triggered Rules:', bold: true, size: 11 });

  if (result.topReasons.length === 0) {
    lines.push({ text: '- No significant scam rules triggered.', size: 9 });
  } else {
    for (const rule of result.topReasons) {
      lines.push({ text: `[${rule.id}] ${rule.title} (weight: ${rule.weight.toFixed(2)})`, bold: true, size: 9 });
      for (const wrapped of wrapText(`  ${rule.explanation}`, 84)) {
        lines.push({ text: wrapped, size: 9 });
      }
      if (rule.evidence.length > 0) {
        for (const wrapped of wrapText(`  Evidence: ${rule.evidence.join(', ')}`, 84)) {
          lines.push({ text: wrapped, size: 9 });
        }
      }
    }
  }

  lines.push({ text: '', size: 8 });
  lines.push({ text: 'Recommended Next Steps:', bold: true, size: 11 });
  for (const action of result.recommendedActions) {
    for (const wrapped of wrapText(`* ${action}`, 84)) {
      lines.push({ text: wrapped, size: 9 });
    }
  }

  lines.push({ text: '', size: 8 });
  lines.push({ text: 'India Reporting Channels: Call 1930 | https://cybercrime.gov.in', bold: true, size: 10 });
  for (const wrapped of wrapText(`Disclaimer: ${result.disclaimer}`, 86)) {
    lines.push({ text: wrapped, size: 8 });
  }

  // Build PDF content stream (single A4 page 595x842, capped cleanly within vertical margin)
  const commands: string[] = ['BT'];
  let y = 795;
  for (const entry of lines) {
    if (y < 48) break;
    const fontKey = entry.bold ? '/F2' : '/F1';
    const fontSize = entry.size ?? 10;
    commands.push(`${fontKey} ${fontSize} Tf`);
    commands.push(`1 0 0 1 48 ${y} Tm`);
    commands.push(`(${escapePdfText(entry.text)}) Tj`);
    y -= fontSize + 5;
  }
  commands.push('ET');
  const stream = commands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function buildPlainTextReport(result: AnalysisResult): string {
  const lines = [
    'CyberShield Risk Assessment Report',
    '----------------------------------',
    `Overall Score: ${result.overallScore}/100 (${result.band} Risk)`,
    `Confidence: ${result.confidence}`,
    `Assessment: ${result.verdictHeadline}`,
    `Breakdown: Phishing ${result.subScores.phishing}/100 | Digital Arrest ${result.subScores.digital_arrest}/100 | Malicious App ${result.subScores.malicious_app}/100`,
    '',
    'Redacted Input Preview:',
    result.inputSummary.redactedPreview || '[Empty]',
    '',
    'Top Reasons:',
    ...(result.topReasons.length > 0
      ? result.topReasons.map((r) => `- [${r.id}] ${r.title}: ${r.explanation}`)
      : ['- No significant indicators found.']),
    '',
    'Recommended Actions:',
    ...result.recommendedActions.map((a) => `* ${a}`),
    '',
    'India Emergency Reporting: Call 1930 or visit https://cybercrime.gov.in',
    `Disclaimer: ${result.disclaimer}`,
  ];
  return lines.join('\n');
}
