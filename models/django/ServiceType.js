const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoServiceType = sequelize.define('DjangoServiceType', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        base_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        minimum_hours: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 2,
        },
        cancellation_policy: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    }, {
        tableName: 'app_servicetype',
        timestamps: false,
        freezeTableName: true,
    });

    return DjangoServiceType;
};
