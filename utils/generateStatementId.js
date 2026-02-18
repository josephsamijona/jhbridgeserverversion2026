/**
 * Generates a Statement ID
 * Monthly: STMT-YYYY-MM-WID
 * Yearly: STMT-YYYY-WID
 * @param {Object} params
 * @param {string} params.workerId - ID of the worker (EMP-XXX or INT-XXX)
 * @param {number} params.year - Year
 * @param {number} [params.month] - Month (optional for yearly)
 * @returns {string} - Generated Statement ID
 */
function generateStatementId({ workerId, year, month }) {
    if (month) {
        const mm = String(month).padStart(2, '0');
        return `STMT-${year}-${mm}-${workerId}`;
    }
    return `STMT-${year}-${workerId}`;
}

module.exports = generateStatementId;
