const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Account = sequelize.define('Account', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    account_number: {
        type: DataTypes.STRING(20),
        unique: true,
        allowNull: false,
        validate: {
            len: [5, 20]
        }
    },
    balance: {
        type: DataTypes.DECIMAL(15, 2),
        defaultValue: 0.00,
        validate: {
            min: 0
        }
    },
    currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'USD',
        validate: {
            len: [3, 3]
        }
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'accounts',
    timestamps: true,
    indexes: [
        {
            fields: ['user_id']
        },
        {
            fields: ['account_number']
        }
    ]
});

module.exports = Account;