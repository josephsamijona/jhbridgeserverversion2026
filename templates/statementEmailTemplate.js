/**
 * Generates HTML for a Statement Email
 * @param {Object} statement - Statement data
 * @returns {string} - HTML content
 */
function getStatementEmailTemplate(statement) {
    const { type, period, contractor, worker, summary, yearTotals } = statement;
    const name = contractor ? contractor.name : worker.name;
    const total = contractor ? (yearTotals ? yearTotals.totalGross : summary.totalGross) : summary.totalGross;

    return `
    <html>
    <body style="font-family: sans-serif; color: #2d3748;">
      <div style="max-width: 600px; margin: 40px auto; border: 1px solid #edf2f7; padding: 40px;">
        <div style="margin-bottom: 40px; text-align: center;">
          <img src="https://jhbridgetranslation.com/images/logo.png" style="width: 180px;" />
        </div>
        <h2 style="color: #1a365d;">${type.toUpperCase()} STATEMENT</h2>
        <p>Hello ${name},</p>
        <p>Attached is your earnings statement for <strong>${period}</strong>.</p>
        <div style="margin: 30px 0; border-top: 2px solid #1a365d; border-bottom: 2px solid #1a365d; padding: 15px 0;">
          <table width="100%">
            <tr>
              <td style="font-weight: bold;">Total Earnings in Period:</td>
              <td align="right" style="font-size: 20px; font-weight: bold; color: #1a365d;">$${total.toFixed(2)}</td>
            </tr>
          </table>
        </div>
        <p>This statement summarizes your missions and payments. Thank you for your continued collaboration with JH Bridge Translation.</p>
        <div style="margin-top: 60px; font-size: 11px; color: #718096; border-top: 1px solid #edf2f7; padding-top: 20px;">
          JH Bridge Translation · Braintree, MA · contact@jhbridgetranslation.com
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = { getStatementEmailTemplate };
