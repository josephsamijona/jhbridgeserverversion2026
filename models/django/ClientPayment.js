const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoClientPayment = sequelize.define('DjangoClientPayment', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_client',
                key: 'id',
            },
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        payment_method: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        invoice_number: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        reference_number: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        processed_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        created_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        updated_at: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
    }, {
        tableName: 'app_clientpayment',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoClientPayment.associate = (models) => {
        DjangoClientPayment.belongsTo(models.DjangoClient, {
            foreignKey: 'client_id',
            as: 'client',
        });
    };

    return DjangoClientPayment;
};
