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

app.use(['/api/v1/auth', '/api/v1/Auth', '/api/auth', '/api/Auth'], authRoutes);
app.use(['/api/v1/users', '/api/v1/Users', '/api/users', '/api/Users'], userRoutes);
app.use(['/api/v1/estanques', '/api/v1/Estanques', '/api/estanques', '/api/Estanques'], estanqueRoutes);
app.use(['/api/v1/lecturas', '/api/v1/Lecturas', '/api/lecturas', '/api/Lecturas'], lecturaRoutes);
app.use(['/api/v1/actividades', '/api/v1/Actividades', '/api/actividades', '/api/Actividades'], registroActividadRoutes);

module.exports = app;  