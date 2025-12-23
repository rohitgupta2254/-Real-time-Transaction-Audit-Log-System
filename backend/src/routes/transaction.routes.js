const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transaction.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { transferValidation, validate } = require('../middleware/validation.middleware');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Transfer funds
router.post('/transfer', transferValidation, validate, transactionController.transferFunds);

// Get transaction history
router.get('/history', transactionController.getTransactionHistory);

// Get balance
router.get('/balance', transactionController.getBalance);

module.exports = router;