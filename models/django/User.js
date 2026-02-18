const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoUser = sequelize.define('DjangoUser', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        password: {
            type: DataTypes.STRING(128),
            allowNull: false,
        },
        last_login: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        is_superuser: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        username: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true,
        },
        first_name: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        last_name: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },
        is_staff: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        date_joined: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        email: {
            type: DataTypes.STRING(254),
            allowNull: false,
            unique: true,
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        role: {
            type: DataTypes.STRING(20),
            allowNull: false,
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
        last_login_ip: {
            type: DataTypes.STRING(39), // IPv6 support
            allowNull: true,
        },
        registration_complete: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        contract_acceptance_date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        is_dashboard_enabled: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    }, {
        tableName: 'app_user',
        timestamps: false, // Django handles timestamps manually
        freezeTableName: true,
    });

    return DjangoUser;
};
