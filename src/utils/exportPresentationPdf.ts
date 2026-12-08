import { jsPDF } from 'jspdf';
import {
  COUNTER_COMPARISON,
  DIGITAL_VS_ANALOG_COMPARISON,
  FOUR_BIT_TRUTH_TABLE,
  GENERATED_IMAGES,
  JOHNSON_TRUTH_TABLE,
  PresenterInfo,
} from '../data/presentationData';

type RGB = [number, number, number];

const C = {
  navy: [19, 32, 58] as RGB, // #13203A
  navyCard: [31, 48, 82] as RGB, // #1F3052
  navyDeep: [13, 23, 43] as RGB, // #0D172B
  cream: [244, 239, 231] as RGB, // #F4EFE7
  sand: [230, 224, 212] as RGB, // #E6E0D4
  sandLine: [212, 204, 185] as RGB, // #D4CCB9
  tealDark: [67, 184, 178] as RGB, // #43B8B2 (on dark bg)
  tealLight: [47, 158, 149] as RGB, // #2F9E95 (on cream bg)
  amber: [244, 166, 59] as RGB, // #F4A63B (on dark bg)
  ochre: [184, 107, 17] as RGB, // #B86B11 (on cream bg)
  white: [255, 255, 255] as RGB,
  slateLight: [226, 232, 240] as RGB,
  slateMuted: [148, 163, 184] as RGB,
  ink: [30, 41, 59] as RGB,
  inkMuted: [90, 83, 71] as RGB,
  sky: [56, 189, 248] as RGB,
  coral: [251, 146, 60] as RGB,
};

const PAGE_W = 210; // A4 Portrait mm
const PAGE_H = 297;
const M = 18; // Outer margin
const CW = PAGE_W - M * 2; // 174mm usable width
const TOTAL_PAGES = 11;

