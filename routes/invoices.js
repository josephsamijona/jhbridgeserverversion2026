const express = require('express');
const router = express.Router();
const { JhInvoice } = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const generateInvoiceId = require('../utils/generateInvoiceId');
const generateAuthHash = require('../utils/generateAuthHash');

// GET /api/invoices - List all invoices
router.get('/', requireAuth, async (req, res) => {
    try {
        const invoices = await JhInvoice.findAll({
            order: [['createdAt', 'DESC']],
        });
        res.json(invoices);
    } catch (error) {
        console.error('List Invoices Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/invoices - Create new invoice
router.post('/', requireAuth, async (req, res) => {
    try {
        // Get count for the year to generate invoice ID
        const year = new Date().getFullYear();
        const yearStart = new Date(`${year}-01-01`);
        const yearCount = await JhInvoice.count({
            where: {
                createdAt: {
                    [require('sequelize').Op.gte]: yearStart,
                },
            },
        });

        const invoiceId = generateInvoiceId(yearCount + 1);

        const newInvoice = {
            invoiceId,
            status: 'pending',
            ...req.body,
        };

        // Add security hash
        newInvoice.hash = generateAuthHash(newInvoice);

        const invoice = await JhInvoice.create(newInvoice);
        res.status(201).json(invoice);
    } catch (error) {
        console.error('Create Invoice Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/invoices/:id - Get invoice by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const invoice = await JhInvoice.findOne({
            where: { invoiceId: req.params.id },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        res.json(invoice);
    } catch (error) {
        console.error('Get Invoice Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/invoices/:id - Update invoice
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const invoice = await JhInvoice.findOne({
            where: { invoiceId: req.params.id },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        const updates = req.body;
        // Prevent updating the invoiceId itself
        delete updates.invoiceId;

        await invoice.update(updates);

        // Regenerate hash after update
        const hash = generateAuthHash(invoice.toJSON());
        await invoice.update({ hash });

        res.json(invoice);
    } catch (error) {
        console.error('Update Invoice Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/invoices/:id/paid - Mark invoice as paid
router.patch('/:id/paid', requireAuth, async (req, res) => {
    try {
        const { method } = req.body; // 'zelle' or 'cashapp'

        const invoice = await JhInvoice.findOne({
            where: { invoiceId: req.params.id },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        await invoice.update({
            status: 'paid',
            paidAt: new Date(),
            paymentMethod: method,
        });

        res.json(invoice);
    } catch (error) {
        console.error('Mark Paid Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/invoices/:id - Delete invoice
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const invoice = await JhInvoice.findOne({
            where: { invoiceId: req.params.id },
        });

        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        // TODO: Delete associated PDF from S3 if exists
        // if (invoice.pdfS3Key) {
        //   await s3Service.deleteDocument(invoice.pdfS3Key);
        // }

        await invoice.destroy();
        res.json({ message: 'Invoice deleted' });
    } catch (error) {
        console.error('Delete Invoice Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
