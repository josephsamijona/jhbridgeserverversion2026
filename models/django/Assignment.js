const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoAssignment = sequelize.define('DjangoAssignment', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        interpreter_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'app_interpreter',
                key: 'id',
            },
        },
        client_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'app_client',
                key: 'id',
            },
        },
        service_type_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        start_time: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        end_time: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        location: {
            type: DataTypes.STRING(200),
            allowNull: false,
        },
        address: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        interpreter_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        client_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        is_paid: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        paid_at: {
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
        tableName: 'app_assignment',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoAssignment.associate = (models) => {
        DjangoAssignment.belongsTo(models.DjangoInterpreter, {
            foreignKey: 'interpreter_id',
            as: 'interpreter',
        });
        DjangoAssignment.belongsTo(models.DjangoClient, {
            foreignKey: 'client_id',
            as: 'client',
        });
    };

    return DjangoAssignment;
};
