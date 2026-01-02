const pool = require("../services/db");

const SQLSTATEMENT = `

DROP TABLE IF EXISTS UserSpellbook;
DROP TABLE IF EXISTS Spell;
DROP TABLE IF EXISTS UserHouseMembership;
DROP TABLE IF EXISTS House;
DROP TABLE IF EXISTS UserProfile;

DROP TABLE IF EXISTS UserCompletion;
DROP TABLE IF EXISTS WellnessChallenge;
DROP TABLE IF EXISTS User;

-- ==============================
-- CORE TABLES (from Section B)
-- ==============================

CREATE TABLE User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    points INT DEFAULT 0
);

CREATE TABLE WellnessChallenge (
    challenge_id INT AUTO_INCREMENT PRIMARY KEY,
    creator_id INT NOT NULL,
    description TEXT NOT NULL,
    points INT NOT NULL,
    FOREIGN KEY (creator_id) REFERENCES User(user_id)
);

CREATE TABLE UserCompletion (
    completion_id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    user_id INT NOT NULL,
    details TEXT,
    FOREIGN KEY (challenge_id) REFERENCES WellnessChallenge(challenge_id),
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);

-- ==============================
-- GAMIFICATION TABLES
-- ==============================

CREATE TABLE UserProfile (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    level INT DEFAULT 1,
    experience INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE
);

CREATE TABLE House (
    house_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    cost INT NOT NULL
);

CREATE TABLE UserHouseMembership (
    membership_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    house_id INT NOT NULL,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE,
    FOREIGN KEY (house_id) REFERENCES House(house_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_house (user_id, house_id)
);

CREATE TABLE Spell (
    spell_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    cost INT NOT NULL
);

CREATE TABLE UserSpellbook (
    spellbook_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    spell_id INT NOT NULL,
    acquired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE CASCADE,
    FOREIGN KEY (spell_id) REFERENCES Spell(spell_id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_spell (user_id, spell_id)
);

-- ==============================
-- SAMPLE DATA (Spells Only)
-- ==============================

INSERT INTO House (name, description, cost)
VALUES
    ('Arcana', 'Masters of elemental magic and raw power', 100),
    ('Umbra', 'Specialists in shadow magic and stealth', 100),
    ('Lumina', 'Wielders of light and healing magic', 100),
    ('Tempest', 'Controllers of weather and storms', 150);

INSERT INTO Spell (name, description, cost)
VALUES
    ('Light Beam', 'A small burst of magical light', 20),
    ('Shadow Blink', 'Teleport a short distance', 30),
    ('Healing Touch', 'Restore a small amount of health', 25),
    ('Fireball', 'Launch a ball of flames at your enemy', 50),
    ('Ice Shield', 'Create a protective barrier of ice', 45),
    ('Lightning Strike', 'Call down a bolt of lightning', 75),
    ('Time Warp', 'Slow down time around you', 100);
`;



pool.query(SQLSTATEMENT, (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Magical Academia Tables created successfully!", results);
  }
  process.exit();
});
