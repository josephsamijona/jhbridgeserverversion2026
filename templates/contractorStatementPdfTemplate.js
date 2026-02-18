const { sharedStyles } = require('./pdfSharedElements');

/**
 * Generates HTML for a Contractor Statement PDF (Monthly or Yearly)
 * @param {Object} statement - Statement data
 * @returns {string} - HTML content
 */
function getContractorStatementPdfTemplate(statement) {
    const {
        statementId,
        workerType,
        type,
        period,
        contractor,
        missionSummary,
        allMissions,
        missionsByLanguage,
        monthlyBreakdown,
        languageBreakdown,
        yearTotals,
        ytdGross,
        ytdMissions,
        ytdHours,
        hash,
        qrCodeDataUrl
    } = statement;

    const isYearly = type === 'yearly';

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${sharedStyles}</style>
    </head>
    <body>
      <div class="page-border"></div>
      <div class="watermark">JH BRIDGE TRANSLATION</div>

      <header>
        <img src="https://jhbridgetranslation.com/images/logo.png" class="logo" />
        <div class="doc-title">
          <h1 style="font-size: 20px;">INTERPRETATION STATEMENT</h1>
          <p>${period.toUpperCase()}</p>
        </div>
      </header>

      <div class="info-grid">
        <div class="info-block">
          <h3>Interpreter</h3>
          <p><strong>${contractor.name}</strong></p>
          <p>${contractor.title}</p>
          <p>Contractor ID: ${contractor.contractorId}</p>
        </div>
        <div class="info-block" style="text-align: right;">
          <h3>Statement Info</h3>
          <p><strong>Statement ID:</strong> ${statementId}</p>
          <p><strong>Type:</strong> ${type.toUpperCase()}</p>
          <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
      </div>

      <div style="background: var(--primary); color: white; padding: 20px; border-radius: 4px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 30px; text-align: center;">
        <div>
          <div style="font-size: 10px; opacity: 0.8;">MISSIONS</div>
          <div style="font-size: 18px; font-weight: bold;">${isYearly ? yearTotals.totalMissions : missionSummary.totalMissions}</div>
        </div>
        <div>
          <div style="font-size: 10px; opacity: 0.8;">HOURS</div>
          <div style="font-size: 18px; font-weight: bold;">${isYearly ? yearTotals.totalHours : missionSummary.totalHours}</div>
        </div>
        <div>
          <div style="font-size: 10px; opacity: 0.8;">TOTAL EARNED</div>
          <div style="font-size: 18px; font-weight: bold;">$${(isYearly ? yearTotals.totalGross : missionSummary.totalGross).toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size: 10px; opacity: 0.8;">PAID</div>
          <div style="font-size: 18px; font-weight: bold; color: #4ade80;">$${(isYearly ? yearTotals.totalPaid : missionSummary.paidAmount).toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size: 10px; opacity: 0.8;">PENDING</div>
          <div style="font-size: 18px; font-weight: bold; color: #fb923c;">$${(isYearly ? yearTotals.totalPending : missionSummary.pendingAmount).toFixed(2)}</div>
        </div>
      </div>

      ${isYearly ? `
        <h3>MONTH-BY-MONTH BREAKDOWN</h3>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th style="text-align: right;">Missions</th>
              <th style="text-align: right;">Hours</th>
              <th style="text-align: right;">Earned</th>
              <th style="text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${monthlyBreakdown.map(m => `
              <tr>
                <td style="font-weight: 600;">${m.month}</td>
                <td style="text-align: right;">${m.missions}</td>
                <td style="text-align: right;">${m.hours}</td>
                <td style="text-align: right;">$${m.gross.toFixed(2)}</td>
                <td style="text-align: center;">
                  ${m.pending > 0 ? `<span style="color: #ea580c;">● / ○</span>` : `<span style="color: #16a34a;">●</span>`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3>LANGUAGE BREAKDOWN</h3>
        <table>
          <thead>
            <tr>
              <th>Language Pair</th>
              <th style="text-align: right;">Missions</th>
              <th style="text-align: right;">Hours</th>
              <th style="text-align: right;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${languageBreakdown.map(l => `
              <tr>
                <td>${l.originLanguage} &rarr; ${l.targetLanguage}</td>
                <td style="text-align: right;">${l.totalMissions}</td>
                <td style="text-align: right;">${l.totalHours}</td>
                <td style="text-align: right;">$${l.totalAmount.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : `
        <h3>MISSION DETAIL</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Mission</th>
              <th>Lang</th>
              <th style="text-align: right;">Hrs</th>
              <th style="text-align: right;">Amt</th>
              <th style="text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${allMissions.map(m => `
              <tr>
                <td>${m.missionDate}</td>
                <td style="font-weight: 600;">${m.missionName}</td>
                <td style="font-size: 11px;">${m.originLanguage.substring(0, 2)}&rarr;${m.targetLanguage.substring(0, 2)}</td>
                <td style="text-align: right;">${m.hours}</td>
                <td style="text-align: right;">$${m.amount.toFixed(2)}</td>
                <td style="text-align: center;">${m.status === 'paid' ? '●' : '○'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3>LANGUAGE BREAKDOWN</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          ${missionsByLanguage.map(l => `
            <div style="padding: 10px; border: 1px solid var(--border); border-radius: 4px;">
              <div style="font-weight: bold; margin-bottom: 5px;">${l.originLanguage} &rarr; ${l.targetLanguage}</div>
              <div style="font-size: 12px; color: var(--secondary);">
                ${l.missions} missions · ${l.hours} hours · $${l.amount.toFixed(2)}
              </div>
            </div>
          `).join('')}
        </div>
      `}

      <div style="margin-top: 40px; padding: 15px; background: #f8fafc; border-left: 4px solid var(--primary);">
        <h4 style="margin: 0 0 5px; font-size: 14px;">YEAR-TO-DATE (2024)</h4>
        <p style="margin: 0; font-size: 13px;">${ytdMissions} missions completed · ${ytdHours} hours · $${ytdGross.toFixed(2)} total earnings</p>
      </div>

      <footer>
        <div>
          ${qrCodeDataUrl ? `<img src="${qrCodeDataUrl}" class="qr-code" />` : ''}
          <p style="font-size: 8px; margin: 2px 0;">jhbridgetranslation.com</p>
        </div>
        <div class="footer-text">
          <p>Generated by JH Bridge Translation · Braintree, MA</p>
          <div class="auth-hash">Doc ID: ${statementId} | SHA-256: ${hash.substring(0, 16)}...</div>
        </div>
      </footer>
    </body>
    </html>
  `;
}

module.exports = { getContractorStatementPdfTemplate };
