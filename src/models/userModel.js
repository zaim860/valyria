const pool = require('../services/db');

// CREATE user
module.exports.createUser = (data, callback) => {
    const sql = `INSERT INTO User (username, email, password_hash, points) VALUES (?, ?, ?, ?)`;
    pool.query(sql, [data.username, data.email, data.password_hash, data.points || 0], callback);
};

// GET all users (exclude password_hash)
module.exports.getAllUsers = (callback) => {
    const sql = `SELECT user_id, username, email, points, title FROM User`;
    pool.query(sql, callback);
};

// GET user by ID (exclude password_hash)
module.exports.getUserById = (id, callback) => {
    const sql = `SELECT user_id, username, email, points, title FROM User WHERE user_id = ?`;
    pool.query(sql, [id], callback);
};

// UPDATE user (password_hash optional for password change)
module.exports.updateUser = (id, data, callback) => {
    const hasPassword = data.password_hash != null;
    const sql = hasPassword
        ? `UPDATE User SET username = ?, email = ?, password_hash = ?, points = ?, title = ? WHERE user_id = ?`
        : `UPDATE User SET username = ?, email = ?, points = ?, title = ? WHERE user_id = ?`;
    const params = hasPassword
        ? [data.username, data.email, data.password_hash, data.points, data.title || 'Novice', id]
        : [data.username, data.email, data.points, data.title || 'Novice', id];
    pool.query(sql, params, callback);
};

// CHECK if username exists (for conflict handling)
module.exports.isUsernameTaken = (username, callback) => {
    const sql = `SELECT user_id FROM User WHERE username = ?`;
    pool.query(sql, [username], callback);
};

// CHECK if email exists (for conflict handling)
module.exports.isEmailTaken = (email, callback) => {
    const sql = `SELECT user_id FROM User WHERE email = ?`;
    pool.query(sql, [email], callback);
};

// GET user by email (includes password_hash for login)
module.exports.getUserByEmail = (email, callback) => {
    const sql = `SELECT user_id, username, email, password_hash, points, title FROM User WHERE email = ?`;
    pool.query(sql, [email], callback);
};
