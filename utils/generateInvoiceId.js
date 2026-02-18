/**
 * Generates an invoice ID in the format INV-YYYY-XXXX-C
 * @param {number} count - The current count of invoices for the year
 * @returns {string} - Generated Invoice ID
 */
function generateInvoiceId(count) {
    const year = new Date().getFullYear();
    const sequence = String(count).padStart(4, '0');

    // Simple check digit calculation (Luhn-like or weighted sum)
    const base = `${year}${sequence}`;
    let sum = 0;
    for (let i = 0; i < base.length; i++) {
        sum += parseInt(base[i]) * (i + 1);
    }
    const checkDigit = sum % 10;

    return `INV-${year}-${sequence}-${checkDigit}`;
}

module.exports = generateInvoiceId;
