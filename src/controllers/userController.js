const bcrypt = require('bcrypt');
const model = require('../models/userModel');
const { generateToken } = require('../middleware/authMiddleware');

// Create User
module.exports.createUser = (req, res) => {
    const { username, email, password } = req.body;

    bcrypt.hash(password, 10, (err, password_hash) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        model.createUser({ username, email, password_hash }, (err, result) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });

            // Return complete user data including title information
            res.status(201).json({ 
                user_id: result.insertId, 
                username, 
                email, 
                points: 0,
                title: 'Novice Apprentice',
                highest_title_achieved: 'Novice Apprentice'
            });
        });
    });
};

// Get All Users
module.exports.getAllUsers = (req, res) => {
    model.getAllUsers((err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};

// Get User by ID
module.exports.getUserById = (req, res) => {
    const id = req.params.user_id;
    model.getUserById(id, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (results.length === 0) return res.status(404).json({ message: "User not found" });

        res.status(200).json(results[0]);
    });
};

// Update User
module.exports.updateUser = (req, res) => {
    const id = req.params.user_id;
    const { username, email, points, password } = req.body;

    const doUpdate = (password_hash) => {
        const data = { username, email, points };
        if (password_hash != null) data.password_hash = password_hash;

        model.updateUser(id, data, (err, result) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });
            if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

            // Update title based on new points if points were changed
            if (points !== undefined) {
                model.updateHighestTitle(id, (titleErr) => {
                    if (titleErr) console.error("Error updating title:", titleErr);
                    // Continue regardless of title update success
                    res.status(200).json({ user_id: parseInt(id), username, email, points });
                });
            } else {
                res.status(200).json({ user_id: parseInt(id), username, email, points });
            }
        });
    };

    if (password && password.trim() !== '') {
        bcrypt.hash(password, 10, (err, password_hash) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });
            doUpdate(password_hash);
        });
    } else {
        doUpdate(null);
    }
};

// Login
module.exports.login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
    }

    model.getUserByEmail(email, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (results.length === 0) return res.status(401).json({ message: "Invalid email or password" });

        const user = results[0];
        bcrypt.compare(password, user.password_hash, (err, ok) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });
            if (!ok) return res.status(401).json({ message: "Invalid email or password" });

            // Update user's title before sending response
            model.updateHighestTitle(user.user_id, (titleErr) => {
                if (titleErr) console.error("Error updating title on login:", titleErr);
                
                // Get updated user data
                model.getUserById(user.user_id, (getUserErr, updatedResults) => {
                    if (getUserErr) {
                        // Fallback to original user data if update fails
                        const { password_hash, ...safeUser } = user;
                        const token = generateToken(safeUser);
                        return res.status(200).json({ 
                            user: safeUser,
                            token: token,
                            message: "Login successful"
                        });
                    }
                    
                    const updatedUser = updatedResults[0];
                    const { password_hash, ...safeUser } = updatedUser;
                    const token = generateToken(safeUser);
                    
                    res.status(200).json({ 
                        user: safeUser,
                        token: token,
                        message: "Login successful"
                    });
                });
            });
        });
    });
};