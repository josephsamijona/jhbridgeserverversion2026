const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const emailService = {
    /**
     * Send an email with optional attachments
     * @param {Object} params
     * @param {string} params.to - Recipient email
     * @param {string} params.subject - Email subject
     * @param {string} params.html - HTML content
     * @param {Array} [params.attachments] - Array of attachment objects { filename, content }
     */
    sendEmail: async ({ to, subject, html, attachments }) => {
        try {
            const data = await resend.emails.send({
                from: 'JH Bridge Translation <contact@jhbridgetranslation.com>',
                to: [to],
                subject: subject,
                html: html,
                attachments: attachments || [],
            });
            return { success: true, data };
        } catch (error) {
            console.error('Email Service Error:', error);
            return { success: false, error: error.message };
        }
    },
};

module.exports = emailService;
