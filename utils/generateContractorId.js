/**
 * Generates a Contractor ID in the format INT-XXX
 * @param {number} count - The current count of contractors
 * @returns {string} - Generated Contractor ID
 */
function generateContractorId(count) {
    const sequence = String(count).padStart(3, '0');
    return `INT-${sequence}`;
}

module.exports = generateContractorId;
