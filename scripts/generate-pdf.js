const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const mdPath = path.join(rootDir, 'docs', 'ebook-ai-agent-skill-engineering.md');
const htmlPath = path.join(rootDir, 'docs', 'ebook-ai-agent-skill-engineering.html');
const pdfPath = path.join(rootDir, 'The-AI-Agent-Skill-Engineering-Handbook.pdf');
const legacyPdfPath = path.join(rootDir, 'ebook-ai-agent-skill-engineering.pdf');

console.log('📖 Reading Markdown source from:', mdPath);
const mdContent = fs.readFileSync(mdPath, 'utf8');

// Basic markdown parser with full support for tables, code blocks, alerts, and formatting
function parseMarkdown(md) {
  let html = md;

  // Escape raw HTML entities in code blocks first
  const codeBlocks = [];
  html = html.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const placeholder = `___CODE_BLOCK_${codeBlocks.length}___`;
    const escapedCode = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    codeBlocks.push({ lang: lang || 'text', code: escapedCode });
    return placeholder;
  });

  // Inline code
  const inlineCodes = [];
  html = html.replace(/`([^`]+)`/g, (match, code) => {
    const placeholder = `___INLINE_CODE_${inlineCodes.length}___`;
    const escaped = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    inlineCodes.push(escaped);
    return placeholder;
  });

  // Alerts
  html = html.replace(/> \[!(NOTE|IMPORTANT|TIP|WARNING|CAUTION)\]\n([\s\S]*?)(?=\n\n|$)/g, (match, type, content) => {
    const cleanContent = content.replace(/^>\s?/gm, '').trim();
    return `<div class="alert alert-${type.toLowerCase()}">
      <div class="alert-title">${type}</div>
      <div class="alert-body">${cleanContent}</div>
    </div>`;
  });

  // Blockquotes
  html = html.replace(/^>\s?(.*)$/gm, '<blockquote>$1</blockquote>');

  // Headings
  html = html.replace(/^# (.*?)$/gm, (m, title) => {
    if (title.includes('The AI Agent Skill Engineering Handbook')) {
      return `<h1 class="book-main-title">${title}</h1>`;
    }
    return `<h1 class="chapter-title">${title}</h1>`;
  });
  html = html.replace(/^## (.*?)$/gm, '<h2 class="section-title">$1</h2>');
  html = html.replace(/^### (.*?)$/gm, '<h3 class="subsection-title">$1</h3>');
  html = html.replace(/^#### (.*?)$/gm, '<h4 class="subsubsection-title">$1</h4>');

  // Tables
  html = html.replace(/\n(\|.+?\|\n\|[-:| ]+\|\n(?:\|.+?\|\n?)+)/g, (match, tableText) => {
    const lines = tableText.trim().split('\n');
    if (lines.length < 2) return match;
    const headerCols = lines[0].split('|').filter((c, i, a) => i > 0 && i < a.length - 1).map(c => c.trim());
    let tableHtml = '<div class="table-container"><table><thead><tr>';
    headerCols.forEach(col => {
      tableHtml += `<th>${col}</th>`;
    });
    tableHtml += '</tr></thead><tbody>';

    for (let i = 2; i < lines.length; i++) {
      const rowCols = lines[i].split('|').filter((c, i, a) => i > 0 && i < a.length - 1).map(c => c.trim());
      tableHtml += '<tr>';
      rowCols.forEach(col => {
        tableHtml += `<td>${col}</td>`;
      });
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table></div>';
    return '\n' + tableHtml + '\n';
  });

  // Unordered lists
  html = html.replace(/^[\*\-]\s+(.*)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>');

  // Ordered lists
  html = html.replace(/^\d+\.\s+(.*)$/gm, '<li class="ol-item">$1</li>');
  html = html.replace(/(<li class="ol-item">.*<\/li>\n?)+/g, '<ol>$&</ol>');

  // Horizontal rules (Clean subtle section dividers, NOT forced page breaks)
  html = html.replace(/^---$/gm, '<hr class="section-divider" />');

  // Bold & Italic
  html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Paragraphs
  html = html.split('\n\n').map(para => {
    para = para.trim();
    if (!para) return '';
    if (para.startsWith('<h') || para.startsWith('<div') || para.startsWith('<table') ||
        para.startsWith('<ul') || para.startsWith('<ol') || para.startsWith('<hr') ||
        para.startsWith('<blockquote') || para.startsWith('___CODE_BLOCK_')) {
      return para;
    }
    return `<p>${para}</p>`;
  }).join('\n\n');

  // Restore inline codes
  inlineCodes.forEach((code, i) => {
    html = html.replace(`___INLINE_CODE_${i}___`, `<code>${code}</code>`);
  });

  // Restore code blocks
  codeBlocks.forEach((block, i) => {
    const codeTag = `<div class="code-container"><div class="code-header"><span class="code-lang">${block.lang.toUpperCase()}</span></div><pre><code class="language-${block.lang}">${block.code}</code></pre></div>`;
    html = html.replace(`___CODE_BLOCK_${i}___`, codeTag);
  });

  return html;
}

const parsedBody = parseMarkdown(mdContent);

const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>The AI Agent Skill Engineering Handbook</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@300;400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 20mm 18mm 20mm 18mm;
      @bottom-right {
        content: counter(page);
        font-family: 'Inter', sans-serif;
        font-size: 9pt;
        color: #64748b;
      }
      @bottom-left {
        content: "The AI Agent Skill Engineering Handbook • Adesina Mark Omoniyi";
        font-family: 'Inter', sans-serif;
        font-size: 8pt;
        color: #94a3b8;
      }
    }

    @page:first {
      margin: 0;
      @bottom-right { content: normal; }
      @bottom-left { content: normal; }
    }

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 10pt;
      line-height: 1.65;
      color: #1e293b;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }

    /* Cover Page */
    .cover-page {
      height: 245mm;
      max-height: 245mm;
      background: linear-gradient(135deg, #090d16 0%, #0f172a 40%, #1e1b4b 100%);
      color: #ffffff;
      padding: 35mm 24mm 24mm 24mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      position: relative;
      overflow: hidden;
    }

    .cover-badge {
      display: inline-block;
      align-self: flex-start;
      background: rgba(14, 165, 233, 0.15);
      border: 1px solid rgba(56, 189, 248, 0.4);
      color: #38bdf8;
      padding: 6px 14px;
      border-radius: 9999px;
      font-size: 9pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 24px;
    }

    .cover-title {
      font-family: 'Outfit', sans-serif;
      font-size: 32pt;
      font-weight: 800;
      line-height: 1.15;
      color: #f8fafc;
      margin: 0 0 16px 0;
      letter-spacing: -0.02em;
    }

    .cover-title span {
      background: linear-gradient(90deg, #38bdf8 0%, #818cf8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .cover-subtitle {
      font-size: 14pt;
      font-weight: 400;
      line-height: 1.5;
      color: #94a3b8;
      max-width: 540px;
      margin: 0 0 40px 0;
    }

    .cover-footer {
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      padding-top: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .cover-author-title {
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #64748b;
      margin-bottom: 4px;
    }

    .cover-author-name {
      font-family: 'Outfit', sans-serif;
      font-size: 14pt;
      font-weight: 700;
      color: #ffffff;
    }

    .cover-meta {
      text-align: right;
      font-size: 9pt;
      color: #94a3b8;
    }

    /* Content Styling */
    .content-wrapper {
      padding: 0;
    }

    h1, h2, h3, h4 {
      break-after: avoid;
      page-break-after: avoid;
    }

    h1.chapter-title {
      font-family: 'Outfit', sans-serif;
      font-size: 18pt;
      font-weight: 800;
      color: #0f172a;
      margin-top: 0;
      margin-bottom: 14px;
      padding-top: 6px;
      padding-bottom: 6px;
      border-bottom: 2px solid #0284c7;
      page-break-before: always;
      break-before: page;
      break-after: avoid;
      page-break-after: avoid;
    }

    hr.section-divider {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 20px 0;
    }

    h1.book-main-title {
      display: none;
    }

    h2.section-title {
      font-family: 'Outfit', sans-serif;
      font-size: 13pt;
      font-weight: 700;
      color: #1e293b;
      margin-top: 24px;
      margin-bottom: 10px;
      break-after: avoid;
    }

    h3.subsection-title {
      font-family: 'Outfit', sans-serif;
      font-size: 11pt;
      font-weight: 600;
      color: #334155;
      margin-top: 18px;
      margin-bottom: 8px;
      break-after: avoid;
    }

    p {
      margin-top: 0;
      margin-bottom: 12px;
      color: #334155;
    }

    ul, ol {
      margin-top: 0;
      margin-bottom: 14px;
      padding-left: 20px;
    }

    li {
      margin-bottom: 6px;
      color: #334155;
    }

    /* Code Blocks */
    .code-container {
      background-color: #0f172a;
      border-radius: 8px;
      margin: 14px 0 18px 0;
      border: 1px solid #1e293b;
      overflow: hidden;
      break-inside: avoid;
    }

    .code-header {
      background-color: #1e293b;
      padding: 4px 12px;
      font-size: 7.5pt;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #94a3b8;
      border-bottom: 1px solid #334155;
    }

    pre {
      margin: 0;
      padding: 12px 14px;
      overflow-x: auto;
    }

    code {
      font-family: 'Fira Code', Consolas, Monaco, monospace;
      font-size: 8.5pt;
      line-height: 1.5;
    }

    pre code {
      color: #e2e8f0;
    }

    p code, li code, td code {
      background-color: #f1f5f9;
      color: #0f172a;
      padding: 2px 5px;
      border-radius: 4px;
      border: 1px solid #e2e8f0;
      font-size: 8.5pt;
      font-weight: 500;
    }

    /* Tables */
    .table-container {
      margin: 16px 0;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
      break-inside: avoid;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
    }

    th {
      background-color: #f8fafc;
      color: #0f172a;
      font-weight: 700;
      text-align: left;
      padding: 8px 12px;
      border-bottom: 2px solid #cbd5e1;
    }

    td {
      padding: 8px 12px;
      border-bottom: 1px solid #f1f5f9;
      color: #334155;
    }

    tr:nth-child(even) td {
      background-color: #fcfdfe;
    }

    /* Alerts / Callouts */
    .alert {
      padding: 12px 16px;
      border-radius: 8px;
      margin: 14px 0;
      border-left: 4px solid;
      break-inside: avoid;
    }

    .alert-note {
      background-color: #f0f9ff;
      border-color: #0284c7;
      color: #0369a1;
    }

    .alert-important {
      background-color: #f5f3ff;
      border-color: #7c3aed;
      color: #5b21b6;
    }

    .alert-tip {
      background-color: #f0fdf4;
      border-color: #16a34a;
      color: #15803d;
    }

    .alert-warning {
      background-color: #fffbeb;
      border-color: #d97706;
      color: #b45309;
    }

    .alert-title {
      font-weight: 700;
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }

    .alert-body {
      font-size: 9pt;
      line-height: 1.5;
      color: #1e293b;
    }

    hr.section-divider {
      border: none;
      border-top: 1px solid #e2e8f0;
      margin: 20px 0;
    }

    blockquote {
      margin: 12px 0;
      padding: 8px 16px;
      border-left: 3px solid #cbd5e1;
      color: #64748b;
      font-style: italic;
    }
  </style>
</head>
<body>

  <!-- Cover Page -->
  <div class="cover-page">
    <div>
      <div class="cover-badge">⚡ The Ultimate Engineering Guide</div>
      <h1 class="cover-title">The AI Agent<br /><span>Skill Engineering</span><br />Handbook</h1>
      <p class="cover-subtitle">Building Production-Grade Agent Skills from Scratch for Google Antigravity, Claude Code, Cursor, Copilot & Modern AI Assistants.</p>
    </div>

    <div class="cover-footer">
      <div>
        <div class="cover-author-title">Author</div>
        <div class="cover-author-name">Adesina Mark Omoniyi</div>
      </div>
      <div class="cover-meta">
        <div>First Edition (2026)</div>
        <div>Standardized AI Agent Architecture</div>
      </div>
    </div>
  </div>

  <!-- Content -->
  <div class="content-wrapper">
    ${parsedBody}
  </div>

</body>
</html>
`;

console.log('📝 Writing styled HTML to:', htmlPath);
fs.writeFileSync(htmlPath, fullHtml, 'utf8');

console.log('🖨️ Compiling PDF via Chrome Headless to:', pdfPath);
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

let browserPath = fs.existsSync(chromePath) ? chromePath : (fs.existsSync(edgePath) ? edgePath : null);

if (!browserPath) {
  console.error('❌ Chrome or Edge browser executable not found.');
  process.exit(1);
}

const command = `"${browserPath}" --headless --disable-gpu --run-all-compositor-stages-before-draw --print-to-pdf="${pdfPath}" --no-pdf-header-footer "file:///${htmlPath.replace(/\\/g, '/')}"`;

try {
  execSync(command, { stdio: 'inherit' });
  console.log('✅ PDF Generated Successfully at:', pdfPath);
  const stats = fs.statSync(pdfPath);
  console.log('📊 File size:', (stats.size / 1024).toFixed(2), 'KB');

  try {
    fs.copyFileSync(pdfPath, legacyPdfPath);
    console.log('📄 Also updated:', legacyPdfPath);
  } catch {
    // If legacy file is open in a viewer, ignore lock
  }
} catch (err) {
  console.error('❌ Error generating PDF:', err.message);
  process.exit(1);
}
