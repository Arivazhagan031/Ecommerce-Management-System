
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create payment
router.post('/', async (req, res) => {
    let connection;

    try {
        const {
            order_id,
            payment_method
        } = req.body;

        if (!order_id || !payment_method) {
            return res.status(400).json({
                message: 'Order ID and payment method are required'
            });
        }

        if (!['COD', 'Online'].includes(payment_method)) {
            return res.status(400).json({
                message: 'Invalid payment method'
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        // Find the order
        const [orders] = await connection.query(
            'SELECT * FROM orders WHERE id = ? FOR UPDATE',
            [order_id]
        );

        if (orders.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: 'Order not found'
            });
        }

        const order = orders[0];

        if (order.order_status === 'Cancelled') {
            await connection.rollback();

            return res.status(400).json({
                message: 'Cancelled orders cannot be paid'
            });
        }

        // Check existing payment
        const [existingPayments] = await connection.query(
            'SELECT id FROM payments WHERE order_id = ?',
            [order_id]
        );

        if (existingPayments.length > 0) {
            await connection.rollback();

            return res.status(400).json({
                message: 'Payment already exists for this order'
            });
        }

        // COD remains pending.
        // Online is a simulated successful payment for this college project.
        const paymentStatus =
            payment_method === 'Online' ? 'Paid' : 'Pending';

        const transactionId =
            payment_method === 'Online'
                ? 'DEMO-' + Date.now()
                : null;

        // Save payment
        const [result] = await connection.query(
            `INSERT INTO payments
            (order_id, payment_method, transaction_id, amount, payment_status)
            VALUES (?, ?, ?, ?, ?)`,
            [
                order_id,
                payment_method,
                transactionId,
                order.total_amount,
                paymentStatus
            ]
        );

        // Update order payment status
        await connection.query(
            'UPDATE orders SET payment_status = ? WHERE id = ?',
            [paymentStatus, order_id]
        );

        await connection.commit();

        res.status(201).json({
            message: 'Payment recorded successfully',
            payment_id: result.insertId,
            order_id: order_id,
            amount: order.total_amount,
            payment_method: payment_method,
            payment_status: paymentStatus,
            transaction_id: transactionId
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error('Payment error:', error.message);

        res.status(500).json({
            message: 'Failed to process payment'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

module.exports = router;
