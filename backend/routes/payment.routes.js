const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware); // Protect all payment routes

router.post('/send', paymentController.sendMoney);
router.post('/add', paymentController.addMoney);
router.get('/transactions', paymentController.getTransactions);

module.exports = router;
