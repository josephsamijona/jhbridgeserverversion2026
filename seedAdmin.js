require('dotenv').config();
const { JhUser } = require('./models');
const sequelize = require('./services/db');

async function seedAdmin() {
    const email = process.env.ADMIN_EMAIL || 'admin@jhbridgetranslation.com';
    const password = process.env.ADMIN_PASSWORD || 'Admin123!'; // Default password

    console.log(`🌱 Seeding admin user: ${email}...`);

    try {
        // Ensure database connection
        await sequelize.authenticate();
        console.log('✅ MySQL connection established');

        // Sync JH tables (creates if not exists)
        await sequelize.sync({ alter: true });
        console.log('✅ Tables synchronized');

        // Check if admin already exists
        const existingAdmin = await JhUser.findOne({ where: { email } });

        if (existingAdmin) {
            console.log('⚠️  Admin user already exists. Skipping seed.');
            return;
        }

        // Hash password and create admin user
        const passwordHash = await JhUser.hashPassword(password);

        const adminUser = await JhUser.create({
            email,
            passwordHash,
            name: 'JH Bridge Admin',
            role: 'ADMIN',
        });

        console.log('✅ Admin user seeded successfully');
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${password}`);
        console.log(`   User ID: ${adminUser.id}`);
        console.log('\n⚠️  PLEASE CHANGE YOUR PASSWORD AFTER FIRST LOGIN.');
    } catch (error) {
        console.error('❌ Error seeding admin user:', error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

seedAdmin();
