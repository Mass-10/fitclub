const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const trackAnalytics = require('./middleware/analyticsMiddleware');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const courseRoutes = require('./routes/courseRoutes');
const contactRoutes = require('./routes/contactRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const coachRoutes = require('./routes/coachRoutes');

const app = express();

// CLIENT_URL peut contenir un ou plusieurs domaines séparés par des virgules
// (ex : votre domaine de prod Vercel + des URLs de preview). La comparaison
// ignore volontairement un "/" final, car les navigateurs n'en envoient
// jamais dans l'en-tête Origin — une erreur de copier-coller fréquente sinon.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Autorise automatiquement :
// - localhost / 127.0.0.1 sur n'importe quel port (développement local)
// - n'importe quel sous-domaine *.vercel.app (aperçus de déploiement Vercel)
const isLocalhostOrigin = (origin) => {
  try {
    const { hostname } = new URL(origin);
    return hostname === 'localhost' || hostname === '127.0.0.1';
  } catch {
    return false;
  }
};

const isVercelPreviewOrigin = (origin) => {
  try {
    const { hostname } = new URL(origin);
    return hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

const isAllowedOrigin = (origin) => {
  if (allowedOrigins.length === 0) return true;
  return (
    allowedOrigins.includes(origin) ||
    isLocalhostOrigin(origin) ||
    isVercelPreviewOrigin(origin)
  );
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Pas d'origine (ex : Postman, curl, requêtes serveur-à-serveur) : autorisé
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (isAllowedOrigin(normalized)) {
        return callback(null, true);
      }
      console.warn(`[CORS] Origine refusée : ${origin}`);
      return callback(new Error('Non autorisé par CORS'));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Journalise chaque requête API pour les statistiques du dashboard
app.use(trackAnalytics);

// Route de santé (utile pour vérifier que le déploiement fonctionne)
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
