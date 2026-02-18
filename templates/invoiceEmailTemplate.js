/**
 * Generates HTML for an Invoice Email
 * @param {Object} invoice - Invoice data
 * @returns {string} - HTML content
 */
function getInvoiceEmailTemplate(invoice) {
    const { invoiceId, total, client } = invoice;

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: sans-serif; color: #333; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { width: 150px; }
        .card { background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .button { display: inline-block; padding: 12px 24px; background: #1e3a5f; color: #fff; text-decoration: none; border-radius: 4px; font-weight: bold; }
        .footer { font-size: 12px; color: #888; text-align: center; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="https://jhbridgetranslation.com/images/logo.png" class="logo" />
        </div>
        
        <h2>Hello ${client.name},</h2>
        <p>You have received a new invoice from <strong>JH Bridge Translation</strong>.</p>
        
        <div class="card">
          <p><strong>Invoice #:</strong> ${invoiceId}</p>
          <p><strong>Amount Due:</strong> $${total.toFixed(2)}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
        </div>
        
        <p>Please find the detailed invoice attached to this email.</p>
        
        <div style="text-align: center; margin-top: 30px;">
          <a href="https://jhbridgetranslation.com" class="button">Visit Our Website</a>
        </div>
        
        <div class="footer">
          <p>© ${new Date().getFullYear()} JH Bridge Translation. All rights reserved.</p>
          <p>Braintree, MA | contact@jhbridgetranslation.com</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = { getInvoiceEmailTemplate };
