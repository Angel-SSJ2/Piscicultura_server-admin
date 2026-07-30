const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Configuraciones
const { corsOptions } = require('./config/cors-configuration');
const helmetConfig = require('./config/helmet-configuration');
const { createInitialAdmin } = require('./config/initial-setup');

// Rutas
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const estanqueRoutes = require('./routes/estanque.routes');
const lecturaRoutes = require('./routes/lectura.routes');
const registroActividadRoutes = require('./routes/registroActividad.routes');

const app = express();

// Middlewares
app.use(helmetConfig); // ✅ Corregido
app.use(cors(corsOptions));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        ok: true,
        message: 'Servidor server-admin funcionando'
    });
});

// Definición de Rutas API
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/estanques', estanqueRoutes);
app.use('/api/v1/lecturas', lecturaRoutes);
app.use('/api/v1/actividades', registroActividadRoutes);

module.exports = app;  