// middleware/challengeMiddleware.js
const model = require("../models/challengeModel");

module.exports.checkUserExists = (req, res, next) => {
    const user_id = req.body.user_id;

    if (!user_id) {
        return res.status(400).json({ message: "user_id required" });
    }

    model.getUserById(user_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        if (result.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        next();
    });
};


module.exports.checkChallengeExists = (req, res, next) => {
    const challenge_id = req.params.challenge_id;

    model.getChallengeById(challenge_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        if (result.length === 0) {
            return res.status(404).json({ message: "Challenge not found" });
        }

        req.challenge = result[0]; // store for next middleware/controller
        next();
    });
};

module.exports.checkChallengeOwner = (req, res, next) => {
    const user_id = req.body.user_id;

    if (req.challenge.creator_id != user_id) {
        return res.status(403).json({ message: "Forbidden - Not challenge owner" });
    }

    next();
};

module.exports.validateChallengeBody = (req, res, next) => {
    const { description, points } = req.body;

    if (!description || points === undefined) {
        return res.status(400).json({ message: "description and points required" });
    }

    next();
};
