
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');

router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        console.log('Registration received:', {
            name,
            email,
            phone
        });

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const [existingUser] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            'INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)',
            [name, email, phone, hashedPassword]
        );

        res.status(201).json({
            message: 'Registration successful!'
        });

    } catch (error) {
        console.error('Registration error:', error.message);

        res.status(500).json({
            message: 'Registration failed'
        });
    }
});

router.post('/login', async (req, res) => {

    try {

        // Step 1: Get email and password
        const { email, password } = req.body;

        // Step 2: Check empty fields
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // Step 3: Find user in database
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        // Step 4: Check whether user exists
        if (users.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Step 5: Get user information
        const user = users[0];

        // Step 6: Compare entered password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        // Step 7: Check password result
        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Step 8: Send successful response
        res.json({
            message: 'Login successful!',
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        console.error('Login error:', error.message);

        res.status(500).json({
            message: 'Login failed'
        });

    }

});

module.exports = router;
