const model = require('../models/userModel');

// Validate request body for creating/updating users
module.exports.validateUserBody = (req, res, next) => {
    const { username, points } = req.body;

    if (req.method === 'POST' && !username) {
        return res.status(400).json({ message: "Username required" });
    }

    if (req.method === 'PUT' && (!username || points === undefined)) {
        return res.status(400).json({ message: "Username and/or points required" });
    }

    next();
};

// Check if username is already taken
module.exports.checkUsernameUnique = (req, res, next) => {
    const { username } = req.body;
    const userId = req.params.user_id; 

    if (!username) return next(); 

    model.isUsernameTaken(username, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        // Conflict occurs if username exists AND it's not the same user (for updates)
        if (results.length > 0 && (!userId || results[0].user_id != userId)) {
            return res.status(409).json({ message: "Username already exists" });
        }

        next();
    });
};
