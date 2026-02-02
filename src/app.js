//////////////////////////////////////////////////////
// INCLUDES
//////////////////////////////////////////////////////
const express = require('express');
const path = require('path');

//////////////////////////////////////////////////////
// CREATE APP
//////////////////////////////////////////////////////
const app = express();

//////////////////////////////////////////////////////
// USES
//////////////////////////////////////////////////////
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//////////////////////////////////////////////////////
// SETUP ROUTES
//////////////////////////////////////////////////////
const challengeRoutes = require("./routes/challengeRoutes");
const userRoutes = require("./routes/userRoutes");
const gamificationRoutes = require('./routes/gamificationRoutes');
app.use('/api', userRoutes);
app.use("/api", challengeRoutes);
app.use('/api', gamificationRoutes);

// Static: public (HTML, CSS, JS)
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));

// Page routes so /register and /login serve the right HTML
app.get('/register', (req, res) => res.sendFile(path.join(publicDir, 'register.html')));
app.get('/login', (req, res) => res.sendFile(path.join(publicDir, 'login.html')));
app.get('/intro', (req, res) => res.sendFile(path.join(publicDir, 'intro.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(publicDir, 'profile.html')));
app.get('/challenges', (req, res) => res.sendFile(path.join(publicDir, 'challenges.html')));
app.get('/shop', (req, res) => res.sendFile(path.join(publicDir, 'shop.html')));
// Home page for logged-in users
app.get('/', (req, res) => res.sendFile(path.join(publicDir, 'index.html')));
// Catch-all redirects to intro for new users
app.get(/.*/, (req, res) => res.sendFile(path.join(publicDir, 'intro.html')));

//////////////////////////////////////////////////////
// EXPORT APP
//////////////////////////////////////////////////////
module.exports = app;