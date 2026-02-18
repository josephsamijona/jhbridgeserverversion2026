const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const emailService = require('../services/emailService');
const s3Service = require('../services/s3Service');
const { JhInvoice, JhPayStub, JhStatement } = require('../models');

const { getInvoiceEmailTemplate } = require('../templates/invoiceEmailTemplate');
const { getPayStubEmailTemplate } = require('../templates/payStubEmailTemplate');
const { getStatementEmailTemplate } = require('../templates/statementEmailTemplate');

// Model and ID field mapping
const MODEL_MAP = {
    invoices: { model: JhInvoice, idField: 'invoiceId' },
    paystubs: { model: JhPayStub, idField: 'payStubId' },
    statements: { model: JhStatement, idField: 'statementId' },
};

function getEmailTemplateHtml(type, doc) {
    switch (type) {
        case 'invoices':
            return getInvoiceEmailTemplate(doc);
        case 'paystubs':
            return getPayStubEmailTemplate(doc);
        case 'statements':
            return getStatementEmailTemplate(doc);
        default:
            return '';
    }
}

// POST /api/email/:type/:id/send - Send email with PDF attachment from S3
router.post('/:type/:id/send', requireAuth, async (req, res) => {
    const { type, id } = req.params;
    const { recipientEmail, subject, message } = req.body;
    const mapping = MODEL_MAP[type];

    if (!mapping) {
        return res.status(400).json({ error: 'Invalid document type' });
    }

    if (!recipientEmail) {
        return res.status(400).json({ error: 'recipientEmail is required' });
    }

    try {
        // 1. Fetch document from Sequelize
        const doc = await mapping.model.findOne({
            where: { [mapping.idField]: id },
        });

        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }

        if (!doc.pdfS3Key) {
            return res.status(400).json({
                error: 'PDF not generated yet',
                suggestion: 'Generate the PDF first using POST /api/pdf/:type/:id/generate-pdf',
            });
        }

        // 2. Get PDF from S3
        const pdfBuffer = await s3Service.getDocument(doc.pdfS3Key);

        // 3. Render email HTML
        const emailHtml = getEmailTemplateHtml(type, doc.toJSON());

        // 4. Send email via Resend with PDF attachment
        const result = await emailService.sendEmail({
            to: recipientEmail,
            subject: subject || `Document from JH Bridge Translation: ${id}`,
            html: emailHtml || `<p>${message || 'Please find your document attached.'}</p>`,
            attachments: [
                {
                    filename: `${id}.pdf`,
                    content: pdfBuffer,
                },
            ],
        });

        if (result.success) {
            res.json({
                message: 'Email sent successfully',
                emailId: result.data?.id,
            });
        } else {
            res.status(500).json({
                error: 'Failed to send email',
                details: result.error,
            });
        }
    } catch (error) {
        console.error('Send Email Error:', error);
        res.status(500).json({ error: 'Server error during email sending' });
    }
});

// POST /api/email/:type/:id/send-link - Send email with download link instead of attachment
router.post('/:type/:id/send-link', requireAuth, async (req, res) => {
    const { type, id } = req.params;
    const { recipientEmail, subject, message } = req.body;
    const mapping = MODEL_MAP[type];

    if (!mapping) {
        return res.status(400).json({ error: 'Invalid document type' });
    }

    if (!recipientEmail) {
        return res.status(400).json({ error: 'recipientEmail is required' });
    }

    try {
        // 1. Fetch document
        const doc = await mapping.model.findOne({
            where: { [mapping.idField]: id },
        });

        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }

        if (!doc.pdfS3Key) {
            return res.status(400).json({
                error: 'PDF not generated yet',
                suggestion: 'Generate the PDF first using POST /api/pdf/:type/:id/generate-pdf',
            });
        }

        // 2. Generate presigned URL (24 hours for email links)
        const downloadUrl = await s3Service.getDocumentUrl(doc.pdfS3Key, 86400);

        // 3. Create email with download link
        const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Your Document is Ready</h2>
        <p>${message || 'Your document has been generated and is ready for download.'}</p>
        <p style="margin: 30px 0;">
          <a href="${downloadUrl}" 
             style="background-color: #4CAF50; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 4px; display: inline-block;">
            Download Document
          </a>
        </p>
        <p style="color: #666; font-size: 12px;">
          This link will expire in 24 hours.
        </p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #999; font-size: 11px;">
          JH Bridge Translation Services
        </p>
      </div>
    `;

        // 4. Send email
        const result = await emailService.sendEmail({
            to: recipientEmail,
            subject: subject || `Your Document from JH Bridge: ${id}`,
            html: emailHtml,
        });

        if (result.success) {
            res.json({
                message: 'Email with download link sent successfully',
                emailId: result.data?.id,
            });
        } else {
            res.status(500).json({
                error: 'Failed to send email',
                details: result.error,
            });
        }
    } catch (error) {
        console.error('Send Email Link Error:', error);
        res.status(500).json({ error: 'Server error during email sending' });
    }
});

module.exports = router;
