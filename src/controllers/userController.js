const model = require('../models/userModel');

// Create User
module.exports.createUser = (req, res) => {
    const username = req.body.username;
    if (!username) return res.status(400).json({ message: "Username required" });

    model.isUsernameTaken(username, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (results.length > 0) return res.status(409).json({ message: "Username already exists" });

        model.createUser({ username }, (err, result) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });

            res.status(201).json({ user_id: result.insertId, username, points: 0 });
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
    const { username, points } = req.body;

    if (!username || points === undefined) return res.status(400).json({ message: "Username and points required" });

    model.isUsernameTaken(username, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (results.length > 0 && results[0].user_id != id) return res.status(409).json({ message: "Username already exists" });

        model.updateUser(id, { username, points }, (err, result) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });
            if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

            res.status(200).json({ user_id: parseInt(id), username, points });
        });
    });
};

// Delete User
module.exports.deleteUser = (req, res) => {
    const id = req.params.user_id;
    model.deleteUser(id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ message: "User deleted successfully", user_id: id });
    });
};
