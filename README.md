# Valyria - Magical Academia Wellness Platform

A full-stack wellness gamification platform where users complete challenges to earn points, purchase magical spells, join houses, and unlock exclusive features like spell creation. Built with a magical academy theme featuring persistent achievements and a comprehensive user progression system.

## ✨ Key Features

### 🎯 **Core Wellness System**
- **Challenge Creation & Completion**: Users can create and complete wellness challenges
- **Point-Based Rewards**: Earn points for completing challenges
- **Progress Tracking**: Comprehensive user statistics and progress visualization

### 🏪 **Magical Shop System**
- **Spell Collection**: Purchase magical spells with earned points
- **House Memberships**: Join magical houses (Arcana, Umbra, Lumina, Tempest)
- **Personal Collections**: View your spellbook and house memberships

### 👑 **Advanced User Progression**
- **Persistent Title System**: 6 progressive titles from Novice Apprentice to Grand Master
- **No Deranking**: Once you achieve a title, it's yours forever
- **Achievement System**: 7 unique achievements based on gameplay actions

### 🪄 **Exclusive Grand Master Features**
- **Spell Creation**: Grand Masters (1500+ points) can create custom spells
- **Permanent Access**: Spell creation remains unlocked even if points drop below 1500
- **Community Contribution**: Created spells become available to all users

### 🎨 **Modern Frontend**
- **Responsive Design**: Beautiful, mobile-friendly interface
- **Real-time Updates**: Dynamic content loading and fresh data fetching
- **Magical Theme**: Immersive UI with space backgrounds and golden accents
- **Interactive Elements**: Smooth animations and user feedback

## 🏗️ Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- Modern web browser

## 🚀 Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd valyria-wellness-platform
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=valyria_db
JWT_SECRET=your_jwt_secret
PORT=3000
```

4. **Setup database**
```bash
# Create database and tables
node src/configs/createSchema.js
node src/configs/initTables.js
```

## 🎮 Running the Application

### Development Mode
```bash
npm run dev
# or
node index.js
```

### Production Mode
```bash
npm start
```

Server runs on `http://localhost:3000`

## 📱 User Interface

### **Main Pages**
- **Home Dashboard** (`/`) - Overview of user stats and quick actions
- **Challenges** (`/challenges`) - Create and complete wellness challenges
- **Magical Shop** (`/shop`) - Purchase spells and join houses
- **Profile** (`/profile`) - User statistics, achievements, and spell creation

### **Authentication**
- **Registration** (`/register`) - Create new account
- **Login** (`/login`) - Access existing account
- **Intro Page** (`/intro`) - Welcome and authentication hub

## 🔌 API Endpoints

### **Authentication**
- `POST /api/login` - User login
- `POST /api/users` - User registration

### **User Management**
- `GET /api/users` - Get all users
- `GET /api/users/:user_id` - Get user by ID
- `PUT /api/users/:user_id` - Update user

### **Challenge System**
- `POST /api/challenges` - Create challenge
- `GET /api/challenges` - Get all challenges
- `PUT /api/challenges/:challenge_id` - Update challenge
- `DELETE /api/challenges/:challenge_id` - Delete challenge
- `POST /api/challenges/:challenge_id` - Complete challenge (earn points)
- `GET /api/challenges/:challenge_id` - Get challenge completions

### **Gamification Features**
- `GET /api/spells` - View all available spells
- `POST /api/users/:user_id/spells` - Purchase spell
- `GET /api/users/:user_id/spells` - View user's spellbook
- `GET /api/houses` - View all available houses
- `POST /api/users/:user_id/houses` - Join house
- `GET /api/users/:user_id/houses` - View user's house memberships

### **Grand Master Features**
- `POST /api/users/:user_id/create-spell` - Create custom spell (Grand Master only)

## 🎯 User Progression System

