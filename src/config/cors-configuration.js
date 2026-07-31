const allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'https://piscicultura-admin.web.app', // <--- Tu panel de administración en Firebase
    'https://piscicultura-user.web.app'   // <--- Tu panel de usuario (por si acaso)
];

const corsOptions = {
    origin: function (origin, callback) {
        // Permitir solicitudes sin origen (como Postman o cURL)
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
            callback(null, true);
        } else {
            callback(new Error('Bloqueado por CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-token', 'Authorization', 'Accept'],
    credentials: true,
    optionsSuccessStatus: 200
};

module.exports = { corsOptions };