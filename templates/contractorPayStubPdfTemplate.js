const { sharedStyles } = require('./pdfSharedElements');

/**
 * Generates HTML for a Contractor Pay Stub PDF
 * @param {Object} payStub - Pay stub data
 * @returns {string} - HTML content
 */
function getContractorPayStubPdfTemplate(payStub) {
    const {
        payStubId,
        payPeriodStart,
        payPeriodEnd,
        payDate,
        contractor,
        employer,
        missions,
        totalMissions,
        totalHours,
        grossPay,
        paymentMethod,
        ytdGross,
        ytdMissions,
        ytdHours,
        notes,
        hash,
        qrCodeDataUrl
    } = payStub;

    const paidAmount = missions.filter(m => m.status === 'paid').reduce((acc, m) => acc + m.amount, 0);
    const pendingAmount = missions.filter(m => m.status === 'pending').reduce((acc, m) => acc + m.amount, 0);

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>${sharedStyles}</style>
    </head>
    <body>
      <div class="page-border"></div>
      <div class="crop-mark crop-tl"></div>
      <div class="crop-mark crop-tr"></div>
      <div class="crop-mark crop-bl"></div>
      <div class="crop-mark crop-br"></div>
      <div class="watermark">JH BRIDGE TRANSLATION</div>

      <header>
        <img src="https://jhbridgetranslation.com/images/logo.png" class="logo" />
        <div class="doc-title">
          <h1 style="font-size: 22px;">CONTRACTOR PAY STUB</h1>
          <p>#${payStubId}</p>
        </div>
      </header>

      <div class="info-grid" style="margin-bottom: 20px; gap: 20px;">
        <div class="info-block" style="border: 2px solid var(--primary); padding: 10px; border-radius: 4px;">
          <h3>Interpreter Information</h3>
          <p><strong>${contractor.name}</strong></p>
          <p>${contractor.title}</p>
          <p>Tax ID: ${contractor.taxId || '***-**-####'}</p>
          <p>${contractor.address}</p>
        </div>
        <div class="info-block" style="border: 2px solid var(--primary); padding: 10px; border-radius: 4px;">
          <h3>Employer Information</h3>
          <p><strong>${employer.name}</strong></p>
          <p>EIN: ${employer.ein || 'XX-XXXXXXX'}</p>
          <p>${employer.address}</p>
          <p>${employer.phone}</p>
        </div>
      </div>

      <div class="info-grid" style="margin-bottom: 15px;">
        <div class="info-block" style="border: none;">
          <h3>Period</h3>
          <p>${payPeriodStart} to ${payPeriodEnd}</p>
        </div>
        <div class="info-block" style="border: none; text-align: right;">
          <h3>Pay Date</h3>
          <p><strong>${payDate}</strong></p>
        </div>
      </div>

      <h3 style="font-size: 14px; color: var(--primary); margin-bottom: 5px; border-bottom: 1px solid var(--primary);">INTERPRETATION MISSIONS</h3>
      <table style="margin-bottom: 10px;">
        <thead>
          <tr>
            <th>Date</th>
            <th>Mission Name</th>
            <th>Languages</th>
            <th style="text-align: right;">Hrs</th>
            <th style="text-align: right;">Rate</th>
            <th style="text-align: right;">Amount</th>
            <th style="text-align: center;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${missions.map(m => `
            <tr>
              <td>${m.missionDate}</td>
              <td style="font-weight: 600;">
                ${m.missionName}
                <div style="font-size: 10px; font-weight: 400; color: var(--secondary);">${m.description}</div>
              </td>
              <td style="font-size: 11px;">${m.originLanguage} &rarr; ${m.targetLanguage}</td>
              <td style="text-align: right;">${m.hours}</td>
              <td style="text-align: right;">$${m.rate.toFixed(2)}</td>
              <td style="text-align: right;">$${m.amount.toFixed(2)}</td>
              <td style="text-align: center;">
                <span style="color: ${m.status === 'paid' ? '#16a34a' : '#ea580c'}; font-size: 10px; font-weight: bold;">
                  ${m.status.toUpperCase()}
                </span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="display: flex; justify-content: space-between; margin-bottom: 25px;">
        <div style="font-size: 12px; color: var(--secondary);">
          <p>Total Missions: ${totalMissions}</p>
          <p>Total Hours: ${totalHours} hrs</p>
          <p style="margin-top: 10px; font-style: italic; color: #7f1d1d;">⚠ 1099 Independent Contractor - Not a W-2. Self-employment taxes are the responsibility of the contractor.</p>
        </div>
        
        <div class="totals" style="width: 300px;">
          <div class="totals-row">
            <span>PAID:</span>
            <span>$${paidAmount.toFixed(2)}</span>
          </div>
          <div class="totals-row">
            <span>PENDING:</span>
            <span>$${pendingAmount.toFixed(2)}</span>
          </div>
          <div class="totals-row grand-total">
            <span>TOTAL EARNED:</span>
            <span>$${grossPay.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div class="info-block">
        <h3>Year-To-Date (2024)</h3>
        <div style="display: flex; gap: 40px; background: #f1f5f9; padding: 10px; border-radius: 4px;">
          <div><p><strong>YTD Missions:</strong> ${ytdMissions}</p></div>
          <div><p><strong>YTD Hours:</strong> ${ytdHours}</p></div>
          <div><p><strong>YTD Gross:</strong> $${ytdGross.toFixed(2)}</p></div>
        </div>
      </div>

      <p style="font-size: 11px; margin-top: 20px;"><strong>Payment Method:</strong> ${paymentMethod.replace('_', ' ').toUpperCase()}</p>

      <img src="https://jhbridgetranslation.com/images/seal-placeholder.png" class="seal" />

      <footer>
        <div>
          ${qrCodeDataUrl ? `<img src="${qrCodeDataUrl}" class="qr-code" />` : ''}
          <p style="font-size: 8px; margin: 2px 0;">jhbridgetranslation.com</p>
        </div>
        <div class="footer-text">
          <p>Generated by JH Bridge Translation · Braintree, MA</p>
          <div class="auth-hash">
            Doc ID: ${payStubId} | SHA-256: ${hash.substring(0, 16)}...
          </div>
        </div>
      </footer>
    </body>
    </html>
  `;
}

module.exports = { getContractorPayStubPdfTemplate };
