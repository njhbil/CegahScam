// Surat laporan darurat dengan susunan surat resmi: judul di tengah, isi rata kanan-kiri,
// data dalam kolom bertitik dua, tanda tangan di kanan, foto bukti di halaman lampiran.

import { escapeHtml, printHtml } from "./reportDocument";
import type { ReportDetailRow } from "./reportDocument";

export type LetterOptions = {
  windowTitle: string;
  documentCode: string;
  title: string;
  subject: string;
  recipient: string;
  opening: string;
  reporter: ReportDetailRow[];
  incidentIntro: string;
  incident: ReportDetailRow[];
  chronology: string;
  request: string;
  closing: string;
  place: string;
  date: string;
  signer: string;
  attachment?: { dataUrl: string; name: string } | null;
};

const LETTER_CSS = `
  @page { size: A4; margin: 20mm 22mm 20mm 25mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body {
    font-family: "Times New Roman", Tinos, "Liberation Serif", serif;
    font-size: 12pt; line-height: 1.5; color: #111;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .doc { max-width: 163mm; margin: 0 auto; }
  @media screen { .doc { padding: 14mm 0; } body { padding: 0 6mm; } .attachment { margin-top: 28pt; padding-top: 16pt; border-top: 1pt dashed #bbb; } }
  p { margin: 0 0 8pt; orphans: 3; widows: 3; }

  .letterhead { display: flex; align-items: center; justify-content: space-between; gap: 12pt; padding-bottom: 7pt; border-bottom: 2.25pt double #1B2A3B; }
  .brand { display: flex; align-items: center; gap: 7pt; font-size: 15pt; font-weight: 700; color: #1B2A3B; }
  .brand img { width: 26pt; height: 26pt; object-fit: contain; }
  .brand-note { font-size: 10pt; color: #444; text-align: right; }

  h1 { margin: 16pt 0 2pt; font-size: 14pt; text-align: center; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3pt; }
  .number { text-align: center; margin-bottom: 16pt; }

  table { border-collapse: collapse; width: 100%; margin: 0 0 10pt; }
  td { vertical-align: top; padding: 1pt 0; }
  td.label { width: 44mm; }
  td.colon { width: 5mm; }
  td.value { overflow-wrap: anywhere; }
  table.indent { margin-left: 10mm; width: calc(100% - 10mm); }

  .recipient { margin: 10pt 0 12pt; }
  .recipient p { margin: 0; }
  .body-text { text-align: justify; text-indent: 10mm; hyphens: auto; }
  .chronology { text-align: justify; margin-left: 10mm; white-space: pre-line; hyphens: auto; }
  h2 { font-size: 12pt; margin: 10pt 0 5pt; break-after: avoid; }

  .signature { width: 70mm; margin: 18pt 0 0 auto; text-align: center; break-inside: avoid; }
  .signature p { margin: 0; }
  .signature .name { margin-top: 62pt; font-weight: 700; text-decoration: underline; text-underline-offset: 3pt; }

  .attachment { break-before: page; text-align: center; }
  .attachment h2 { text-align: center; text-transform: uppercase; margin: 0 0 12pt; }
  .attachment img { display: block; margin: 0 auto; width: auto; height: auto; max-width: 120mm; max-height: 160mm; border: 0.75pt solid #999; }
  .attachment figure { margin: 0; }
  .attachment figcaption { margin-top: 8pt; font-size: 10.5pt; overflow-wrap: anywhere; }
`;

const table = (rows: ReportDetailRow[], className = "") =>
  `<table${className ? ` class="${className}"` : ""}><tbody>${rows
    .filter((row) => row.value.trim().length > 0)
    .map(
      (row) =>
        `<tr><td class="label">${escapeHtml(row.label)}</td><td class="colon">:</td><td class="value">${escapeHtml(row.value)}</td></tr>`,
    )
    .join("")}</tbody></table>`;

export function renderLetter(options: LetterOptions): string {
  const { attachment } = options;

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${escapeHtml(options.windowTitle)}</title>
<style>${LETTER_CSS}</style>
</head>
<body>
  <main class="doc">
    <header class="letterhead">
      <div class="brand">
        <img src="${escapeHtml(`${window.location.origin}/logo2.png`)}" alt="" />
        <span>CegahScam</span>
      </div>
      <div class="brand-note">Platform Penanganan Penipuan dan Phishing</div>
    </header>

    <h1>${escapeHtml(options.title)}</h1>
    <p class="number">Nomor: ${escapeHtml(options.documentCode)}</p>

    ${table([
      { label: "Perihal", value: options.subject },
      { label: "Lampiran", value: attachment ? "1 (satu) foto bukti" : "-" },
    ])}

    <div class="recipient">
      <p>Kepada Yth.</p>
      <p><strong>${escapeHtml(options.recipient)}</strong></p>
      <p>di Tempat</p>
    </div>

    <p>Dengan hormat,</p>
    <p class="body-text">${escapeHtml(options.opening)}</p>
    ${table(options.reporter, "indent")}

    <p class="body-text">${escapeHtml(options.incidentIntro)}</p>
    ${table(options.incident, "indent")}

    <h2>Kronologi Kejadian</h2>
    <p class="chronology">${escapeHtml(options.chronology)}</p>

    <p class="body-text">${escapeHtml(options.request)}</p>
    <p class="body-text">${escapeHtml(options.closing)}</p>

    <div class="signature">
      <p>${escapeHtml([options.place, options.date].filter(Boolean).join(", "))}</p>
      <p>Hormat saya,</p>
      <p class="name">${escapeHtml(options.signer)}</p>
      <p>Pelapor</p>
    </div>

    ${
      attachment
        ? `<section class="attachment">
      <h2>Lampiran: Foto Bukti</h2>
      <figure>
        <img src="${escapeHtml(attachment.dataUrl)}" alt="Foto bukti yang dilampirkan pelapor" />
        <figcaption>${escapeHtml(attachment.name)}</figcaption>
      </figure>
    </section>`
        : ""
    }
  </main>
</body>
</html>`;
}

export function printLetter(options: LetterOptions): void {
  printHtml(renderLetter(options));
}
