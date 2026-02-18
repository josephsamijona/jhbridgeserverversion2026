const QRCode = require('qrcode');

const qrService = {
    /**
     * Generate a QR code as a data URL
     * @param {string} text - The text to encode in the QR code
     * @returns {Promise<string>} - The QR code data URL (PNG)
     */
    generateQR: async (text) => {
        try {
            const dataUrl = await QRCode.toDataURL(text, {
                width: 250,
                margin: 2,
                color: {
                    dark: '#1e3a5f', // JH Bridge Theme Color
                    light: '#ffffff',
                },
            });
            return dataUrl;
        } catch (error) {
            console.error('QR Service Error:', error);
            throw error;
        }
    },
};

module.exports = qrService;
