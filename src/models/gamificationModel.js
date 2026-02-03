const pool = require('../services/db');

// ========== SPELL OPERATIONS ==========

// GET all spells
module.exports.getAllSpells = (callback) => {
    const sql = `SELECT spell_id, name, description, cost FROM Spell`;
    pool.query(sql, callback);
};

// GET spell by ID
module.exports.getSpellById = (id, callback) => {
    const sql = `SELECT spell_id, name, description, cost FROM Spell WHERE spell_id = ?`;
    pool.query(sql, [id], callback);
};

// CREATE new spell (Grand Master only)
module.exports.createSpell = (data, callback) => {
    const sql = `INSERT INTO Spell (name, description, cost, creator_id) VALUES (?, ?, ?, ?)`;
    pool.query(sql, [data.name, data.description, data.cost, data.creator_id], callback);
};

// CHECK if user already owns spell
module.exports.userOwnsSpell = (user_id, spell_id, callback) => {
    const sql = `SELECT * FROM UserSpellbook WHERE user_id = ? AND spell_id = ?`;
    pool.query(sql, [user_id, spell_id], callback);
};

// ADD spell to user's spellbook
module.exports.addSpellToUser = (user_id, spell_id, callback) => {
    const sql = `INSERT INTO UserSpellbook (user_id, spell_id) VALUES (?, ?)`;
    pool.query(sql, [user_id, spell_id], callback);
};

// GET user's spellbook
module.exports.getUserSpells = (user_id, callback) => {
    const sql = `
        SELECT s.spell_id, s.name, s.description, s.cost, us.acquired_at
        FROM UserSpellbook us
        JOIN Spell s ON us.spell_id = s.spell_id
        WHERE us.user_id = ?
    `;
    pool.query(sql, [user_id], callback);
};


// ========== HOUSE OPERATIONS ==========

// GET all houses
module.exports.getAllHouses = (callback) => {
    const sql = `SELECT house_id, name, description, cost FROM House`;
    pool.query(sql, callback);
};

// GET house by ID
module.exports.getHouseById = (id, callback) => {
    const sql = `SELECT house_id, name, description, cost FROM House WHERE house_id = ?`;
    pool.query(sql, [id], callback);
};

// CHECK if user already in house
module.exports.userInHouse = (user_id, house_id, callback) => {
    const sql = `SELECT * FROM UserHouseMembership WHERE user_id = ? AND house_id = ?`;
    pool.query(sql, [user_id, house_id], callback);
};

// ADD user to house
module.exports.addUserToHouse = (user_id, house_id, callback) => {
    const sql = `INSERT INTO UserHouseMembership (user_id, house_id) VALUES (?, ?)`;
    pool.query(sql, [user_id, house_id], callback);
};

// GET user's houses
module.exports.getUserHouses = (user_id, callback) => {
    const sql = `
        SELECT h.house_id, h.name, h.description, h.cost, uhm.joined_at
        FROM UserHouseMembership uhm
        JOIN House h ON uhm.house_id = h.house_id
        WHERE uhm.user_id = ?
    `;
    pool.query(sql, [user_id], callback);
};


// ========== USER OPERATIONS ==========

// GET user by ID (for points check)
module.exports.getUserById = (id, callback) => {
    const sql = `SELECT user_id, username, email, points, title, highest_title_achieved FROM User WHERE user_id = ?`;
    pool.query(sql, [id], callback);
};

// DEDUCT points from user
module.exports.deductPoints = (user_id, points, callback) => {
    const sql = `UPDATE User SET points = points - ? WHERE user_id = ?`;
    pool.query(sql, [points, user_id], (err, result) => {
        if (err) return callback(err);
        
        // After deducting points, update title to maintain highest achieved
        const userModel = require('./userModel');
        userModel.updateHighestTitle(user_id, (titleErr) => {
            if (titleErr) console.error("Error updating title after point deduction:", titleErr);
            // Continue regardless of title update success
            callback(null, result);
        });
    });
};