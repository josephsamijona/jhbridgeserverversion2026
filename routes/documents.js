const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const { DjangoDocument, DjangoUser, DjangoInterpreter, DjangoClient } = require('../models');
const { Op } = require('sequelize');

// GET /api/documents - List all documents with filters
router.get('/', requireAuth, async (req, res) => {
    try {
        const {
            document_type,
            status,
            interpreter_id,
            client_id,
            search,
            limit = 50,
            offset = 0
        } = req.query;

        let where = {};

        if (document_type) {
            where.document_type = document_type;
        }

        if (status) {
            where.status = status;
        }

        if (interpreter_id) {
            where.related_interpreter_id = interpreter_id;
        }

        if (client_id) {
            where.related_client_id = client_id;
        }

        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { description: { [Op.like]: `%${search}%` } },
            ];
        }

        const documents = await DjangoDocument.findAll({
            where,
            include: [
                { model: DjangoUser, as: 'uploaded_by', attributes: ['id', 'username', 'email'] },
                { model: DjangoInterpreter, as: 'interpreter', attributes: ['id', 'first_name', 'last_name'] },
                { model: DjangoClient, as: 'client', attributes: ['id', 'company_name', 'contact_name'] },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['created_at', 'DESC']],
        });

        const total = await DjangoDocument.count({ where });

        res.json({
            documents,
            pagination: { total, limit: parseInt(limit), offset: parseInt(offset) },
        });
    } catch (error) {
        console.error('List Documents Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/documents/:id - Get document by ID
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const document = await DjangoDocument.findByPk(req.params.id, {
            include: [
                { model: DjangoUser, as: 'uploaded_by' },
                { model: DjangoInterpreter, as: 'interpreter' },
                { model: DjangoClient, as: 'client' },
            ],
        });

        if (!document) {
            return res.status(404).json({ error: 'Document not found' });
        }

        res.json(document);
    } catch (error) {
        console.error('Get Document Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/documents - Create new document
router.post('/', requireAuth, async (req, res) => {
    try {
        const {
            title,
            description,
            document_type,
            file_url,
            s3_key,
            related_interpreter_id,
            related_client_id,
            expiration_date,
        } = req.body;

        const document = await DjangoDocument.create({
            title,
            description,
            document_type,
            file_url,
            s3_key,
            uploaded_by_id: req.user.id, // From auth middleware
            related_interpreter_id,
            related_client_id,
            status: 'ACTIVE',
            expiration_date,
        });

        const completeDocument = await DjangoDocument.findByPk(document.id, {
            include: [
                { model: DjangoUser, as: 'uploaded_by' },
                { model: DjangoInterpreter, as: 'interpreter' },
                { model: DjangoClient, as: 'client' },
            ],
        });

        res.status(201).json(completeDocument);
    } catch (error) {
        console.error('Create Document Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/documents/:id - Update document
router.put('/:id', requireAuth, async (req, res) => {
    try {
        const document = await DjangoDocument.findByPk(req.params.id);

        if (!document) {
            return res.status(404).json({ error: 'Document not found' });
        }

        const {
            title,
            description,
            document_type,
            file_url,
            s3_key,
            status,
            expiration_date,
        } = req.body;

        await document.update({
            title,
            description,
            document_type,
            file_url,
            s3_key,
            status,
            expiration_date,
        });

        const updatedDocument = await DjangoDocument.findByPk(document.id, {
            include: [
                { model: DjangoUser, as: 'uploaded_by' },
                { model: DjangoInterpreter, as: 'interpreter' },
                { model: DjangoClient, as: 'client' },
            ],
        });

        res.json(updatedDocument);
    } catch (error) {
        console.error('Update Document Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /api/documents/:id - Delete document (soft delete by setting status to ARCHIVED)
router.delete('/:id', requireAuth, async (req, res) => {
    try {
        const document = await DjangoDocument.findByPk(req.params.id);

        if (!document) {
            return res.status(404).json({ error: 'Document not found' });
        }

        // Soft delete
        await document.update({ status: 'ARCHIVED' });

        res.json({ message: 'Document archived successfully' });
    } catch (error) {
        console.error('Delete Document Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/documents/types - Get document type statistics
router.get('/stats/types', requireAuth, async (req, res) => {
    try {
        const typeStats = await DjangoDocument.findAll({
            attributes: [
                'document_type',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            ],
            where: { status: 'ACTIVE' },
            group: ['document_type'],
            raw: true,
        });

        res.json(typeStats);
    } catch (error) {
        console.error('Document Stats Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
