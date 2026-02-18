const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const pdfService = require('../services/pdfService');
const s3Service = require('../services/s3Service');
const { JhInvoice, JhPayStub, JhStatement } = require('../models');

const { getInvoicePdfTemplate } = require('../templates/invoicePdfTemplate');
const { getEmployeePayStubPdfTemplate } = require('../templates/employeePayStubPdfTemplate');
const { getContractorPayStubPdfTemplate } = require('../templates/contractorPayStubPdfTemplate');
const { getContractorStatementPdfTemplate } = require('../templates/contractorStatementPdfTemplate');
const { getEmployeeStatementPdfTemplate } = require('../templates/employeeStatementPdfTemplate');

// Model and ID field mapping
const MODEL_MAP = {
    invoices: { model: JhInvoice, idField: 'invoiceId', typeName: 'invoice' },
    paystubs: { model: JhPayStub, idField: 'payStubId', typeName: 'paystub' },
    statements: { model: JhStatement, idField: 'statementId', typeName: 'statement' },
};

function getTemplateHtml(type, doc) {
    switch (type) {
        case 'invoices':
            return getInvoicePdfTemplate(doc);
        case 'paystubs':
            return doc.workerType === 'employee'
                ? getEmployeePayStubPdfTemplate(doc)
                : getContractorPayStubPdfTemplate(doc);
        case 'statements':
            return doc.workerType === 'employee'
                ? getEmployeeStatementPdfTemplate(doc)
                : getContractorStatementPdfTemplate(doc);
        default:
            throw new Error('Unsupported document type');
    }
}

// POST /api/pdf/:type/:id/generate-pdf - Generate PDF, upload to S3, save key to DB
router.post('/:type/:id/generate-pdf', requireAuth, async (req, res) => {
    const { type, id } = req.params;
    const mapping = MODEL_MAP[type];

    if (!mapping) {
        return res.status(400).json({ error: 'Invalid document type' });
    }

    try {
        // 1. Fetch document from Sequelize
        const doc = await mapping.model.findOne({
            where: { [mapping.idField]: id },
        });

        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }

        // 2. Render HTML template
        const html = getTemplateHtml(type, doc.toJSON());

        // 3. Generate PDF buffer
        const pdfBuffer = await pdfService.generatePDF(html);

        // 4. Upload to S3
        const s3Key = s3Service.generateDocumentKey(mapping.typeName, id);
        await s3Service.uploadDocument(s3Key, pdfBuffer, 'application/pdf');

        // 5. Save S3 key to database
        await doc.update({ pdfS3Key: s3Key });

        // 6. Return success with presigned URL for immediate download (optional)
        const presignedUrl = await s3Service.getDocumentUrl(s3Key, 300); // 5 min expiry

        res.json({
            message: 'PDF generated and uploaded successfully',
            pdfS3Key: s3Key,
            downloadUrl: presignedUrl,
        });
    } catch (error) {
        console.error('Generate PDF Error:', error);
        res.status(500).json({ error: 'Server error during PDF generation' });
    }
});

// GET /api/pdf/:type/:id/download - Get presigned URL for PDF download
router.get('/:type/:id/download', requireAuth, async (req, res) => {
    const { type, id } = req.params;
    const mapping = MODEL_MAP[type];

    if (!mapping) {
        return res.status(400).json({ error: 'Invalid document type' });
    }

    try {
        // Fetch document
        const doc = await mapping.model.findOne({
            where: { [mapping.idField]: id },
        });

        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }

        if (!doc.pdfS3Key) {
            return res.status(404).json({
                error: 'PDF not generated yet',
                suggestion: 'Call POST /api/pdf/:type/:id/generate-pdf first',
            });
        }

        // Generate presigned URL (15 min expiry for downloads)
        const presignedUrl = await s3Service.getDocumentUrl(doc.pdfS3Key, 900);

        res.json({
            downloadUrl: presignedUrl,
            expiresIn: 900, // seconds
        });
    } catch (error) {
        console.error('Download PDF Error:', error);
        res.status(500).json({ error: 'Server error during PDF retrieval' });
    }
});

// DELETE /api/pdf/:type/:id - Delete PDF from S3 and clear DB reference
router.delete('/:type/:id', requireAuth, async (req, res) => {
    const { type, id } = req.params;
    const mapping = MODEL_MAP[type];

    if (!mapping) {
        return res.status(400).json({ error: 'Invalid document type' });
    }

    try {
        const doc = await mapping.model.findOne({
            where: { [mapping.idField]: id },
        });

        if (!doc) {
            return res.status(404).json({ error: 'Document not found' });
        }

        if (doc.pdfS3Key) {
            // Delete from S3
            await s3Service.deleteDocument(doc.pdfS3Key);

            // Clear DB reference
            await doc.update({ pdfS3Key: null });
        }

        res.json({ message: 'PDF deleted successfully' });
    } catch (error) {
        console.error('Delete PDF Error:', error);
        res.status(500).json({ error: 'Server error during PDF deletion' });
    }
});

module.exports = router;
