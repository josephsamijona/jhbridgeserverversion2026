const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoClient = sequelize.define('DjangoClient', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: 'app_user',
                key: 'id',
            },
        },
        company_name: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        address: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        city: {
            type: DataTypes.STRING(100),
            allowNull: false,
        },
        state: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        zip_code: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        email: {
            type: DataTypes.STRING(254),
            allowNull: true,
        },
        billing_address: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        billing_city: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        billing_state: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        billing_zip_code: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        tax_id: {
            type: DataTypes.STRING(50),
            allowNull: true,
        },
        preferred_language_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        credit_limit: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },
        active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    }, {
        tableName: 'app_client',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoClient.associate = (models) => {
        DjangoClient.belongsTo(models.DjangoUser, {
            foreignKey: 'user_id',
            as: 'user',
        });
    };

    return DjangoClient;
};
