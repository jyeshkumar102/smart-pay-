// Mock DB for transactions
const transactions = [];

exports.sendMoney = async (req, res) => {
    try {
        const { recipient, amount, note, pin } = req.body;
        const userId = req.userData.userId;
        
        // In real app, fetch user and check PIN and balance
        // For mock, we just approve it
        
        const newTransaction = {
            id: Date.now().toString(),
            userId,
            type: 'expense',
            amount: parseFloat(amount),
            title: `Sent to ${recipient}`,
            category: 'Transfer',
            status: 'success',
            date: new Date(),
            note
        };
        
        transactions.push(newTransaction);
        
        res.status(200).json({
            success: true,
            message: 'Payment successful',
            transaction: newTransaction
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Payment failed', error: error.message });
    }
};

exports.addMoney = async (req, res) => {
    try {
        const { amount } = req.body;
        const userId = req.userData.userId;
        
        const newTransaction = {
            id: Date.now().toString(),
            userId,
            type: 'income',
            amount: parseFloat(amount),
            title: 'Added Money',
            category: 'Deposit',
            status: 'success',
            date: new Date()
        };
        
        transactions.push(newTransaction);
        
        res.status(200).json({
            success: true,
            message: 'Money added successfully',
            transaction: newTransaction
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to add money', error: error.message });
    }
};

exports.getTransactions = async (req, res) => {
    try {
        const userId = req.userData.userId;
        const userTransactions = transactions.filter(t => t.userId === userId);
        
        res.status(200).json({
            success: true,
            transactions: userTransactions.sort((a, b) => b.date - a.date)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch transactions', error: error.message });
    }
};
