const model = require('../models/userModel');

// Validate request body for creating/updating users
module.exports.validateUserBody = (req, res, next) => {
    const { username, email, password, points } = req.body;

    if (req.method === 'POST') {
        if (!username) return res.status(400).json({ message: "Username required" });
        if (!email) return res.status(400).json({ message: "Email required" });
        if (!password || typeof password !== 'string' || password.trim() === '') {
            return res.status(400).json({ message: "Password required" });
        }
    }

    if (req.method === 'PUT') {
        if (!username || !email || points === undefined) {
            return res.status(400).json({ message: "Username, email and points required" });
        }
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

        if (results.length > 0 && (!userId || results[0].user_id != userId)) {
            return res.status(409).json({ message: "Username already exists" });
        }

        next();
    });
};

// Check if email is already taken
module.exports.checkEmailUnique = (req, res, next) => {
    const { email } = req.body;
    const userId = req.params.user_id;

    if (!email) return next();

    model.isEmailTaken(email, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        if (results.length > 0 && (!userId || results[0].user_id != userId)) {
            return res.status(409).json({ message: "Email already exists" });
        }

        next();
    });
};
