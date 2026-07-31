const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const trackAnalytics = require('./middleware/analyticsMiddleware');
const { stripeWebhook } = require('./controllers/paymentController');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const courseRoutes = require('./routes/courseRoutes');
const contactRoutes = require('./routes/contactRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const coachRoutes = require('./routes/coachRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.length === 0 || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Origine refusée : ${origin}`);
      return callback(new Error('Non autorisé par CORS'));
    },
    credentials: true,
  })
);

// IMPORTANT : la route webhook Stripe doit être déclarée AVANT express.json(),
// car Stripe a besoin du corps brut (raw) de la requête pour vérifier la signature.
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use(trackAnalytics);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API FitClub opérationnelle' });
});
// Route d'accueil pour Render et les tests navigateur
app.get('/', (req, res) => {
  res.status(200).json({ message: "Bienvenue sur l'API FitClub !" });
});

// Tes autres routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API FitClub opérationnelle' });
});

app.use('/api/auth', authRoutes);


app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/coaches', coachRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;