
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Create a new customer order
router.post('/', async (req, res) => {
    const connection = await db.getConnection();

    try {
        const {
            user_id,
            items,
            shipping_address
        } = req.body;

        // Validate input
        if (
            !user_id ||
            !items ||
            items.length === 0 ||
            !shipping_address
        ) {
            return res.status(400).json({
                message: 'All order details are required'
            });
        }

        // Calculate total amount on the server
        const totalAmount = items.reduce((total, item) => {
            const quantity = Number(item.quantity);
            const price = Number(item.price);

            if (
                !Number.isInteger(quantity) ||
                quantity <= 0 ||
                !Number.isFinite(price) ||
                price < 0
            ) {
                throw new Error('Invalid product quantity or price');
            }

            return total + (quantity * price);
        }, 0);

        await connection.beginTransaction();

        // Insert order
        const [orderResult] = await connection.query(
            `INSERT INTO orders
            (user_id, total_amount, order_status, payment_status, shipping_address)
            VALUES (?, ?, 'Pending', 'Pending', ?)`,
            [user_id, totalAmount, shipping_address]
        );

        const orderId = orderResult.insertId;

        // Insert order items
        for (const item of items) {
            await connection.query(
                `INSERT INTO order_items
                (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    Number(item.quantity),
                    Number(item.price)
                ]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: 'Order placed successfully!',
            order_id: orderId,
            total_amount: totalAmount
        });

    } catch (error) {
        await connection.rollback();

        console.error('Order error:', error.message);

        res.status(500).json({
            message: 'Failed to place order'
        });

    } finally {
        connection.release();
    }
});
// Get order history for a customer
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const [orders] = await db.query(
            `SELECT
                o.id AS order_id,
                o.user_id,
                o.total_amount,
                o.order_status,
                o.payment_status,
                o.shipping_address,
                o.created_at,
                oi.product_id,
                oi.quantity,
                oi.price,
                p.name AS product_name
            FROM orders o
            JOIN order_items oi ON o.id = oi.order_id
            JOIN products p ON oi.product_id = p.id
            WHERE o.user_id = ?
            ORDER BY o.created_at DESC`,
            [userId]
        );

        res.status(200).json(orders);

    } catch (error) {
        console.error('Order history error:', error.message);

        res.status(500).json({
            message: 'Failed to fetch order history'
        });
    }
});

// Cancel a pending customer order
router.put('/cancel/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        const [result] = await db.query(
            `UPDATE orders
             SET order_status = 'Cancelled'
             WHERE id = ?
             AND user_id = ?
             AND order_status = 'Pending'`,
            [orderId, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: 'Order cannot be cancelled'
            });
        }

        res.json({
            message: 'Order cancelled successfully!'
        });

    } catch (error) {
        console.error('Cancel order error:', error.message);

        res.status(500).json({
            message: 'Failed to cancel order'
        });
    }
});


module.exports = router;
