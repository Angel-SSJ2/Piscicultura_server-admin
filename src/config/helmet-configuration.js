const helmet = require('helmet');

const helmetConfig = helmet({
    // Puedes personalizar las directivas aquí si lo necesitas
    contentSecurityPolicy: false, // O configúralo según tus necesidades
});

module.exports = helmetConfig;