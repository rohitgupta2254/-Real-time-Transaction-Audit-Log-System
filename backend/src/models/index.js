const sequelize = require('../config/database');
const User = require('./user.model.js');
const Account = require('./account.model');
const Transaction = require('./transaction.model');

// Initialize models
const models = {
    User,
    Account,
    Transaction
};

// Set up associations
Object.values(models).forEach(model => {
    if (model.associate) {
        model.associate(models);
    }
});

models.sequelize = sequelize;

module.exports = models;