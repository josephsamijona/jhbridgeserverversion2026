const { sharedStyles } = require('./pdfSharedElements');

/**
 * Generates HTML for an Employee Pay Stub PDF
 * @param {Object} payStub - Pay stub data
 * @returns {string} - HTML content
 */
function getEmployeePayStubPdfTemplate(payStub) {
    const {
        payStubId,
        payPeriodStart,
        payPeriodEnd,
        payDate,
        worker,
        employer,
        earnings,
        grossPay,
        deductions,
        totalDeductions,
        netPay,
        ytdGross,
        ytdDeductions,
        ytdNet,
        paymentMethod,
        hash,
        qrCodeDataUrl
    } = payStub;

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
          <h1>PAY STUB</h1>
          <p>#${payStubId}</p>
        </div>
      </header>

      <div class="info-grid" style="margin-bottom: 20px; gap: 20px;">
        <div class="info-block" style="border: 2px solid var(--primary); padding: 10px; border-radius: 4px;">
          <h3>Employee Information</h3>
          <p><strong>${worker.name}</strong></p>
          <p>${worker.title}</p>
          <p>ID: ${worker.employeeId} | SSN: ***-**-${worker.ssn || '####'}</p>
          <p>${worker.address}</p>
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
          <h3>Pay Period</h3>
          <p>${payPeriodStart} to ${payPeriodEnd}</p>
        </div>
        <div class="info-block" style="border: none; text-align: right;">
          <h3>Pay Date</h3>
          <p><strong>${payDate}</strong></p>
        </div>
      </div>

      <div class="info-grid">
        <div class="table-container">
          <h3 style="font-size: 14px; color: var(--primary); margin-bottom: 5px; border-bottom: 1px solid var(--primary);">EARNINGS</h3>
          <table style="margin-bottom: 10px;">
            <thead>
              <tr>
                <th>Type</th>
                <th style="text-align: right;">Hours</th>
                <th style="text-align: right;">Rate</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${earnings.map(e => `
                <tr>
                  <td>${e.type}</td>
                  <td style="text-align: right;">${e.hours || '-'}</td>
                  <td style="text-align: right;">${e.rate ? `$${e.rate.toFixed(2)}` : '-'}</td>
                  <td style="text-align: right;">$${e.amount.toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr style="font-weight: bold; background: #f8fafc;">
                <td colspan="3">GROSS PAY</td>
                <td style="text-align: right;">$${grossPay.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-container">
          <h3 style="font-size: 14px; color: var(--primary); margin-bottom: 5px; border-bottom: 1px solid var(--primary);">DEDUCTIONS</h3>
          <table style="margin-bottom: 10px;">
            <thead>
              <tr>
                <th>Type</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${deductions.map(d => `
                <tr>
                  <td>${d.type}</td>
                  <td style="text-align: right;">($${d.amount.toFixed(2)})</td>
                </tr>
              `).join('')}
              <tr style="font-weight: bold; background: #f8fafc;">
                <td>TOTAL DEDUCTIONS</td>
                <td style="text-align: right;">($${totalDeductions.toFixed(2)})</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div style="background: var(--primary); color: white; padding: 15px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
        <span style="font-size: 18px; font-weight: bold;">NET PAY</span>
        <span style="font-size: 24px; font-weight: 800;">$${netPay.toFixed(2)}</span>
      </div>

      <div class="info-block">
        <h3>Year-To-Date (YTD) Summary</h3>
        <div style="display: flex; gap: 40px; background: #f1f5f9; padding: 10px; border-radius: 4px;">
          <div><p><strong>YTD Gross:</strong> $${ytdGross.toFixed(2)}</p></div>
          <div><p><strong>YTD Deductions:</strong> $${ytdDeductions.toFixed(2)}</p></div>
          <div><p><strong>YTD Net:</strong> $${ytdNet.toFixed(2)}</p></div>
        </div>
      </div>

      <p style="font-size: 12px; margin-top: 20px;"><strong>Payment Method:</strong> ${paymentMethod.replace('_', ' ').toUpperCase()}</p>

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

module.exports = { getEmployeePayStubPdfTemplate };
