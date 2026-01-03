const model = require("../models/gamificationModel");


// ========== SPELL ENDPOINTS ==========

// GET all spells
module.exports.getAllSpells = (req, res) => {
    model.getAllSpells((err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};

// BUY spell (deduct points and add to spellbook)
module.exports.buySpell = (req, res) => {
    const user_id = req.params.user_id;
    const spell_id = req.body.spell_id;
    const spell = req.spell; // from middleware
    const user = req.user; // from middleware

    // Check if user has enough points
    if (user.points < spell.cost) {
        return res.status(400).json({ message: "Not enough points" });
    }

    // Deduct points and add spell
    model.deductPoints(user_id, spell.cost, (err) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        model.addSpellToUser(user_id, spell_id, (err2, result) => {
            if (err2) return res.status(500).json({ message: "Internal Server Error" });

            res.status(201).json({
                message: "Spell purchased successfully",
                spell_id: spell_id,
                name: spell.name,
                cost: spell.cost,
                remaining_points: user.points - spell.cost
            });
        });
    });
};

// GET user's spellbook
module.exports.getUserSpells = (req, res) => {
    const user_id = req.params.user_id;

    model.getUserSpells(user_id, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};


// ========== HOUSE ENDPOINTS ==========

// GET all houses
module.exports.getAllHouses = (req, res) => {
    model.getAllHouses((err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};

// JOIN house (deduct points and add membership)
module.exports.joinHouse = (req, res) => {
    const user_id = req.params.user_id;
    const house_id = req.body.house_id;
    const house = req.house; // from middleware
    const user = req.user; // from middleware

    // Check if user has enough points
    if (user.points < house.cost) {
        return res.status(400).json({ message: "Not enough points" });
    }

    // Deduct points and add membership
    model.deductPoints(user_id, house.cost, (err) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });

        model.addUserToHouse(user_id, house_id, (err2, result) => {
            if (err2) return res.status(500).json({ message: "Internal Server Error" });

            res.status(201).json({
                message: "House joined successfully",
                house_id: house_id,
                name: house.name,
                cost: house.cost,
                remaining_points: user.points - house.cost
            });
        });
    });
};

// GET user's houses
module.exports.getUserHouses = (req, res) => {
    const user_id = req.params.user_id;

    model.getUserHouses(user_id, (err, results) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        res.status(200).json(results);
    });
};