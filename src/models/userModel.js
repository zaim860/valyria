const pool = require('../services/db');

// CREATE user
module.exports.createUser = (data, callback) => {
    const sql = `INSERT INTO User (username, email, password_hash, points, title, highest_title_achieved) VALUES (?, ?, ?, ?, ?, ?)`;
    pool.query(sql, [data.username, data.email, data.password_hash, data.points || 0, 'Novice Apprentice', 'Novice Apprentice'], callback);
};

// GET all users (exclude password_hash)
module.exports.getAllUsers = (callback) => {
    const sql = `SELECT user_id, username, email, points, title, highest_title_achieved FROM User`;
    pool.query(sql, callback);
};

// GET user by ID (exclude password_hash)
module.exports.getUserById = (id, callback) => {
    const sql = `SELECT user_id, username, email, points, title, highest_title_achieved FROM User WHERE user_id = ?`;
    pool.query(sql, [id], callback);
};

// UPDATE user (password_hash optional for password change)
module.exports.updateUser = (id, data, callback) => {
    const hasPassword = data.password_hash != null;
    const sql = hasPassword
        ? `UPDATE User SET username = ?, email = ?, password_hash = ?, points = ?, title = ?, highest_title_achieved = ? WHERE user_id = ?`
        : `UPDATE User SET username = ?, email = ?, points = ?, title = ?, highest_title_achieved = ? WHERE user_id = ?`;
    const params = hasPassword
        ? [data.username, data.email, data.password_hash, data.points, data.title || 'Novice', data.highest_title_achieved || 'Novice', id]
        : [data.username, data.email, data.points, data.title || 'Novice', data.highest_title_achieved || 'Novice', id];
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
    const sql = `SELECT user_id, username, email, password_hash, points, title, highest_title_achieved FROM User WHERE email = ?`;
    pool.query(sql, [email], callback);
};
// UPDATE user's highest title achieved if they've reached a new milestone
module.exports.updateHighestTitle = (id, callback) => {
    // First get current user data
    const getUserSql = `SELECT points, title, highest_title_achieved FROM User WHERE user_id = ?`;
    pool.query(getUserSql, [id], (err, results) => {
        if (err || results.length === 0) return callback(err);
        
        const user = results[0];
        const points = user.points;
        
        // Calculate what title they should have based on current points
        let pointsBasedTitle = 'Novice Apprentice';
        if (points >= 1500) pointsBasedTitle = 'Grand Master';
        else if (points >= 1000) pointsBasedTitle = 'Advanced Mage';
        else if (points >= 600) pointsBasedTitle = 'Skilled Practitioner';
        else if (points >= 300) pointsBasedTitle = 'Dedicated Scholar';
        else if (points >= 100) pointsBasedTitle = 'Aspiring Student';
        
        // Title hierarchy for comparison
        const titleHierarchy = {
            'Novice Apprentice': 1,
            'Aspiring Student': 2,
            'Dedicated Scholar': 3,
            'Skilled Practitioner': 4,
            'Advanced Mage': 5,
            'Grand Master': 6
        };
        
        const pointsBasedLevel = titleHierarchy[pointsBasedTitle] || 1;
        const currentHighestLevel = titleHierarchy[user.highest_title_achieved || 'Novice Apprentice'] || 1;
        
        // Only update if the points-based title is HIGHER than the highest achieved
        if (pointsBasedLevel > currentHighestLevel) {
            // User has reached a new milestone - update both title and highest_title_achieved
            const updateSql = `UPDATE User SET title = ?, highest_title_achieved = ? WHERE user_id = ?`;
            pool.query(updateSql, [pointsBasedTitle, pointsBasedTitle, id], callback);
        } else {
            // User hasn't reached a new milestone
            // Keep their highest achieved title as their current title (no deranking)
            const currentTitle = user.highest_title_achieved || 'Novice Apprentice';
            if (user.title !== currentTitle) {
                // Only update if title doesn't match highest achieved
                const updateSql = `UPDATE User SET title = ? WHERE user_id = ?`;
                pool.query(updateSql, [currentTitle, id], callback);
            } else {
                // No update needed
                callback(null, { affectedRows: 0 });
            }
        }
    });
};