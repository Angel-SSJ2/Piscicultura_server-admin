const User = require('../models/User');
const bcrypt = require('bcryptjs');

const createInitialAdmin = async () => {
    try {
        const adminCount = await User.countDocuments({ rol: 'Admin' });

        const adminPiscicultura = await User.findOne({ correo: 'admin@piscicultura.com' });
        if (!adminPiscicultura) {
            const salt = bcrypt.genSaltSync(10);
            const passwordHashed = bcrypt.hashSync('admin123', salt);
            await new User({
                nombre: 'Admin',
                apellido: 'Sistema',
                correo: 'admin@piscicultura.com',
                telefono: '123456789',
                contrasena: passwordHashed,
                rol: 'Admin'
            }).save();
            console.log('✅ Usuario admin@piscicultura.com (admin123) asegurado en server-admin');
        }

    } catch (error) {
        console.error('Error al ejecutar el seeder de Administrador:', error);
    }
};

module.exports = { createInitialAdmin };