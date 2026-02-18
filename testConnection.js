// Load environment variables
require('dotenv').config();

// Test MySQL connection and Sequelize models
const db = require('./services/db');
const models = require('./models');

(async () => {
    try {
        await db.authenticate();
        console.log('✅ Connection successful!');

        console.log('\n📦 Available models:');
        Object.keys(models).forEach((modelName) => {
            if (modelName !== 'sequelize') {
                console.log(`  - ${modelName}`);
            }
        });

        console.log('\n✅ Test complete. Exiting...');
        process.exit(0);
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
})();
