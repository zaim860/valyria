const pool = require('../services/db');

// CREATE user
module.exports.createUser = (data, callback) => {
    const sql = `INSERT INTO User (username, points) VALUES (?, ?)`;
    pool.query(sql, [data.username, data.points || 0], callback);
};

// GET all users
module.exports.getAllUsers = (callback) => {
    const sql = `SELECT user_id, username, points FROM User`;
    pool.query(sql, callback);
};

// GET user by ID
module.exports.getUserById = (id, callback) => {
    const sql = `SELECT user_id, username, points FROM User WHERE user_id = ?`;
    pool.query(sql, [id], callback);
};

// UPDATE user
module.exports.updateUser = (id, data, callback) => {
    const sql = `UPDATE User SET username = ?, points = ? WHERE user_id = ?`;
    pool.query(sql, [data.username, data.points, id], callback);
};

// CHECK if username exists (for conflict handling)
module.exports.isUsernameTaken = (username, callback) => {
    const sql = `SELECT user_id FROM User WHERE username = ?`;
    pool.query(sql, [username], callback);
};
