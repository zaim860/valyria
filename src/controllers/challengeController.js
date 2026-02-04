const model = require("../models/challengeModel");


// 1. CREATE CHALLENGE
module.exports.createChallenge = (req, res) => {
    const { user_id, description, points } = req.body;

   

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

  

    model.deleteCompletionsByChallenge(id, () => {
        model.deleteChallenge(id, (err2) => {
            if (err2) return res.status(500).json({ message: "Internal Server Error" });
            return res.status(204).send();
        });
    });
};


// 4. UPDATE CHALLENGE
module.exports.updateChallenge = (req, res) => {
    const id = req.params.challenge_id;
    const { user_id, description, points } = req.body;

 

    model.updateChallenge(id, { user_id, description, points }, (err2) => {
        if (err2) return res.status(500).json({ message: "Internal Server Error" });

        res.status(200).json({
            challenge_id: parseInt(id),
            creator_id: user_id,
            description,
            points
        });
    });
};


// 5. CREATE COMPLETION
module.exports.createCompletion = (req, res) => {
    const challenge_id = req.params.challenge_id;
    const { user_id, details } = req.body;
    const pointsToAdd = req.challenge.points;

    model.createCompletion({ challenge_id, user_id, details }, (err3, result) => {
        if (err3) return res.status(500).json({ message: "Internal Server Error" });

        model.addPointsToUser(user_id, pointsToAdd, (err) => {
            if (err) return res.status(500).json({ message: "Internal Server Error" });
            
            // Update title after adding points (same as shop does after deducting)
            const userModel = require('../models/userModel');
            userModel.updateHighestTitle(user_id, (titleErr) => {
                if (titleErr) console.error("Error updating title after earning points:", titleErr);
                // Continue regardless of title update success
                
                return res.status(201).json({
                    completion_id: result.insertId,
                    challenge_id,
                    user_id,
                    details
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
