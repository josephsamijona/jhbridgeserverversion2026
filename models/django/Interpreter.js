const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const DjangoInterpreter = sequelize.define('DjangoInterpreter', {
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
        profile_image: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        bio: {
            type: DataTypes.TEXT,
            allowNull: true,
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
        certifications: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        specialties: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        availability: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        radius_of_service: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        hourly_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        bank_name: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        account_holder_name: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        routing_number: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        account_number: {
            type: DataTypes.STRING(100),
            allowNull: true,
        },
        account_type: {
            type: DataTypes.STRING(10),
            allowNull: true,
        },
        background_check_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        background_check_status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        w9_on_file: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        contract_acceptance_date: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        contract_rejection_reason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        has_accepted_contract: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        is_dashboard_enabled: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        is_manually_blocked: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        blocked_reason: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        blocked_at: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        blocked_by_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    }, {
        tableName: 'app_interpreter',
        timestamps: false,
        freezeTableName: true,
    });

    DjangoInterpreter.associate = (models) => {
        DjangoInterpreter.belongsTo(models.DjangoUser, {
            foreignKey: 'user_id',
            as: 'user',
        });
        DjangoInterpreter.hasMany(models.DjangoInterpreterLanguage, {
            foreignKey: 'interpreter_id',
            as: 'languages',
        });
    };

    return DjangoInterpreter;
};