### **Title Hierarchy**
1. **Novice Apprentice** (0-99 points)
2. **Aspiring Student** (100-299 points)
3. **Dedicated Scholar** (300-599 points)
4. **Skilled Practitioner** (600-999 points)
5. **Advanced Mage** (1000-1499 points)
6. **Grand Master** (1500+ points) - **Unlocks Spell Creation**

### **Achievement System**
- 🌟 **First Steps** - Join Magical Academia
- 💯 **Century Club** - Earn 100 points
- 📚 **Spell Collector** - Purchase your first spell
- 🏰 **House Member** - Join a magical house
- ✨ **Spell Master** - Collect 5 spells in your spellbook
- 🏛️ **House Collector** - Join all 4 magical houses
- 👑 **Grand Master** - Reach Grand Master status

## 🏪 Shop Items

### **Magical Spells**
- Light Beam (20 points)
- Shadow Blink (30 points)
- Healing Touch (25 points)
- Fireball (50 points)
- Ice Shield (45 points)
- Lightning Strike (75 points)
- Time Warp (100 points)

### **Magical Houses**
- **Arcana** (100 points) - Masters of elemental magic and raw power
- **Umbra** (100 points) - Specialists in shadow magic and stealth
- **Lumina** (100 points) - Wielders of light and healing magic
- **Tempest** (150 points) - Controllers of weather and storms

## 🧪 Quick Test Flow

### **Basic User Journey**
1. **Register**: Create account at `/register`
2. **Complete Challenges**: Earn points by completing wellness tasks
3. **Shop**: Purchase spells and join houses
4. **Progress**: Work towards Grand Master status
5. **Create**: Unlock spell creation at 1500 points

### **API Testing with Postman**
```bash
# 1. Create user
POST /api/users
{"username": "wizard123", "email": "wizard@magic.com", "password": "password123"}

# 2. Login
POST /api/login
{"email": "wizard@magic.com", "password": "password123"}

# 3. Create challenge
POST /api/challenges
{"user_id": 1, "description": "30-minute meditation", "points": 50}

# 4. Complete challenge
POST /api/challenges/1
{"user_id": 1, "details": "Completed morning meditation session"}

# 5. Buy spell
POST /api/users/1/spells
{"spell_id": 1}
```

## 📁 Project Structure

```
valyria-wellness-platform/
├── public/                 # Frontend assets
│   ├── css/               # Stylesheets
│   ├── js/                # Client-side JavaScript
│   ├── images/            # Static images
│   └── *.html             # HTML pages
├── src/
│   ├── controllers/       # Request handlers
│   ├── models/           # Database queries
│   ├── middleware/       # Authentication & validation
│   ├── routes/           # API route definitions
│   ├── services/         # Database connection
│   └── configs/          # Database setup scripts
├── index.js              # Main server file
├── package.json          # Dependencies and scripts
└── README.md            # This file
```

## 🛠️ Tech Stack

### **Backend**
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing

### **Frontend**
- **Vanilla JavaScript** - Client-side logic
- **HTML5/CSS3** - Structure and styling
- **Fetch API** - HTTP requests
- **Local Storage** - Client-side data persistence

### **Features**
- **RESTful API** - Clean API design
- **Authentication Middleware** - Secure endpoints
- **Real-time Data** - Fresh data fetching
- **Responsive Design** - Mobile-friendly interface

## 🔒 Security Features

- **JWT Authentication** - Secure user sessions
- **Password Hashing** - bcrypt encryption
- **Input Validation** - Comprehensive data validation
- **SQL Injection Prevention** - Parameterized queries
- **Authorization Middleware** - Protected endpoints

## 🎨 Design Philosophy

- **Magical Theme** - Immersive fantasy experience
- **User-Centric** - Intuitive and engaging interface
- **Progressive Enhancement** - Features unlock with progression
- **Persistent Achievements** - Permanent recognition of accomplishments
- **Community Features** - Shared spells and houses

## 👨‍💻 Author

**Zaim** - P2500883  
DIT/FT/1B/02  
BED CA1 - School of Computing  
Diploma In Information Technology

---

*Transform your wellness journey into a magical adventure! 🌟*