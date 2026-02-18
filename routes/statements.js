const express = require('express');
const router = express.Router();
const { JhStatement, JhPayStub } = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const generateStatementId = require('../utils/generateStatementId');
const generateAuthHash = require('../utils/generateAuthHash');
const { Op } = require('sequelize');

// GET /api/statements - List all statements
router.get('/', requireAuth, async (req, res) => {
    try {
        const statements = await JhStatement.findAll({
            order: [['createdAt', 'DESC']],
        });
        res.json(statements);
    } catch (error) {
        console.error('List Statements Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/statements/generate - Auto-aggregate from pay stubs
router.post('/generate', requireAuth, async (req, res) => {
    const { workerId, workerType, type, year, month } = req.body;

    try {
        // 1. Build date filter for pay stubs
        const yearStart = new Date(`${year}-01-01`);
        const yearEnd = new Date(`${year}-12-31T23:59:59`);

        let dateFilter = {
            createdAt: {
                [Op.between]: [yearStart, yearEnd],
            },
        };

        // If monthly, narrow down the range
        if (month) {
            const monthStart = new Date(`${year}-${String(month).padStart(2, '0')}-01`);
            const monthEnd = new Date(year, month, 0, 23, 59, 59); // Last day of month
            dateFilter.createdAt = {
                [Op.between]: [monthStart, monthEnd],
            };
        }

        // 2. Fetch pay stubs for this worker
        const payStubs = await JhPayStub.findAll({
            where: {
                workerType,
                ...dateFilter,
            },
        });

        // Filter by workerID from JSON fields (worker or contractor)
        const filteredStubs = payStubs.filter((s) => {
            const data = s.toJSON();
            if (workerType === 'employee') {
                return data.worker?.employeeId === workerId;
            } else {
                return data.contractor?.contractorId === workerId;
            }
        });

        if (filteredStubs.length === 0) {
            return res.status(404).json({ error: 'No pay stubs found for this period' });
        }

        // 3. Aggregate data from pay stubs
        const id = generateStatementId({ workerId, year, month });

        // Get worker name from first stub
        const firstStub = filteredStubs[0].toJSON();
        const workerName = workerType === 'employee'
            ? `${firstStub.worker?.firstName} ${firstStub.worker?.lastName}`
            : firstStub.contractor?.name;

        // Calculate totals
        const totalGross = filteredStubs.reduce((acc, s) => acc + parseFloat(s.grossPay || 0), 0);
        const totalNet = filteredStubs.reduce((acc, s) => acc + parseFloat(s.netPay || 0), 0);

        // For contractors, aggregate all missions
        let missions = null;
        if (workerType === 'contractor') {
            missions = filteredStubs.flatMap((s) => s.toJSON().missions || []);
        }

        const statement = {
            statementId: id,
            type,
            workerType,
            workerId,
            workerName,
            year,
            month,
            summary: {
                payStubCount: filteredStubs.length,
                totalGross,
                totalNet,
            },
            missions,
            totalGross,
            totalNet,
        };

        // Add security hash
        statement.hash = generateAuthHash(statement);

        const createdStatement = await JhStatement.create(statement);
        res.status(201).json(createdStatement);
    } catch (error) {
        console.error('Generate Statement Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/statements/:id - Get statement by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const statement = await JhStatement.findOne({
            where: { statementId: req.params.id },
        });

        if (!statement) {
            return res.status(404).json({ error: 'Statement not found' });
        }

        res.json(statement);
    } catch (error) {
        console.error('Get Statement Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/statements/:id - Delete statement
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const statement = await JhStatement.findOne({
            where: { statementId: req.params.id },
        });

        if (!statement) {
            return res.status(404).json({ error: 'Statement not found' });
        }

        // TODO: Delete associated PDF from S3 if exists
        // if (statement.pdfS3Key) {
        //   await s3Service.deleteDocument(statement.pdfS3Key);
        // }

        await statement.destroy();
        res.json({ message: 'Statement deleted' });
    } catch (error) {
        console.error('Delete Statement Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
