const pool = require("../services/db");

const SQLSTATEMENT = `


DROP TABLE IF EXISTS UserSpellbook;
DROP TABLE IF EXISTS Spell;
DROP TABLE IF EXISTS UserProfile;

DROP TABLE IF EXISTS UserCompletion;
DROP TABLE IF EXISTS WellnessChallenge;
DROP TABLE IF EXISTS User;

CREATE TABLE User (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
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










CREATE TABLE UserProfile (
    profile_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    house VARCHAR(255),
    mana INT DEFAULT 100,
    FOREIGN KEY (user_id) REFERENCES User(user_id)
);


CREATE TABLE Spell (
    spell_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT
);


CREATE TABLE UserSpellbook (
    spellbook_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    spell_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES User(user_id),
    FOREIGN KEY (spell_id) REFERENCES Spell(spell_id)
);


-- ==============================

INSERT INTO User (username, points)
VALUES ('arin', 0), ('luna', 0);

INSERT INTO UserProfile (user_id, house, mana)
VALUES 
    (1, 'Arcana', 120),
    (2, 'Umbra', 90);

INSERT INTO Spell (name, description)
VALUES
    ('Light Beam', 'A small burst of magical light'),
    ('Shadow Blink', 'Teleport a short distance');
`;

pool.query(SQLSTATEMENT, (error, results, fields) => {
  if (error) {
    console.error("Error creating tables:", error);
  } else {
    console.log("Simple Magical Academia Tables created successfully!", results);
  }
  process.exit();
});
