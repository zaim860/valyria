# Magical Academia - Wellness Challenge System

A backend API where users complete wellness challenges to earn points and spend them on spells and house memberships.

## Prerequisites

- Node.js 
- MySQL 
- Postman

## Installation

1. **Install dependencies**
```bash
npm install
```

2. **Configure database**

Update `services/db.js` with your MySQL credentials:
```javascript
host: "localhost",
user: "root",
password: "your_password",
database: "your_database"
```

3. **Setup database**
```bash
npm run initTables
```

## Running the App
```bash
npm run dev
```

Server runs on `http://localhost:3000`

## API Endpoints

### Users
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:user_id` - Get user by ID
- `PUT /api/users/:user_id` - Update user

### Challenges
- `POST /api/challenges` - Create challenge
- `GET /api/challenges` - Get all challenges
- `PUT /api/challenges/:challenge_id` - Update challenge
- `DELETE /api/challenges/:challenge_id` - Delete challenge
- `POST /api/challenges/:challenge_id` - Complete challenge (earn points)
- `GET /api/challenges/:challenge_id` - Get completions

### Spells
- `GET /api/spells` - View all spells
- `POST /api/users/:user_id/spells` - Buy spell
- `GET /api/users/:user_id/spells` - View spellbook

### Houses
- `GET /api/houses` - View all houses
- `POST /api/users/:user_id/houses` - Join house
- `GET /api/users/:user_id/houses` - View memberships

## Quick Test Flow

1. Create user: `POST /api/users` → `{"username": "player1"}`
2. Create challenge: `POST /api/challenges` → `{"user_id": 1, "description": "Walk 30min", "points": 50}`
3. Complete challenge: `POST /api/challenges/1` → `{"user_id": 1, "details": "Done!"}`
4. Buy spell: `POST /api/users/1/spells` → `{"spell_id": 1}`

## Project Structure
```
├── controllers/     # Request handlers
├── models/          # Database queries
├── middleware/      # Validation functions
├── routes/          # API routes
├── services/        # Database connection
└── configs/         # Database setup scripts
```

## Tech Stack

- Node.js + Express
- MySQL

## Author

Zaim  P2500883 DIT/FT/1B/02
BED CA1 - School of Computing Diploma In Information Technology