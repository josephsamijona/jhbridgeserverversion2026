/**
 * Generates HTML for a Pay Stub Email
 * @param {Object} payStub - Pay stub data
 * @returns {string} - HTML content
 */
function getPayStubEmailTemplate(payStub) {
    const { payStubId, worker, contractor, netPay, grossPay, payPeriodEnd } = payStub;
    const name = worker ? worker.name : contractor.name;
    const amount = worker ? netPay : grossPay;

    return `
    <html>
    <body style="font-family: sans-serif; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background: #1e3a5f; padding: 20px; text-align: center;">
          <img src="https://jhbridgetranslation.com/images/logo-white.png" style="width: 150px;" />
        </div>
        <div style="padding: 30px;">
          <h3>Hello ${name},</h3>
          <p>Your pay stub for the period ending <strong>${payPeriodEnd}</strong> is now available.</p>
          <div style="background: #f1f5f9; padding: 20px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #64748b;">PAYMENT AMOUNT</p>
            <p style="margin: 5px 0 0; font-size: 24px; font-weight: bold; color: #1e3a5f;">$${amount.toFixed(2)}</p>
          </div>
          <p>Please find your detailed pay document attached to this email.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          <p style="font-size: 12px; color: #64748b;">If you have any questions regarding your payment, please reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = { getPayStubEmailTemplate };
