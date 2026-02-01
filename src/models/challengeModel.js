const pool = require("../services/db");


module.exports.getUserById = (id, callback) => {
    const sql = `SELECT user_id, username, email, points FROM User WHERE user_id = ?`;
    pool.query(sql, [id], callback);
};

module.exports.createChallenge = (data, callback) => {
    const sql = `INSERT INTO WellnessChallenge (creator_id, description, points)
                 VALUES (?, ?, ?)`;
    pool.query(sql, [data.user_id, data.description, data.points], callback);
};

module.exports.getAllChallenges = callback => {
    const sql = `SELECT challenge_id, description, creator_id, points FROM WellnessChallenge`;
    pool.query(sql, callback);
};

module.exports.getChallengeById = (id, callback) => {
    const sql = `SELECT * FROM WellnessChallenge WHERE challenge_id = ?`;
    pool.query(sql, [id], callback);
};

module.exports.updateChallenge = (id, data, callback) => {
    const sql = `UPDATE WellnessChallenge 
                 SET description = ?, points = ? 
                 WHERE challenge_id = ? AND creator_id = ?`;
    pool.query(sql, [data.description, data.points, id, data.user_id], callback);
};

module.exports.deleteChallenge = (id, callback) => {
    const sql = `DELETE FROM WellnessChallenge WHERE challenge_id = ?`;
    pool.query(sql, [id], callback);
};

module.exports.deleteCompletionsByChallenge = (id, callback) => {
    const sql = `DELETE FROM UserCompletion WHERE challenge_id = ?`;
    pool.query(sql, [id], callback);
};

/* User Completions */
module.exports.createCompletion = (data, callback) => {
    const sql = `INSERT INTO UserCompletion (challenge_id, user_id, details)
                 VALUES (?, ?, ?)`;
    pool.query(sql, [data.challenge_id, data.user_id, data.details], callback);
};

module.exports.getCompletionsByChallenge = (id, callback) => {
    const sql = `SELECT user_id, details FROM UserCompletion WHERE challenge_id = ?`;
    pool.query(sql, [id], callback);
};

/* Reward Points */
module.exports.addPointsToUser = (user_id, points, callback) => {
    const sql = `UPDATE User SET points = points + ? WHERE user_id = ?`;
    pool.query(sql, [points, user_id], callback);
};
