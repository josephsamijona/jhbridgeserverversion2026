const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.MYSQL_URL, {
    dialect: 'mysql',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false, // For Railway
        },
    },
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
    logging: false, // Disable SQL logging
});

// Test the connection
sequelize
    .authenticate()
    .then(() => {
        console.log('✅ MySQL connection established successfully');
    })
    .catch((err) => {
        console.error('❌ Unable to connect to MySQL:', err);
    });

module.exports = sequelize;
