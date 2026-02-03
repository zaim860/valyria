const model = require("../models/gamificationModel");


// ========== SPELL ENDPOINTS ==========

// GET all spells
module.exports.getAllSpells = (req, res) => {
    model.getAllSpells((err, results) => {
        if (err) {
            console.error("Error in getAllSpells:", err);
            return res.status(500).json({ message: "Internal Server Error" });
        }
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

// CREATE new spell (Grand Master only)
module.exports.createSpell = (req, res) => {
    const user_id = req.params.user_id;
    const { name, description, cost } = req.body;
    const user = req.user; // from middleware

    // Check if user has ever achieved Grand Master status OR currently has 1500+ points
    const isGrandMaster = user.highest_title_achieved === 'Grand Master' || user.points >= 1500;
    
    if (!isGrandMaster) {
        return res.status(403).json({ message: "Only Grand Masters can create spells" });
    }

    const spellData = {
        name,
        description,
        cost: parseInt(cost),
        creator_id: user_id
    };

    model.createSpell(spellData, (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: "Spell name already exists" });
            }
            return res.status(500).json({ message: "Internal Server Error" });
        }

        res.status(201).json({
            message: "Spell created successfully",
            spell_id: result.insertId,
            name: spellData.name,
            description: spellData.description,
            cost: spellData.cost
        });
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