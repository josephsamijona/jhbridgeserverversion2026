const express = require('express');
const router = express.Router();
const {
    DjangoInterpreter,
    DjangoClient,
    DjangoUser,
    DjangoLanguage,
    DjangoInterpreterLanguage,
} = require('../models');
const requireAuth = require('../middleware/authMiddleware');
const { Op } = require('sequelize');

// ============================================================================
// INTERPRETERS
// ============================================================================

// GET /api/people/interpreters - List all interpreters with optional filters
router.get('/interpreters', requireAuth, async (req, res) => {
    try {
        const { search, language, status, limit = 50, offset = 0 } = req.query;

        let where = {};

        // Search by name or email
        if (search) {
            where[Op.or] = [
                { first_name: { [Op.like]: `%${search}%` } },
                { last_name: { [Op.like]: `%${search}%` } },
                { email: { [Op.like]: `%${search}%` } },
            ];
        }

        // Filter by status
        if (status) {
            where.status = status;
        }

        const interpreters = await DjangoInterpreter.findAll({
            where,
            include: [
                {
                    model: DjangoUser,
                    as: 'user',
                    attributes: ['id', 'email', 'first_name', 'last_name', 'phone'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['last_name', 'ASC']],
        });

        const total = await DjangoInterpreter.count({ where });

        res.json({
            interpreters,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
            },
        });
    } catch (error) {
        console.error('List Interpreters Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/people/interpreters/:id - Get interpreter by ID with full profile
router.get('/interpreters/:id', requireAuth, async (req, res) => {
    try {
        const interpreter = await DjangoInterpreter.findByPk(req.params.id, {
            include: [
                {
                    model: DjangoUser,
                    as: 'user',
                    attributes: ['id', 'email', 'first_name', 'last_name', 'phone', 'is_active'],
                },
                {
                    model: DjangoInterpreterLanguage,
                    as: 'languages',
                    include: [
                        {
                            model: DjangoLanguage,
                            as: 'language',
                        },
                    ],
                },
            ],
        });

        if (!interpreter) {
            return res.status(404).json({ error: 'Interpreter not found' });
        }

        res.json(interpreter);
    } catch (error) {
        console.error('Get Interpreter Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/people/interpreters - Create new interpreter
router.post('/interpreters', requireAuth, async (req, res) => {
    try {
        const {
            user_id,
            first_name,
            last_name,
            email,
            phone,
            date_of_birth,
            address,
            city,
            state,
            zip_code,
            ssn,
            hourly_rate,
            languages, // Array of { language_id, proficiency_level, is_certified, is_primary }
        } = req.body;

        // Create or link user
        let userId = user_id;
        if (!userId) {
            // Create new user for this interpreter
            const newUser = await DjangoUser.create({
                email,
                username: email,
                first_name,
                last_name,
                phone,
                role: 'INTERPRETER',
                password: 'temp_password_change_required', // Django will require password change
                is_active: true,
                is_staff: false,
                is_superuser: false,
                date_joined: new Date(),
            });
            userId = newUser.id;
        }

        // Create interpreter profile
        const interpreter = await DjangoInterpreter.create({
            user_id: userId,
            first_name,
            last_name,
            email,
            phone,
            date_of_birth,
            address,
            city,
            state,
            zip_code,
            ssn,
            hourly_rate,
            status: 'PENDING',
        });

        // Add languages if provided
        if (languages && languages.length > 0) {
            for (const lang of languages) {
                await DjangoInterpreterLanguage.create({
                    interpreter_id: interpreter.id,
                    language_id: lang.language_id,
                    proficiency_level: lang.proficiency_level || 'NATIVE',
                    is_certified: lang.is_certified || false,
                    is_primary: lang.is_primary || false,
                });
            }
        }

        // Fetch complete profile with associations
        const completeInterpreter = await DjangoInterpreter.findByPk(interpreter.id, {
            include: [
                { model: DjangoUser, as: 'user' },
                {
                    model: DjangoInterpreterLanguage,
                    as: 'languages',
                    include: [{ model: DjangoLanguage, as: 'language' }],
                },
            ],
        });

        res.status(201).json(completeInterpreter);
    } catch (error) {
        console.error('Create Interpreter Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/people/interpreters/:id - Update interpreter
router.put('/interpreters/:id', requireAuth, async (req, res) => {
    try {
        const interpreter = await DjangoInterpreter.findByPk(req.params.id);

        if (!interpreter) {
            return res.status(404).json({ error: 'Interpreter not found' });
        }

        const updates = req.body;
        // Prevent updating user_id directly
        delete updates.user_id;
        delete updates.id;

        await interpreter.update(updates);

        // Fetch updated profile
        const updatedInterpreter = await DjangoInterpreter.findByPk(req.params.id, {
            include: [
                { model: DjangoUser, as: 'user' },
                {
                    model: DjangoInterpreterLanguage,
                    as: 'languages',
                    include: [{ model: DjangoLanguage, as: 'language' }],
                },
            ],
        });

        res.json(updatedInterpreter);
    } catch (error) {
        console.error('Update Interpreter Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PATCH /api/people/interpreters/:id/block - Block/unblock interpreter
router.patch('/interpreters/:id/block', requireAuth, async (req, res) => {
    try {
        const { is_blocked, blocking_reason } = req.body;

        const interpreter = await DjangoInterpreter.findByPk(req.params.id);

        if (!interpreter) {
            return res.status(404).json({ error: 'Interpreter not found' });
        }

        await interpreter.update({
            is_manually_blocked: is_blocked,
            blocking_reason: is_blocked ? blocking_reason : null,
            blocked_at: is_blocked ? new Date() : null,
        });

        res.json(interpreter);
    } catch (error) {
        console.error('Block Interpreter Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// CLIENTS
// ============================================================================

// GET /api/people/clients - List all clients
router.get('/clients', requireAuth, async (req, res) => {
    try {
        const { search, limit = 50, offset = 0 } = req.query;

        let where = {};

        // Search by company name or contact email
        if (search) {
            where[Op.or] = [
                { company_name: { [Op.like]: `%${search}%` } },
                { contact_email: { [Op.like]: `%${search}%` } },
                { contact_name: { [Op.like]: `%${search}%` } },
            ];
        }

        const clients = await DjangoClient.findAll({
            where,
            include: [
                {
                    model: DjangoUser,
                    as: 'user',
                    attributes: ['id', 'email', 'first_name', 'last_name', 'is_active'],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['company_name', 'ASC']],
        });

        const total = await DjangoClient.count({ where });

        res.json({
            clients,
            pagination: {
                total,
                limit: parseInt(limit),
                offset: parseInt(offset),
            },
        });
    } catch (error) {
        console.error('List Clients Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/people/clients/:id - Get client by ID
router.get('/clients/:id', requireAuth, async (req, res) => {
    try {
        const client = await DjangoClient.findByPk(req.params.id, {
            include: [
                {
                    model: DjangoUser,
                    as: 'user',
                    attributes: ['id', 'email', 'first_name', 'last_name', 'phone', 'is_active'],
                },
            ],
        });

        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }

        res.json(client);
    } catch (error) {
        console.error('Get Client Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /api/people/clients - Create new client
router.post('/clients', requireAuth, async (req, res) => {
    try {
        const {
            user_id,
            company_name,
            contact_name,
            contact_email,
            contact_phone,
            billing_address,
            billing_city,
            billing_state,
            billing_zip,
            tax_id,
            credit_limit,
        } = req.body;

        // Create or link user
        let userId = user_id;
        if (!userId) {
            // Create new user for this client
            const names = contact_name ? contact_name.split(' ') : ['', ''];
            const newUser = await DjangoUser.create({
                email: contact_email,
                username: contact_email,
                first_name: names[0] || '',
                last_name: names.slice(1).join(' ') || '',
                phone: contact_phone,
                role: 'CLIENT',
                password: 'temp_password_change_required',
                is_active: true,
                is_staff: false,
                is_superuser: false,
                date_joined: new Date(),
            });
            userId = newUser.id;
        }

        // Create client profile
        const client = await DjangoClient.create({
            user_id: userId,
            company_name,
            contact_name,
            contact_email,
            contact_phone,
            billing_address,
            billing_city,
            billing_state,
            billing_zip,
            tax_id,
            credit_limit: credit_limit || 0,
        });

        // Fetch complete profile
        const completeClient = await DjangoClient.findByPk(client.id, {
            include: [{ model: DjangoUser, as: 'user' }],
        });

        res.status(201).json(completeClient);
    } catch (error) {
        console.error('Create Client Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// PUT /api/people/clients/:id - Update client
router.put('/clients/:id', requireAuth, async (req, res) => {
    try {
        const client = await DjangoClient.findByPk(req.params.id);

        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }

        const updates = req.body;
        delete updates.user_id;
        delete updates.id;

        await client.update(updates);

        const updatedClient = await DjangoClient.findByPk(req.params.id, {
            include: [{ model: DjangoUser, as: 'user' }],
        });

        res.json(updatedClient);
    } catch (error) {
        console.error('Update Client Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ============================================================================
// LANGUAGES (Helper endpoint)
// ============================================================================

// GET /api/people/languages - List all available languages
router.get('/languages', requireAuth, async (req, res) => {
    try {
        const languages = await DjangoLanguage.findAll({
            order: [['name', 'ASC']],
        });
        res.json(languages);
    } catch (error) {
        console.error('List Languages Error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
