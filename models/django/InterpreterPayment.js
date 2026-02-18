const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoInterpreterPayment = sequelize.define('DjangoInterpreterPayment', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        interpreter_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_interpreter',
                key: 'id',
            },
        },
        assignment_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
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
        scheduled_date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        processed_date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        proof_of_payment: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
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
        tableName: 'app_interpreterpayment',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoInterpreterPayment.associate = (models) => {
        DjangoInterpreterPayment.belongsTo(models.DjangoInterpreter, {
            foreignKey: 'interpreter_id',
            as: 'interpreter',
        });
    };

    return DjangoInterpreterPayment;
};
