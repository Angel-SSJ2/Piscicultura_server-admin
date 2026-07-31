const corsOptions = {
    origin: function (origin, callback) {
        // Permitir peticiones sin origen (Postman, curl) o cualquier localhost/127.0.0.1
        if (!origin || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
            callback(null, true);
        } else {
            callback(null, true); // Permitir en entorno de desarrollo
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-token', 'Authorization', 'Accept'],
    credentials: true,
    optionsSuccessStatus: 200
};

module.exports = { corsOptions };