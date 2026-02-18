const express = require('express');
const router = express.Router();
const { JhPayStub } = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const generatePayStubId = require('../utils/generatePayStubId');
const generateAuthHash = require('../utils/generateAuthHash');

// GET /api/paystubs - List all pay stubs
router.get('/', requireAuth, async (req, res) => {
    try {
        const payStubs = await JhPayStub.findAll({
            order: [['createdAt', 'DESC']],
        });
        res.json(payStubs);
    } catch (error) {
        console.error('List PayStubs Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/paystubs - Create new pay stub
router.post('/', requireAuth, async (req, res) => {
    try {
        // Get count for the year to generate pay stub ID
        const year = new Date().getFullYear();
        const yearStart = new Date(`${year}-01-01`);
        const yearCount = await JhPayStub.count({
            where: {
                createdAt: {
                    [require('sequelize').Op.gte]: yearStart,
                },
            },
        });

        const payStubId = generatePayStubId(yearCount + 1);

        const newStub = {
            payStubId,
            ...req.body,
        };

        // Add security hash
        newStub.hash = generateAuthHash(newStub);

        const payStub = await JhPayStub.create(newStub);
        res.status(201).json(payStub);
    } catch (error) {
        console.error('Create PayStub Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/paystubs/:id - Get pay stub by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const payStub = await JhPayStub.findOne({
            where: { payStubId: req.params.id },
        });

        if (!payStub) {
            return res.status(404).json({ error: 'Pay stub not found' });
        }

        res.json(payStub);
    } catch (error) {
        console.error('Get PayStub Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/paystubs/:id - Update pay stub
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const payStub = await JhPayStub.findOne({
            where: { payStubId: req.params.id },
        });

        if (!payStub) {
            return res.status(404).json({ error: 'Pay stub not found' });
        }

        const updates = req.body;
        // Prevent updating the payStubId itself
        delete updates.payStubId;

        await payStub.update(updates);

        // Regenerate hash after update
        const hash = generateAuthHash(payStub.toJSON());
        await payStub.update({ hash });

        res.json(payStub);
    } catch (error) {
        console.error('Update PayStub Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/paystubs/:id - Delete pay stub
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const payStub = await JhPayStub.findOne({
            where: { payStubId: req.params.id },
        });

        if (!payStub) {
            return res.status(404).json({ error: 'Pay stub not found' });
        }

        // TODO: Delete associated PDF from S3 if exists
        // if (payStub.pdfS3Key) {
        //   await s3Service.deleteDocument(payStub.pdfS3Key);
        // }

        await payStub.destroy();
        res.json({ message: 'Pay stub deleted' });
    } catch (error) {
        console.error('Delete PayStub Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
