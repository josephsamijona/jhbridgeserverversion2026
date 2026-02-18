/**
 * Shared CSS styles for all document PDFs
 */
const sharedStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono&display=swap');
  
  :root {
    --primary: #1e3a5f;
    --secondary: #64748b;
    --border: #cbd5e1;
    --background: #ffffff;
    --text: #0f172a;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
  }

  body {
    font-family: 'Inter', sans-serif;
    color: var(--text);
    margin: 0;
    padding: 0;
    line-height: 1.5;
    background: var(--background);
  }

  .page-border {
    position: fixed;
    top: 5mm;
    left: 5mm;
    right: 5mm;
    bottom: 5mm;
    border: 1.5px solid var(--primary);
    pointer-events: none;
    z-index: 1000;
  }

  .crop-mark {
    position: fixed;
    width: 10mm;
    height: 10mm;
    border: 0.5px solid #cbd5e1;
    z-index: 1001;
  }
  .crop-tl { top: 0; left: 0; border-right: 0; border-bottom: 0; }
  .crop-tr { top: 0; right: 0; border-left: 0; border-bottom: 0; }
  .crop-bl { bottom: 0; left: 0; border-right: 0; border-top: 0; }
  .crop-br { bottom: 0; right: 0; border-left: 0; border-top: 0; }

  .watermark {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-30deg);
    font-size: 80px;
    font-weight: 900;
    color: rgba(30, 58, 95, 0.035);
    white-space: nowrap;
    pointer-events: none;
    z-index: -1;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 20px;
  }

  .logo {
    width: 180px;
  }

  .doc-title {
    text-align: right;
  }

  .doc-title h1 {
    color: var(--primary);
    margin: 0;
    font-size: 28px;
    text-transform: uppercase;
  }

  .doc-title p {
    margin: 5px 0 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--secondary);
  }

  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
    margin-bottom: 30px;
  }

  .info-block h3 {
    font-size: 12px;
    text-transform: uppercase;
    color: var(--secondary);
    border-bottom: 1px solid var(--border);
    margin-bottom: 10px;
    padding-bottom: 5px;
  }

  .info-block p {
    margin: 2px 0;
    font-size: 14px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 30px;
  }

  th {
    background: var(--primary);
    color: white;
    text-align: left;
    padding: 10px;
    font-size: 13px;
    text-transform: uppercase;
  }

  td {
    padding: 10px;
    border-bottom: 1px solid var(--border);
    font-size: 13px;
  }

  .totals {
    margin-left: auto;
    width: 250px;
  }

  .totals-row {
    display: flex;
    justify-content: space-between;
    padding: 5px 0;
    font-size: 14px;
  }

  .totals-row.grand-total {
    border-top: 2px solid var(--primary);
    margin-top: 5px;
    padding-top: 10px;
    font-weight: 700;
    font-size: 18px;
    color: var(--primary);
  }

  footer {
    position: fixed;
    bottom: 15mm;
    left: 15mm;
    right: 15mm;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .qr-code {
    width: 90px;
    height: 90px;
  }

  .footer-text {
    text-align: right;
    font-size: 10px;
    color: var(--secondary);
  }

  .auth-hash {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8px;
    margin-top: 5px;
  }

  .seal {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 120px;
    height: 120px;
    opacity: 0.15;
    z-index: -1;
  }

  .paid-stamp {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-15deg);
    border: 8px double;
    padding: 10px 20px;
    font-size: 48px;
    font-weight: 900;
    text-transform: uppercase;
    border-radius: 10px;
    z-index: 100;
  }
  .paid-zelle { color: #6d28d9; border-color: #6d28d9; }
  .paid-cashapp { color: #16a34a; border-color: #16a34a; }
`;

module.exports = { sharedStyles };
