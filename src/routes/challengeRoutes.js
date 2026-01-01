const express = require("express");
const router = express.Router();
const controller = require("../controllers/challengeController");

// Challenge CRUD
router.post("/challenges", controller.createChallenge);
router.get("/challenges", controller.getAllChallenges);
router.delete("/challenges/:challenge_id", controller.deleteChallenge);
router.put("/challenges/:challenge_id", controller.updateChallenge);

// User Completions
router.post("/challenges/:challenge_id/completions", controller.createCompletion);
router.get("/challenges/:challenge_id/completions", controller.getChallengeCompletions);

module.exports = router;
