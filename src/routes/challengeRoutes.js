const express = require("express");
const router = express.Router();
const controller = require("../controllers/challengeController");
const { verifyToken } = require("../middleware/authMiddleware");

const {checkUserExists , checkChallengeExists,checkChallengeOwner,validateChallengeBody} = require("../middleware/challengeMiddleware");

// CREATE challenge
router.post(
    "/challenges",
    verifyToken,
    checkUserExists,
    validateChallengeBody,
    controller.createChallenge
);
// GET all
router.get("/challenges", controller.getAllChallenges);
// DELETE challenge
router.delete(
    "/challenges/:challenge_id",
    verifyToken,
    checkChallengeExists,
    controller.deleteChallenge
);
// UPDATE challenge
router.put(
    "/challenges/:challenge_id",
    verifyToken,
    checkUserExists,
    checkChallengeExists,
    checkChallengeOwner,
    validateChallengeBody,
    controller.updateChallenge
);
// CREATE completion
router.post("/challenges/:challenge_id",
    verifyToken,
    checkUserExists,
    checkChallengeExists,
    controller.createCompletion
);
// GET completions
router.get(
    "/challenges/:challenge_id",
    checkChallengeExists,
    controller.getChallengeCompletions
);

module.exports = router;
