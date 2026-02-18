/**
 * Generates a Pay Stub ID in the format PS-YYYY-XXXX
 * @param {number} count - The current count of pay stubs for the year
 * @returns {string} - Generated Pay Stub ID
 */
function generatePayStubId(count) {
    const year = new Date().getFullYear();
    const sequence = String(count).padStart(4, '0');
    return `PS-${year}-${sequence}`;
}

module.exports = generatePayStubId;
