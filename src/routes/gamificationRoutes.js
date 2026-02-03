const express = require("express");
const router = express.Router();
const controller = require("../controllers/gamificationController");
const { verifyToken } = require("../middleware/authMiddleware");
const {
    checkUserExists,
    validateSpellBody,
    checkSpellExists,
    checkUserOwnsSpell,
    validateSpellCreation,
    validateHouseBody,
    checkHouseExists,
    checkUserInHouse
} = require("../middleware/gamificationMiddleware");


// ========== SPELL ROUTES ==========

// GET all spells (shop)
router.get("/spells", controller.getAllSpells);

// BUY spell
router.post(
    "/users/:user_id/spells",
    verifyToken,
    checkUserExists,
    validateSpellBody,
    checkSpellExists,
    checkUserOwnsSpell,
    controller.buySpell
);

// GET user's spellbook
router.get(
    "/users/:user_id/spells",
    verifyToken,
    checkUserExists,
    controller.getUserSpells
);

// CREATE new spell (Grand Master only)
router.post(
    "/users/:user_id/create-spell",
    verifyToken,
    checkUserExists,
    validateSpellCreation,
    controller.createSpell
);


// ========== HOUSE ROUTES ==========

// GET all houses (shop)
router.get("/houses", controller.getAllHouses);

// JOIN house
router.post(
    "/users/:user_id/houses",
    verifyToken,
    checkUserExists,
    validateHouseBody,
    checkHouseExists,
    checkUserInHouse,
    controller.joinHouse
);

// GET user's houses
router.get(
    "/users/:user_id/houses",
    verifyToken,
    checkUserExists,
    controller.getUserHouses
);


module.exports = router;