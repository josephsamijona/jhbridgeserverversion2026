const express = require('express');
const router = express.Router();
const dynamoService = require('../services/dynamoService');
const requireAuth = require('../middleware/authMiddleware');
const generateContractorId = require('../utils/generateContractorId');

const CONTRACTORS_TABLE = process.env.DYNAMODB_TABLE_CONTRACTORS || 'jh-contractors';

// GET /api/contractors - List all contractors
router.get('/', requireAuth, async (req, res) => {
    try {
        const items = await dynamoService.scanItems(CONTRACTORS_TABLE);
        res.json(items);
    } catch (error) {
        console.error('List Contractors Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/contractors/:id - Get by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const item = await dynamoService.getItem(CONTRACTORS_TABLE, { contractorId: req.params.id });
        if (!item) return res.status(404).json({ error: 'Contractor not found' });
        res.json(item);
    } catch (error) {
        console.error('Get Contractor Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/contractors - Create contractor profile
router.post('/', requireAuth, async (req, res) => {
    try {
        // Get count for ID generation (Scan is fine for small contractor list)
        const contractors = await dynamoService.scanItems(CONTRACTORS_TABLE);
        const id = generateContractorId(contractors.length + 1);

        const newContractor = {
            contractorId: id,
            createdAt: new Date().toISOString(),
            ...req.body
        };

        await dynamoService.putItem(CONTRACTORS_TABLE, newContractor);
        res.status(201).json(newContractor);
    } catch (error) {
        console.error('Create Contractor Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/contractors/:id - Update contractor
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const updates = req.body;
        let updateExpression = 'SET ';
        const expressionAttributeValues = {};
        const expressionAttributeNames = {};

        Object.keys(updates).forEach((key, index) => {
            if (key === 'contractorId' || key === 'createdAt') return;
            const attrName = `#k${index}`;
            const attrValue = `:v${index}`;
            updateExpression += `${attrName} = ${attrValue}, `;
            expressionAttributeNames[attrName] = key;
            expressionAttributeValues[attrValue] = updates[key];
        });

        updateExpression = updateExpression.slice(0, -2); // Remove trailing comma/space

        const result = await dynamoService.updateItem(
            CONTRACTORS_TABLE,
            { contractorId: req.params.id },
            updateExpression,
            expressionAttributeValues,
            expressionAttributeNames
        );
        res.json(result.Attributes);
    } catch (error) {
        console.error('Update Contractor Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/contractors/:id - Delete contractor
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        await dynamoService.deleteItem(CONTRACTORS_TABLE, { contractorId: req.params.id });
        res.json({ message: 'Contractor deleted' });
    } catch (error) {
        console.error('Delete Contractor Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
