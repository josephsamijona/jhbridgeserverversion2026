const crypto = require('crypto');

/**
 * Generates a SHA-256 hash of document data for authenticity
 * @param {Object} data - The document data object
 * @returns {string} - SHA-256 fingerprint
 */
function generateAuthHash(data) {
    const str = JSON.stringify(data);
    return crypto.createHash('sha256').update(str).digest('hex');
}

module.exports = generateAuthHash;
