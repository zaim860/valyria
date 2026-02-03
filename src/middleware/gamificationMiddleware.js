const model = require("../models/gamificationModel");


// ========== USER CHECKS ==========

module.exports.checkUserExists = (req, res, next) => {
    const user_id = req.params.user_id;

    model.getUserById(user_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = result[0]; // Store user data for controller
        next();
    });
};


// ========== SPELL CHECKS ==========

module.exports.validateSpellBody = (req, res, next) => {
    const { spell_id } = req.body;

    if (!spell_id) {
        return res.status(400).json({ message: "spell_id required" });
    }

    next();
};


module.exports.checkSpellExists = (req, res, next) => {
    const spell_id = req.body.spell_id;

    model.getSpellById(spell_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length === 0) {
            return res.status(404).json({ message: "Spell not found" });
        }

        req.spell = result[0]; // Store spell data for controller
        next();
    });
};

module.exports.checkUserOwnsSpell = (req, res, next) => {
    const user_id = req.params.user_id;
    const spell_id = req.body.spell_id;

    model.userOwnsSpell(user_id, spell_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length > 0) {
            return res.status(409).json({ message: "User already owns this spell" });
        }

        next();
    });
};

// Validate spell creation body
module.exports.validateSpellCreation = (req, res, next) => {
    const { name, description, cost } = req.body;
    
    if (!name || !description || !cost) {
        return res.status(400).json({ message: "Name, description, and cost are required" });
    }
    
    if (isNaN(cost) || parseInt(cost) < 1) {
        return res.status(400).json({ message: "Cost must be a positive number" });
    }
    
    if (name.length > 255) {
        return res.status(400).json({ message: "Name must be 255 characters or less" });
    }
    
    next();
};


// ========== HOUSE CHECKS ==========

module.exports.validateHouseBody = (req, res, next) => {
    const { house_id } = req.body;

    if (!house_id) {
        return res.status(400).json({ message: "house_id required" });
    }

    next();
};

module.exports.checkHouseExists = (req, res, next) => {
    const house_id = req.body.house_id;

    model.getHouseById(house_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length === 0) {
            return res.status(404).json({ message: "House not found" });
        }

        req.house = result[0]; // Store house data for controller
        next();
    });
};

module.exports.checkUserInHouse = (req, res, next) => {
    const user_id = req.params.user_id;
    const house_id = req.body.house_id;

    model.userInHouse(user_id, house_id, (err, result) => {
        if (err) return res.status(500).json({ message: "Internal Server Error" });
        if (result.length > 0) {
            return res.status(409).json({ message: "User already in this house" });
        }

        next();
    });
};