function setFill(doc: jsPDF, rgb: RGB) {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setStroke(doc: jsPDF, rgb: RGB) {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: RGB) {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

/** Sanitize Unicode characters unsupported by built-in PDF Helvetica/Courier fonts */
function safePdfText(input: string): string {
  return input
    .replace(/ₙ₋₁/g, '(n-1)')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/ᴺ/g, '^N')
    .replace(/Q̄/g, "Q'")
    .replace(/′/g, "'")
    .replace(/→/g, '->')
    .replace(/−/g, '-')
    .replace(/—/g, ' - ')
    .replace(/…/g, '...')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

function drawPageChrome(
  doc: jsPDF,
  pageNum: number,
  isDark: boolean,
  memberLine: string,
  includeFooter = true
) {
  setFill(doc, isDark ? C.navy : C.cream);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  if (includeFooter) {
    setStroke(doc, isDark ? [45, 62, 95] : C.sandLine);
    doc.setLineWidth(0.35);
    doc.line(M, PAGE_H - 16, PAGE_W - M, PAGE_H - 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    setText(doc, isDark ? C.slateMuted : C.inkMuted);
    doc.text(safePdfText(memberLine), M, PAGE_H - 9.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9.5);
    const numStr = `${String(pageNum).padStart(2, '0')} / ${TOTAL_PAGES}`;
    doc.text(numStr, PAGE_W - M, PAGE_H - 9.5, { align: 'right' });
  }
}

function drawSectionHeader(
  doc: jsPDF,
  kicker: string,
  title: string,
  isDark: boolean,
  yStart = 24
): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, isDark ? C.tealDark : C.tealLight);
  doc.text(safePdfText(kicker.toUpperCase()), M, yStart);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  setText(doc, isDark ? C.white : C.navy);
  const titleLines = doc.splitTextToSize(safePdfText(title), CW) as string[];
  doc.text(titleLines, M, yStart + 10.5);

  return yStart + 10.5 + titleLines.length * 10 + 4;
}

function drawBulletList(
  doc: jsPDF,
  items: { lead?: string; text: string }[],
  x: number,
  y: number,
  maxWidth: number,
  isDark: boolean,
  dotColor: RGB,
  fontSize = 13,
  lineHeight = 6.2,
  itemGap = 4.5
): number {
  let cursorY = y;
  for (const item of items) {
    setFill(doc, dotColor);
    doc.circle(x + 1.8, cursorY - 1.5, 1.3, 'F');

    const fullText = safePdfText(item.lead ? `${item.lead}: ${item.text}` : item.text);
    doc.setFont('helvetica', item.lead ? 'bold' : 'normal');
    doc.setFontSize(fontSize);

    if (item.lead) {
      // Draw wrapped text cleanly with bold lead-in on first line if it fits, or clean bold prefix
      const leadStr = safePdfText(`${item.lead}: `);
      const bodyStr = safePdfText(item.text);
      const lines = doc.splitTextToSize(leadStr + bodyStr, maxWidth - 7) as string[];

      lines.forEach((line, idx) => {
        if (idx === 0 && line.startsWith(leadStr)) {
          doc.setFont('helvetica', 'bold');
          setText(doc, isDark ? C.white : C.navy);
          doc.text(leadStr, x + 6.5, cursorY);
          const leadW = doc.getTextWidth(leadStr);
          doc.setFont('helvetica', 'normal');
          setText(doc, isDark ? C.slateLight : C.ink);
          doc.text(line.slice(leadStr.length), x + 6.5 + leadW, cursorY);
        } else if (idx === 0) {
          doc.setFont('helvetica', 'bold');
          setText(doc, isDark ? C.white : C.navy);
          doc.text(line, x + 6.5, cursorY);
        } else {
          doc.setFont('helvetica', 'normal');
          setText(doc, isDark ? C.slateLight : C.ink);
          doc.text(line, x + 6.5, cursorY);
        }
        cursorY += lineHeight;
      });
    } else {
      doc.setFont('helvetica', 'normal');
      setText(doc, isDark ? C.slateLight : C.ink);
      const lines = doc.splitTextToSize(fullText, maxWidth - 7) as string[];
      lines.forEach((line) => {
        doc.text(line, x + 6.5, cursorY);
        cursorY += lineHeight;
      });
    }
    cursorY += itemGap;
  }
  return cursorY;
}

async function fetchImageAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportPresentationPdf(presenter: PresenterInfo): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const memberNames = presenter.members
    .map((m) => m.name.trim())
    .filter(Boolean);
  const memberLine = memberNames.join('  ·  ') || 'Ring Counter Presentation Group';

  // Preload lab image for Slide 10 (gracefully skipped if unavailable)
  const labImageData = await fetchImageAsDataUrl(GENERATED_IMAGES.labOscilloscope);

  // =========================================================================
  // PAGE 1: MIDNIGHT NAVY COVER SLIDE
  // =========================================================================
  drawPageChrome(doc, 1, true, memberLine, false);

  // Top quiet metadata
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, C.slateMuted);
  doc.text(safePdfText(presenter.institution), M, 22);
  doc.setFont('courier', 'normal');
  doc.text(safePdfText(presenter.date), PAGE_W - M, 22, { align: 'right' });

  // Center Editorial Hero
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.tealDark);
  doc.text('DIGITAL & ANALOG ELECTRONICS', M, 78);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(48);
  setText(doc, C.white);
  doc.text('Ring Counter', M, 98);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(18);
  setText(doc, C.slateLight);
  doc.text('A shift register that circulates a single 1', M, 112);

  // Iconic 4 Amber FF blocks
  const ffStartY = 128;
  const ffBoxW = 34;
  const ffBoxH = 16;
  const ffGap = 12;
  ['FF0', 'FF1', 'FF2', 'FF3'].forEach((label, idx) => {
    const bx = M + idx * (ffBoxW + ffGap);
    setFill(doc, C.amber);
    doc.roundedRect(bx, ffStartY, ffBoxW, ffBoxH, 3.5, 3.5, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(13);
    setText(doc, C.navy);
    doc.text(label, bx + ffBoxW / 2, ffStartY + 10.2, { align: 'center' });

    if (idx < 3) {
      setStroke(doc, C.tealDark);
      doc.setLineWidth(0.9);
      const ax1 = bx + ffBoxW + 2.5;
      const ax2 = bx + ffBoxW + ffGap - 2.5;
      const ay = ffStartY + ffBoxH / 2;
      doc.line(ax1, ay, ax2, ay);
      doc.line(ax2 - 2.2, ay - 2, ax2, ay);
      doc.line(ax2 - 2.2, ay + 2, ax2, ay);
    }
  });

  // Presented By Elevated Navy Card
  const cardY = 172;
  setFill(doc, C.navyCard);
  doc.roundedRect(M, cardY, CW, 62, 5, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, C.amber);
  doc.text('PRESENTED BY', M + 10, cardY + 14);

  const colW = (CW - 20) / Math.max(1, presenter.members.length);
  presenter.members.forEach((member, idx) => {
    const mx = M + 10 + idx * colW;
    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    setText(doc, C.tealDark);
    doc.text(`0${idx + 1}`, mx, cardY + 27);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    setText(doc, C.white);
    const nameLines = doc.splitTextToSize(
      safePdfText(member.name || `Member ${idx + 1}`),
      colW - 6
    ) as string[];
    doc.text(nameLines, mx, cardY + 36);

    if (member.rollNumber.trim()) {
      doc.setFont('courier', 'normal');
      doc.setFontSize(9.5);
      setText(doc, C.slateMuted);
      doc.text(safePdfText(member.rollNumber), mx, cardY + 51);
    }
  });

  // Cover bottom strip
  setStroke(doc, [45, 62, 95]);
  doc.setLineWidth(0.35);
  doc.line(M, PAGE_H - 22, PAGE_W - M, PAGE_H - 22);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  setText(doc, C.slateMuted);
  doc.text(safePdfText(presenter.course), M, PAGE_H - 13);
  doc.setFont('courier', 'bold');
  setText(doc, C.slateLight);
  doc.text(`01 / ${TOTAL_PAGES}`, PAGE_W - M, PAGE_H - 13, { align: 'right' });

  // =========================================================================
  // PAGE 2: WARM CREAM — INTRODUCTION
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 2, false, memberLine);
  let y = drawSectionHeader(doc, 'Introduction', 'What is a ring counter?', false);

  y = drawBulletList(
    doc,
    [
      {
        lead: 'Synchronous Shift Register',
        text: 'A synchronous sequential counter built from a shift register connected in a closed loop.',
      },
      {
        lead: 'Circular Feedback',
        text: 'The output of the last flip-flop (Q(n-1)) feeds back directly to the serial input (D0) of the first flip-flop.',
      },
      {
        lead: 'One-Hot Self-Decoding',
        text: 'Only one flip-flop holds a logic 1 at a time, so each output pin directly indicates the count without an external decoder.',
      },
      {
        lead: 'Mod-N Counting',
        text: 'N flip-flops generate exactly N unique counting states, making it a Mod-N counter.',
      },
    ],
    M,
    y + 6,
    CW,
    false,
    C.navy,
    13.5,
    6.8,
    6
  );

  // 2x2 Formula Cards (Warm Sand)
  const formulaY = Math.max(y + 8, 160);
  const fCards = [
    { label: 'FEEDBACK EQUATION', value: 'D0 = Q(n-1)' },
    { label: 'VALID STATES (MODULUS)', value: 'N states' },
    { label: 'UNUSED STATES', value: '2^N - N' },
    { label: 'OUTPUT FREQUENCY', value: 'f_clk / N' },
  ];
  const fW = (CW - 8) / 2;
  const fH = 26;
  fCards.forEach((card, i) => {
    const cx = M + (i % 2) * (fW + 8);
    const cy = formulaY + Math.floor(i / 2) * (fH + 7);
    setFill(doc, C.sand);
    doc.roundedRect(cx, cy, fW, fH, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.inkMuted);
    doc.text(card.label, cx + 7, cy + 9);
    doc.setFont('courier', 'bold');
    doc.setFontSize(16);
    setText(doc, C.ochre);
    doc.text(card.value, cx + 7, cy + 20);
  });

  // Two Main Types Cards
  const typeY = formulaY + 66;
  const types = [
    {
      title: 'Straight Ring Counter',
      desc: 'Direct feedback (Q(n-1) -> D0) producing N unique one-hot states.',
    },
    {
      title: 'Johnson (Twisted) Counter',
      desc: "Inverted feedback (Q'(n-1) -> D0) doubling capacity to 2N states.",
    },
  ];
  types.forEach((t, i) => {
    const cx = M + i * (fW + 8);
    setFill(doc, C.sand);
    doc.roundedRect(cx, typeY, fW, 34, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    setText(doc, C.ochre);
    doc.text(t.title, cx + 7, typeY + 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(t.desc, fW - 14) as string[];
    doc.text(lines, cx + 7, typeY + 19);
  });

  // =========================================================================
  // PAGE 3: MIDNIGHT NAVY — 4-BIT RING COUNTER CIRCUIT DIAGRAM
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 3, true, memberLine);
  y = drawSectionHeader(doc, 'Working', '4-bit ring counter circuit', true);

  // Iconic Amber Flow Strip (PDF Page 3)
  const p3FlowY = y + 3;
  ['FF0', 'FF1', 'FF2', 'FF3'].forEach((ff, idx) => {
    const bx = M + idx * (ffBoxW + ffGap);
    setFill(doc, C.amber);
    doc.roundedRect(bx, p3FlowY, ffBoxW, 18, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    setText(doc, C.navy);
    doc.text(ff, bx + ffBoxW / 2, p3FlowY + 11.5, { align: 'center' });
    if (idx < 3) {
      setStroke(doc, C.tealDark);
      doc.setLineWidth(0.9);
      const ax1 = bx + ffBoxW + 2.5;
      const ax2 = bx + ffBoxW + ffGap - 2.5;
      const ay = p3FlowY + 9;
      doc.line(ax1, ay, ax2, ay);
      doc.line(ax2 - 2.2, ay - 2, ax2, ay);
      doc.line(ax2 - 2.2, ay + 2, ax2, ay);
    }
  });

  // Feedback Pill
  setFill(doc, C.navyCard);
  doc.roundedRect(M, p3FlowY + 24, 62, 10, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.tealDark);
  doc.text('<-  Q3 feeds back to D0', M + 31, p3FlowY + 30.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  setText(doc, C.slateLight);
  const p3Intro = doc.splitTextToSize(
    'D flip-flops share one common CLK. An ORI preset sets FF0 = 1 and FF1-FF3 = 0 to start, and each rising clock pulse shifts the 1 one stage to the right.',
    CW - 68
  ) as string[];
  doc.text(p3Intro, M + 68, p3FlowY + 28.5);

  // Detailed Vector D-Flip-Flop Block Diagram inside Clean White Panel
  const schY = p3FlowY + 46;
  const schH = 112;
  setFill(doc, C.white);
  doc.roundedRect(M, schY, CW, schH, 5, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setText(doc, C.navy);
  doc.text('4-BIT SYNCHRONOUS D-FLIP-FLOP RING COUNTER SCHEMATIC', M + 8, schY + 11);

  const stageX = [M + 14, M + 54, M + 94, M + 134];
  const boxW = 28;
  const boxH = 38;
  const boxY = schY + 36;

  // ORI Top Bus
  const oriY = schY + 22;
  setStroke(doc, C.ochre);
  doc.setLineWidth(0.7);
  doc.line(M + 8, oriY, stageX[3] + boxW / 2, oriY);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.ochre);
  doc.text('ORI (Active LOW)', M + 8, oriY - 2.5);

  // CLK Bottom Bus
  const clkY = boxY + boxH + 14;
  setStroke(doc, C.tealLight);
  doc.setLineWidth(0.75);
  doc.line(M + 8, clkY, stageX[3] + boxW / 2, clkY);
  setText(doc, C.tealLight);
  doc.text('CLK (Common Rising Edge)', M + 8, clkY + 5);

  // Feedback Wire Q3 -> D0
  const fbY = schY + schH - 10;
  setStroke(doc, C.ochre);
  doc.setLineWidth(0.9);
  doc.line(stageX[3] + boxW, boxY + 13, stageX[3] + boxW + 7, boxY + 13);
  doc.line(stageX[3] + boxW + 7, boxY + 13, stageX[3] + boxW + 7, fbY);
  doc.line(stageX[3] + boxW + 7, fbY, stageX[0] - 7, fbY);
  doc.line(stageX[0] - 7, fbY, stageX[0] - 7, boxY + 13);
  doc.line(stageX[0] - 7, boxY + 13, stageX[0], boxY + 13);
  // Arrowhead into D0
  doc.line(stageX[0] - 2.5, boxY + 11, stageX[0], boxY + 13);
  doc.line(stageX[0] - 2.5, boxY + 15, stageX[0], boxY + 13);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.ochre);
  doc.text('Direct Feedback Loop: Q3 -> D0', M + CW / 2, fbY - 2.2, { align: 'center' });

  // Draw 4 Flip-Flops
  stageX.forEach((sx, idx) => {
    // ORI vertical tap
    setStroke(doc, C.ochre);
    doc.setLineWidth(0.6);
    doc.line(sx + boxW / 2, oriY, sx + boxW / 2, boxY - 2);
    doc.circle(sx + boxW / 2, boxY - 1.2, 1.2, 'S');

    // CLK vertical tap
    setStroke(doc, C.tealLight);
    doc.setLineWidth(0.6);
    doc.line(sx + boxW / 2, clkY, sx + boxW / 2, boxY + boxH);

    // Flip-flop body
    setFill(doc, idx === 0 ? [254, 243, 199] : [248, 250, 252]);
    setStroke(doc, C.navy);
    doc.setLineWidth(0.75);
    doc.roundedRect(sx, boxY, boxW, boxH, 2.5, 2.5, 'FD');

    // Clock triangle
    doc.line(sx + boxW / 2 - 2.5, boxY + boxH, sx + boxW / 2, boxY + boxH - 4);
    doc.line(sx + boxW / 2 + 2.5, boxY + boxH, sx + boxW / 2, boxY + boxH - 4);

    // Labels inside FF
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, C.navy);
    doc.text(`FF${idx}`, sx + boxW / 2, boxY + 21, { align: 'center' });

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    setText(doc, C.ochre);
    doc.text(idx === 0 ? "PR0'" : `CLR${idx}'`, sx + boxW / 2, boxY + 6.5, { align: 'center' });

    setText(doc, C.ink);
    doc.text(`D${idx}`, sx + 2.5, boxY + 14.5);
    doc.text(`Q${idx}`, sx + boxW - 2.5, boxY + 14.5, { align: 'right' });

    // Inter-stage Q -> D wire
    if (idx < 3) {
      setStroke(doc, C.navy);
      doc.setLineWidth(0.75);
      const nextX = stageX[idx + 1];
      doc.line(sx + boxW, boxY + 13, nextX, boxY + 13);
      doc.line(nextX - 2.2, boxY + 11, nextX, boxY + 13);
      doc.line(nextX - 2.2, boxY + 15, nextX, boxY + 13);
    }
  });

  // Pin & Bus Summary Card
  const pinY = schY + schH + 10;
  setFill(doc, C.navyCard);
  doc.roundedRect(M, pinY, CW, 42, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.amber);
  doc.text('Pin & Bus Summary', M + 8, pinY + 11);
  drawBulletList(
    doc,
    [
      {
        lead: 'CLK Bus',
        text: 'Common synchronous rising-edge clock shared by FF0 through FF3 simultaneously.',
      },
      {
        lead: 'ORI Line',
        text: "Active-LOW preset pulls PR0' = 0 (Q0 = 1) and CLR1'-CLR3' = 0 (Q1-Q3 = 0) at startup.",
      },
    ],
    M + 8,
    pinY + 20,
    CW - 16,
    true,
    C.tealDark,
    10.5,
    5,
    3
  );

  // =========================================================================
  // PAGE 4: WARM CREAM — WORKING PRINCIPLE & CIRCULATION CYCLE
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 4, false, memberLine);
  y = drawSectionHeader(doc, 'Working Principle', 'How the single 1 circulates', false);

  // Vector Circular Ring Topology inside Sand Panel
  const ringPanelY = y + 2;
  const ringPanelH = 88;
  setFill(doc, C.sand);
  doc.roundedRect(M, ringPanelY, CW, ringPanelH, 5, 5, 'F');

  const cxRing = M + CW / 2;
  const cyRing = ringPanelY + ringPanelH / 2;
  const rad = 28;

  // Connecting ring circle
  setStroke(doc, C.navy);
  doc.setLineWidth(0.8);
  doc.circle(cxRing, cyRing, rad, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.inkMuted);
  doc.text('4-BIT RING', cxRing, cyRing - 1.5, { align: 'center' });
  doc.setFont('courier', 'bold');
  doc.setFontSize(10.5);
  setText(doc, C.ochre);
  doc.text('State: 1000', cxRing, cyRing + 4.5, { align: 'center' });

  const nodes = [
    { label: 'Q0 = 1', angle: -Math.PI / 2, active: true },
    { label: 'Q1 = 0', angle: 0, active: false },
    { label: 'Q2 = 0', angle: Math.PI / 2, active: false },
    { label: 'Q3 = 0', angle: Math.PI, active: false },
  ];
  nodes.forEach((n) => {
    const nx = cxRing + Math.cos(n.angle) * rad;
    const ny = cyRing + Math.sin(n.angle) * rad;
    setFill(doc, n.active ? C.amber : C.navy);
    doc.circle(nx, ny, 11.5, 'F');
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    setText(doc, n.active ? C.navy : C.white);
    doc.text(n.label, nx, ny + 2.5, { align: 'center' });
  });

  // 4 Step-by-Step Cards
  const stepsY = ringPanelY + ringPanelH + 8;
  const stepItems = [
    {
      step: 'PULSE 0 · INITIALIZATION (ORI = LOW)',
      state: '1 0 0 0',
      desc: 'ORI asynchronously presets FF0 to 1 and clears FF1, FF2, FF3 to 0, loading the starting seed bit.',
    },
    {
      step: 'PULSE 1 · FIRST RISING CLOCK EDGE',
      state: '0 1 0 0',
      desc: 'Q0 (1) shifts into FF1 while Q3 (0) feeds back into FF0. Output Q1 becomes HIGH.',
    },
    {
      step: 'PULSE 2 & 3 · CONTINUOUS SHIFTING',
      state: '0 0 1 0  ->  0 0 0 1',
      desc: 'Each rising clock shifts the single HIGH bit across Q2 and Q3 with zero decoding glitches.',
    },
    {
      step: 'PULSE 4 · RING FEEDBACK REPEATS',
      state: '1 0 0 0  (Repeats)',
      desc: 'Q3 (1) loops back to D0 on the 4th clock pulse, restarting the Mod-4 counting cycle.',
    },
  ];
  let sy = stepsY;
  stepItems.forEach((s) => {
    setFill(doc, C.sand);
    doc.roundedRect(M, sy, CW, 24, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.tealLight);
    doc.text(s.step, M + 7, sy + 7.5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    setText(doc, C.ochre);
    doc.text(s.state, M + CW - 7, sy + 7.5, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(s.desc, CW - 14) as string[];
    doc.text(lines, M + 7, sy + 14.5);
    sy += 27.5;
  });

  // =========================================================================
  // PAGE 5: MIDNIGHT NAVY — STATE TABLE & STATE TRANSITION DIAGRAM
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 5, true, memberLine);
  y = drawSectionHeader(doc, 'Working', 'State table: the 1 moves round', true);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  setText(doc, C.slateLight);
  doc.text(
    'Every rising clock edge shifts the single 1 one stage right. After 4 pulses, the pattern repeats.',
    M,
    y + 2
  );

  // Crisp State Table
  const tblY = y + 10;
  const cols = [
    { label: 'Clock Pulse', w: 34 },
    { label: 'ORI', w: 24 },
    { label: 'Q0', w: 16 },
    { label: 'Q1', w: 16 },
    { label: 'Q2', w: 16 },
    { label: 'Q3', w: 16 },
    { label: 'Active Output', w: 32 },
    { label: 'Phase', w: 20 },
  ];

  // Header row
  setFill(doc, C.navyDeep);
  doc.roundedRect(M, tblY, CW, 12, 2.5, 2.5, 'F');
  let tx = M;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.amber);
  cols.forEach((col, i) => {
    const align = i >= 2 && i <= 5 ? 'center' : 'left';
    const textX = align === 'center' ? tx + col.w / 2 : tx + 3;
    doc.text(col.label, textX, tblY + 7.8, { align });
    tx += col.w;
  });

  // Data rows
  let ry = tblY + 12;
  FOUR_BIT_TRUTH_TABLE.forEach((row, rIdx) => {
    setFill(doc, rIdx % 2 === 0 ? C.navyCard : [25, 40, 69]);
    doc.rect(M, ry, CW, 13, 'F');
    setStroke(doc, [45, 62, 95]);
    doc.setLineWidth(0.25);
    doc.line(M, ry + 13, M + CW, ry + 13);

    tx = M;
    const rowVals = [
      row.pulse === 0 ? '0 (preset)' : row.pulse === 4 ? '4 (repeats)' : `${row.pulse}`,
      row.ori,
      `${row.bits[0]}`,
      `${row.bits[1]}`,
      `${row.bits[2]}`,
      `${row.bits[3]}`,
      row.active,
      safePdfText(row.phase),
    ];

    rowVals.forEach((val, i) => {
      const isBit = i >= 2 && i <= 5;
      const isOne = isBit && val === '1';
      doc.setFont(isBit || i === 0 ? 'courier' : 'helvetica', isOne ? 'bold' : 'normal');
      doc.setFontSize(isOne ? 12 : 10);
      setText(doc, isOne ? C.amber : isBit ? C.slateMuted : C.white);
      const align = isBit ? 'center' : 'left';
      const textX = align === 'center' ? tx + cols[i].w / 2 : tx + 3;
      doc.text(val, textX, ry + 8.3, { align });
      tx += cols[i].w;
    });
    ry += 13;
  });

  // State Transition Diagram Card
  const stdY = ry + 12;
  const stdH = 104;
  setFill(doc, C.navyCard);
  doc.roundedRect(M, stdY, CW, stdH, 5, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.tealDark);
  doc.text('Circular State Transition Diagram (Mod-4)', M + 9, stdY + 12);

  const sCx = M + CW / 2;
  const sCy = stdY + 58;
  const sR = 30;
  setStroke(doc, C.tealDark);
  doc.setLineWidth(0.8);
  doc.circle(sCx, sCy, sR, 'S');

  const states = [
    { code: '1000', sub: 'T0', x: sCx, y: sCy - sR },
    { code: '0100', sub: 'T1', x: sCx + sR, y: sCy },
    { code: '0010', sub: 'T2', x: sCx, y: sCy + sR },
    { code: '0001', sub: 'T3', x: sCx - sR, y: sCy },
  ];
  states.forEach((st, i) => {
    setFill(doc, i === 0 ? C.amber : C.navyDeep);
    setStroke(doc, C.amber);
    doc.setLineWidth(0.6);
    doc.circle(st.x, st.y, 11.5, 'FD');
    doc.setFont('courier', 'bold');
    doc.setFontSize(9.5);
    setText(doc, i === 0 ? C.navy : C.white);
    doc.text(st.code, st.x, st.y + 1, { align: 'center' });
    doc.setFontSize(7.5);
    setText(doc, i === 0 ? C.navy : C.tealDark);
    doc.text(st.sub, st.x, st.y + 6, { align: 'center' });
  });

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.slateLight);
  doc.text('Valid = 4', sCx, sCy - 1.5, { align: 'center' });
  setText(doc, C.amber);
  doc.text('Unused = 12', sCx, sCy + 4.5, { align: 'center' });

  // =========================================================================
  // PAGE 6: WARM CREAM — TIMING WAVEFORMS & FREQUENCY DIVISION
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 6, false, memberLine);
  y = drawSectionHeader(doc, 'Signal Timing', 'Timing waveforms & frequency division', false);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text(
    'Each output divides the clock by N with period T_out = N * T_clk and 90° phase shift between adjacent outputs.',
    M,
    y + 2
  );

  // Oscilloscope Dark Panel
  const oscY = y + 10;
  const oscH = 126;
  setFill(doc, C.navy);
  doc.roundedRect(M, oscY, CW, oscH, 5, 5, 'F');

  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.tealDark);
  doc.text('OSCILLOSCOPE TIMING VIEW · 4-BIT STRAIGHT RING COUNTER (MOD-4)', M + 8, oscY + 10);

  const waveX0 = M + 26;
  const waveW = CW - 34;
  const periods = 5;
  const stepW = waveW / periods;

  // Vertical rising-edge guide lines
  setStroke(doc, [45, 62, 95]);
  doc.setLineWidth(0.3);
  for (let p = 0; p <= periods; p++) {
    const gx = waveX0 + p * stepW;
    doc.line(gx, oscY + 15, gx, oscY + oscH - 12);
    if (p < periods) {
      doc.setFont('courier', 'normal');
      doc.setFontSize(8);
      setText(doc, C.slateMuted);
      doc.text(`T${p}`, gx + stepW / 2, oscY + oscH - 5, { align: 'center' });
    }
  }

  const drawDigitalRow = (
    label: string,
    rowIdx: number,
    color: RGB,
    highSegments: number[]
  ) => {
    const baseY = oscY + 26 + rowIdx * 20;
    const highY = baseY - 9;

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    setText(doc, color);
    doc.text(label, M + 8, baseY - 2);

    setStroke(doc, color);
    doc.setLineWidth(0.95);

    if (label === 'CLK') {
      // 5 clock cycles
      for (let p = 0; p < periods; p++) {
        const x1 = waveX0 + p * stepW;
        const xMid = x1 + stepW * 0.5;
        const x2 = x1 + stepW;
        doc.line(x1, baseY, x1, highY);
        doc.line(x1, highY, xMid, highY);
        doc.line(xMid, highY, xMid, baseY);
        doc.line(xMid, baseY, x2, baseY);
      }
      return;
    }

    let prevHigh = false;
    for (let p = 0; p < periods; p++) {
      const isHigh = highSegments.includes(p);
      const x1 = waveX0 + p * stepW;
      const x2 = x1 + stepW;
      const curY = isHigh ? highY : baseY;
      if (p > 0 && isHigh !== prevHigh) {
        doc.line(x1, prevHigh ? highY : baseY, x1, curY);
      } else if (p === 0 && isHigh) {
        doc.line(x1, baseY, x1, highY);
      }
      doc.line(x1, curY, x2, curY);
      prevHigh = isHigh;
    }
  };

  drawDigitalRow('CLK', 0, C.slateLight, []);
  drawDigitalRow('Q0', 1, C.amber, [0, 4]);
  drawDigitalRow('Q1', 2, C.tealDark, [1]);
  drawDigitalRow('Q2', 3, C.sky, [2]);
  drawDigitalRow('Q3', 4, C.coral, [3]);

  // Waveform Observation Cards
  const obsY = oscY + oscH + 10;
  const obsCards = [
    {
      title: 'Straight Ring (25% Duty Cycle)',
      body: 'Each output (Q0-Q3) stays HIGH for 1 clock cycle and LOW for 3 cycles. Output frequency is f_out = f_clk / 4 with 90° phase shift.',
    },
    {
      title: 'Johnson Mode (50% Duty Cycle)',
      body: 'Twisted feedback doubles the period to 8 * T_clk (f_out = f_clk / 8), producing symmetric 50% square waves ideal for phase generators.',
    },
  ];
  obsCards.forEach((card, i) => {
    const cy = obsY + i * 32;
    setFill(doc, C.sand);
    doc.roundedRect(M, cy, CW, 27, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, C.ochre);
    doc.text(card.title, M + 8, cy + 9.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(card.body, CW - 16) as string[];
    doc.text(lines, M + 8, cy + 17);
  });

  // =========================================================================
  // PAGE 7: MIDNIGHT NAVY — RING VS JOHNSON COUNTER (Ref PDF Page 5)
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 7, true, memberLine);
  y = drawSectionHeader(doc, 'Comparison', 'Ring vs Johnson counter', true);

  // Two Signature Navy Cards with Amber Headings
  const halfW = (CW - 8) / 2;
  const cCardY = y + 2;
  const cCardH = 60;

  setFill(doc, C.navyCard);
  doc.roundedRect(M, cCardY, halfW, cCardH, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setText(doc, C.amber);
  doc.text('Ring counter', M + 8, cCardY + 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  setText(doc, C.slateLight);
  const rcText = doc.splitTextToSize(
    'Feedback from Q of the last flip-flop. N flip-flops give N states. Output is one-hot: 1000, 0100, 0010, 0001.',
    halfW - 16
  ) as string[];
  doc.text(rcText, M + 8, cCardY + 23);

  setFill(doc, C.navyCard);
  doc.roundedRect(M + halfW + 8, cCardY, halfW, cCardH, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setText(doc, C.amber);
  doc.text('Johnson counter', M + halfW + 16, cCardY + 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  setText(doc, C.slateLight);
  const jcText = doc.splitTextToSize(
    "Feedback from Q' (inverted) of the last flip-flop. N flip-flops give 2N states. Also called a twisted ring counter.",
    halfW - 16
  ) as string[];
  doc.text(jcText, M + halfW + 16, cCardY + 23);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.tealDark);
  const jSeq = doc.splitTextToSize(
    JOHNSON_TRUTH_TABLE.map((r) => r.bits.join('')).join(' -> '),
    halfW - 16
  ) as string[];
  doc.text(jSeq, M + halfW + 16, cCardY + 47);

  // Full 7-Row Comparison Table
  const compY = cCardY + cCardH + 10;
  const compCols = [
    { label: 'Parameter', w: 46 },
    { label: 'Straight Ring', w: 44 },
    { label: 'Johnson', w: 44 },
    { label: 'Binary', w: 40 },
  ];
  setFill(doc, C.navyDeep);
  doc.roundedRect(M, compY, CW, 12, 2.5, 2.5, 'F');
  tx = M;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.amber);
  compCols.forEach((col) => {
    doc.text(col.label, tx + 3, compY + 7.8);
    tx += col.w;
  });

  ry = compY + 12;
  COUNTER_COMPARISON.forEach((row, idx) => {
    setFill(doc, idx % 2 === 0 ? C.navyCard : [25, 40, 69]);
    doc.rect(M, ry, CW, 14.5, 'F');
    setStroke(doc, [45, 62, 95]);
    doc.setLineWidth(0.25);
    doc.line(M, ry + 14.5, M + CW, ry + 14.5);

    tx = M;
    const vals = [row.parameter, row.straight, row.johnson, row.binary];
    vals.forEach((v, i) => {
      doc.setFont(i === 0 ? 'helvetica' : 'courier', i === 0 ? 'bold' : 'normal');
      doc.setFontSize(i === 0 ? 9.5 : 8.8);
      setText(
        doc,
        i === 0 ? C.white : i === 1 ? C.tealDark : i === 2 ? C.amber : C.slateLight
      );
      const lines = doc.splitTextToSize(safePdfText(v), compCols[i].w - 5) as string[];
      doc.text(lines, tx + 3, ry + 6.5);
      tx += compCols[i].w;
    });
    ry += 14.5;
  });

  // =========================================================================
  // PAGE 8: WARM CREAM — DIGITAL RING COUNTER VS ANALOG RING OSCILLATOR
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 8, false, memberLine);
  y = drawSectionHeader(
    doc,
    'Digital & Analog Electronics',
    'Digital Ring Counter vs. Analog Ring Oscillator',
    false
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  const daIntro = doc.splitTextToSize(
    'A Ring Counter is strictly a digital sequential circuit using clocked flip-flops. Its analog counterpart is the Analog Ring Oscillator — an odd number of inverter stages in a closed feedback loop that self-oscillates continuously.',
    CW
  ) as string[];
  doc.text(daIntro, M, y + 1);

  // Vector 3-Stage Ring Oscillator Panel
  const oscPanelY = y + 20;
  const oscPanelH = 68;
  setFill(doc, C.sand);
  doc.roundedRect(M, oscPanelY, CW, oscPanelH, 5, 5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, C.ochre);
  doc.text('3-Stage Analog Ring Oscillator', M + 8, oscPanelY + 11);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  setText(doc, C.navy);
  doc.text('f = 1 / (2 * N * t_pd)', M + CW - 8, oscPanelY + 11, { align: 'right' });

  // Draw 3 Inverters (INV1, INV2, INV3)
  const invXs = [M + 26, M + 74, M + 122];
  const invMidY = oscPanelY + 34;

  // Feedback loop dashed-like line
  setStroke(doc, C.ochre);
  doc.setLineWidth(0.9);
  doc.line(invXs[2] + 27, invMidY, M + CW - 14, invMidY);
  doc.line(M + CW - 14, invMidY, M + CW - 14, oscPanelY + 56);
  doc.line(M + CW - 14, oscPanelY + 56, M + 14, oscPanelY + 56);
  doc.line(M + 14, oscPanelY + 56, M + 14, invMidY);
  doc.line(M + 14, invMidY, invXs[0], invMidY);

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.navy);
  doc.text(
    'Continuous Self-Oscillation Feedback Loop (Odd Number of Inverters)',
    M + CW / 2,
    oscPanelY + 62.5,
    { align: 'center' }
  );

  invXs.forEach((ix, i) => {
    // Triangle body
    setFill(doc, C.navy);
    setStroke(doc, C.navy);
    doc.triangle(ix, invMidY - 10, ix, invMidY + 10, ix + 20, invMidY, 'FD');
    // Bubble
    setFill(doc, C.amber);
    doc.circle(ix + 22.5, invMidY, 2.5, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(7.5);
    setText(doc, C.white);
    doc.text(`INV${i + 1}`, ix + 2.5, invMidY + 2.5);

    if (i < 2) {
      setStroke(doc, C.navy);
      doc.setLineWidth(0.8);
      doc.line(ix + 25, invMidY, invXs[i + 1], invMidY);
    }
  });

  // Solid Navy-Header Comparison Table (Ref PDF Page 4 style)
  const daTblY = oscPanelY + oscPanelH + 10;
  const daCols = [
    { label: 'Parameter', w: 42 },
    { label: 'Digital Ring Counter', w: 66 },
    { label: 'Analog Ring Oscillator', w: 66 },
  ];
  setFill(doc, C.navy);
  doc.roundedRect(M, daTblY, CW, 12, 2.5, 2.5, 'F');
  tx = M;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.white);
  daCols.forEach((col) => {
    doc.text(col.label, tx + 3.5, daTblY + 7.8);
    tx += col.w;
  });

  ry = daTblY + 12;
  DIGITAL_VS_ANALOG_COMPARISON.forEach((row) => {
    setFill(doc, C.cream);
    doc.rect(M, ry, CW, 18, 'F');
    setStroke(doc, C.sandLine);
    doc.setLineWidth(0.35);
    doc.rect(M, ry, CW, 18, 'S');

    tx = M;
    [row.parameter, row.digital, row.analog].forEach((val, i) => {
      doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
      doc.setFontSize(9.8);
      setText(doc, i === 0 ? C.ochre : C.navy);
      const lines = doc.splitTextToSize(safePdfText(val), daCols[i].w - 6) as string[];
      doc.text(lines, tx + 3.5, ry + 7.2);
      tx += daCols[i].w;
    });
    ry += 18;
  });

  // =========================================================================
  // PAGE 9: MIDNIGHT NAVY — ADVANTAGES & LIMITATIONS (LARGE & BOLD)
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 9, true, memberLine);
  y = drawSectionHeader(doc, 'Trade-Offs', 'Advantages & limitations', true);

  // Advantages Card
  const advY = y + 4;
  setFill(doc, C.navyCard);
  doc.roundedRect(M, advY, CW, 88, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  setText(doc, C.tealDark);
  doc.text('Advantages', M + 10, advY + 14);
  drawBulletList(
    doc,
    [
      {
        lead: 'Very Simple Design',
        text: 'Easy to design and build using standard D or JK flip-flops.',
      },
      {
        lead: 'No Decoder Needed',
        text: 'One-hot output directly represents each count state.',
      },
      {
        lead: 'Fast & Glitch-Free Outputs',
        text: 'Minimal gate delay supports high operating clock speeds.',
      },
      {
        lead: 'Ideal for Timing & Control',
        text: 'Produces clean, sequential control and enable signals.',
      },
    ],
    M + 10,
    advY + 26,
    CW - 20,
    true,
    C.tealDark,
    12.5,
    6,
    3.5
  );

  // Limitations Card
  const limY = advY + 96;
  setFill(doc, C.navyCard);
  doc.roundedRect(M, limY, CW, 92, 5, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  setText(doc, C.amber);
  doc.text('Limitations', M + 10, limY + 14);
  drawBulletList(
    doc,
    [
      {
        lead: 'More Flip-Flops Required',
        text: 'Uses N flip-flops for only N states (higher hardware cost).',
      },
      {
        lead: 'Low State Efficiency',
        text: 'Leaves 2^N - N unused states (12 unused in a 4-bit ring).',
      },
      {
        lead: 'Needs Initial Preset (ORI)',
        text: 'Must be initialized to 1000 before clocking starts.',
      },
      {
        lead: 'Lock-Out Risk',
        text: 'Noise forcing 0000 or 1010 stops valid counting without recovery.',
      },
    ],
    M + 10,
    limY + 26,
    CW - 20,
    true,
    C.amber,
    12.5,
    6,
    3.5
  );

  // Self-Correcting NOR Fix Bar
  const fixY = limY + 99;
  setFill(doc, C.navyDeep);
  doc.roundedRect(M, fixY, CW, 24, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, C.amber);
  doc.text('Self-Correcting Fix:', M + 8, fixY + 10);
  doc.setFont('helvetica', 'normal');
  setText(doc, C.slateLight);
  const fixLines = doc.splitTextToSize(
    "Connect a NOR gate D0 = (Q0 + Q1 + Q2)' so the counter automatically recovers from 0000 Lock-Out.",
    CW - 16
  ) as string[];
  doc.text(fixLines, M + 8, fixY + 17.5);

  // =========================================================================
  // PAGE 10: WARM CREAM — APPLICATIONS (Ref PDF Page 6 Sand Cards + Lab Photo)
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 10, false, memberLine);
  y = drawSectionHeader(doc, 'Applications', 'Real-world uses', false);

  const appCards = [
    {
      title: 'Timing & Control Signals',
      body: 'Digital clocks, divide-by-N frequency dividers (f_clk / N), and sequential digital CPU control units.',
    },
    {
      title: 'Sequence Generators',
      body: 'Traffic light controllers (Red -> Yellow -> Green) and automated LED chaser displays using IC CD4017.',
    },
    {
      title: 'Stepper Motor Control',
      body: 'Energizes 4 stator coils (A -> B -> C -> D) sequentially without requiring a microcontroller.',
    },
    {
      title: 'Analog TDM & Oscillators',
      body: 'Drives CMOS analog switches (CD4066) for Time-Division Multiplexing, SAR ADCs, and on-chip ring oscillators.',
    },
  ];
  const appY = y + 4;
  const appH = 44;
  appCards.forEach((card, i) => {
    const cx = M + (i % 2) * (halfW + 8);
    const cy = appY + Math.floor(i / 2) * (appH + 8);
    setFill(doc, C.sand);
    doc.roundedRect(cx, cy, halfW, appH, 5, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13.5);
    setText(doc, C.ochre);
    doc.text(card.title, cx + 8, cy + 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(safePdfText(card.body), halfW - 16) as string[];
    doc.text(lines, cx + 8, cy + 23);
  });

  // Lab Oscilloscope Photo Frame
  const imgY = appY + 106;
  const imgBoxH = 98;
  setFill(doc, C.sand);
  doc.roundedRect(M, imgY, CW, imgBoxH, 5, 5, 'F');
  if (labImageData) {
    try {
      doc.addImage(labImageData, 'JPEG', M + 3, imgY + 3, CW - 6, imgBoxH - 15);
    } catch {
      // Fallback caption-only frame
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.inkMuted);
  doc.text(
    'Fig. 10.1: 4-phase ring counter oscilloscope waveforms driving a stepper motor testbench.',
    M + 7,
    imgY + imgBoxH - 4.5
  );

  // =========================================================================
  // PAGE 11: MIDNIGHT NAVY — SUMMARY & THANK YOU (Ref PDF Page 7 Exact)
  // =========================================================================
  doc.addPage();
  drawPageChrome(doc, 11, true, memberLine);
  y = drawSectionHeader(doc, 'Summary', 'Key takeaways', true);

  y = drawBulletList(
    doc,
    [
      {
        text: 'A ring counter is a shift register with its last output fed back to its first input.',
      },
      {
        text: 'A single 1 circulates around the loop, giving N states from N flip-flops (and 2N states in a Johnson counter).',
      },
      {
        text: 'Simple, fast, and decoder-free for timing, sequence generation, and control, though less flip-flop efficient than a binary counter.',
      },
    ],
    M,
    y + 8,
    CW,
    true,
    C.tealDark,
    14.5,
    7.2,
    7
  );

  // 2x2 Formula Recap Cards
  const recapY = Math.max(y + 10, 142);
  const recapCards = [
    { label: 'MODULUS (STATES)', value: 'N / 2N' },
    { label: 'UNUSED STATES', value: '2^N - N' },
    { label: 'OUTPUT FREQUENCY', value: 'f_clk / N' },
    { label: 'DUTY CYCLE', value: '1 / N' },
  ];
  recapCards.forEach((rc, i) => {
    const cx = M + (i % 2) * (halfW + 8);
    const cy = recapY + Math.floor(i / 2) * 32;
    setFill(doc, C.navyCard);
    doc.roundedRect(cx, cy, halfW, 26, 4.5, 4.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.slateMuted);
    doc.text(rc.label, cx + 8, cy + 9.5);
    doc.setFont('courier', 'bold');
    doc.setFontSize(17);
    setText(doc, C.amber);
    doc.text(rc.value, cx + 8, cy + 20.5);
  });

  // Signature Warm Amber Thank You Closing
  const tyY = 232;
  setStroke(doc, [45, 62, 95]);
  doc.setLineWidth(0.35);
  doc.line(M, tyY - 8, PAGE_W - M, tyY - 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  setText(doc, C.amber);
  doc.text('Thank you', M, tyY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  setText(doc, C.slateLight);
  doc.text(safePdfText(memberLine), M, tyY + 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  setText(doc, C.slateMuted);
  doc.text(safePdfText(`${presenter.course}  ·  ${presenter.institution}`), M, tyY + 33);

  doc.save('Ring_Counter_Presentation.pdf');
}
