
const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all products
router.get('/', async (req, res) => {
    try {
        const [products] = await db.query(
            'SELECT * FROM products'
        );

        res.json(products);

    } catch (error) {
        console.error('Error fetching products:', error.message);

        res.status(500).json({
            message: 'Failed to fetch products'
        });
    }
});

module.exports = router;
