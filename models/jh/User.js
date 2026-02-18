const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

module.exports = (sequelize) => {
    const JhUser = sequelize.define('JhUser', {
        id: {
            type: DataTypes.UUID,
            primaryKey: true,
            defaultValue: DataTypes.UUIDV4,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        role: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'ADMIN',
        },
    }, {
        tableName: 'jh_users',
        timestamps: true,
    });

    // Instance methods
    JhUser.prototype.validatePassword = async function (password) {
        return await bcrypt.compare(password, this.passwordHash);
    };

    // Class methods
    JhUser.hashPassword = async function (password) {
        return await bcrypt.hash(password, 10);
    };

    return JhUser;
};
