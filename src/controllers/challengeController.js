const model = require("../models/challengeModel");

// 1. CREATE CHALLENGE
module.exports.createChallenge = (req, res) => {
    const { user_id, description, points } = req.body;

    if (!user_id || !description || points === undefined) {
        return res.status(400).json({ message: "user_id, description and points required" });
    }

    model.createChallenge({ user_id, description, points }, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        res.status(201).json({
            challenge_id: result.insertId,
            creator_id: user_id,
            description,
            points
        });
    });
};

// 2. GET ALL CHALLENGES
module.exports.getAllChallenges = (req, res) => {
    model.getAllChallenges((err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};

// 3. DELETE CHALLENGE
module.exports.deleteChallenge = (req, res) => {
    const id = req.params.challenge_id;

    model.getChallengeById(id, (err, check) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (check.length === 0) return res.status(404).json({ message: "Challenge not found" });

        // Delete completions first
        model.deleteCompletionsByChallenge(id, () => {
            model.deleteChallenge(id, (err2) => {
                if (err2) return res.status(500).json({ message: "Internal Server Error" });
                return res.status(204).send();
            });
        });
    });
};

// 4. UPDATE CHALLENGE
module.exports.updateChallenge = (req, res) => {
    const id = req.params.challenge_id;
    const { user_id, description, points } = req.body;

    if (!user_id || !description || points === undefined) {
        return res.status(400).json({ message: "user_id, description and points required" });
    }

    model.getChallengeById(id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length === 0) return res.status(404).json({ message: "Challenge not found" });

        if (result[0].creator_id != user_id) {
            return res.status(403).json({ message: "Forbidden - Not challenge owner" });
        }

        model.updateChallenge(id, { user_id, description, points }, (err2) => {
            if (err2) return res.status(500).json({ message: "Internal Server Error" });

            res.status(200).json({
                challenge_id: parseInt(id),
                creator_id: user_id,
                description,
                points
            });
        });
    });
};

// 5. CREATE COMPLETION
module.exports.createCompletion = (req, res) => {
    const challenge_id = req.params.challenge_id;
    const { user_id, details } = req.body;

    if (!user_id || !details) {
        return res.status(400).json({ message: "user_id and details required" });
    }

    // 1. Validate challenge exists
    model.getChallengeById(challenge_id, (err, challenge) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (challenge.length === 0) return res.status(404).json({ message: "Challenge not found" });

        const pointsToAdd = challenge[0].points;

        // 2. Validate user exists
        model.getUserById(user_id, (err2, userResult) => {
            if (err2) return res.status(500).json({ message: "Internal Server Error" });
            if (userResult.length === 0) {
                return res.status(404).json({ message: "User not found" });
            }

            // 3. Create completion
            model.createCompletion({ challenge_id, user_id, details }, (err3, result) => {
                if (err3) return res.status(500).json({ message: "Internal Server Error" });

                // 4. Add points
                model.addPointsToUser(user_id, pointsToAdd, () => {
                    return res.status(201).json({
                        completion_id: result.insertId,
                        challenge_id,
                        user_id,
                        details
                    });
                });
            });
        });
    });
};


// 6. GET COMPLETIONS FOR A CHALLENGE
module.exports.getChallengeCompletions = (req, res) => {
    const id = req.params.challenge_id;

    model.getCompletionsByChallenge(id, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (results.length === 0) return res.status(404).json({ message: "No attempts found" });

        res.status(200).json(results);
    });
};
