// app.js
const express = require('express');
const session = require('express-session');
const path = require('path');
require('dotenv').config();

// Pattern Observer : enregistrement des abonnés au démarrage
const eventBus = require('./patterns/observer/EventBus');
const AuditSubscriber = require('./patterns/observer/AuditSubscriber');
const WebSocketSubscriber = require('./patterns/observer/WebSocketSubscriber');

eventBus.subscribe(new AuditSubscriber());
eventBus.subscribe(new WebSocketSubscriber());

// Import des routes
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const memberRoutes = require('./routes/memberRoutes');
const tourRoutes = require('./routes/tourRoutes');
const contributionRoutes = require('./routes/contributionRoutes');

const app = express();

// Middlewares globaux
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'tontine_secret_key',
    resave: false,
    saveUninitialized: false,
  })
);

// Dossier statique Front-end
app.use(express.static(path.join(__dirname, 'public')));

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/tours', tourRoutes);
app.use('/api/contributions', contributionRoutes);

module.exports = app;