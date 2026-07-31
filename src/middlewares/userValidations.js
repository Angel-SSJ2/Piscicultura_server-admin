const { check } = require('express-validator');
const { validateFields } = require('./validateFields');
const User = require('../models/User');

const checkEmailExists = async (correo, { req }) => {
    const val = correo || req.body?.email || req.body?.Email || req.body?.Correo;
    if (val) {
        const clean = String(val).trim().toLowerCase();
        const emailExists = await User.findOne({
            $or: [
                { email: clean },
                { Email: clean },
                { correo: clean },
                { Correo: clean }
            ]
        });
        if (emailExists) {
            throw new Error(`El correo ${clean} ya está registrado en el sistema`);
        }
    }
};

const validateCreateUser = [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('apellido', 'El apellido es obligatorio').not().isEmpty(),
    check('correo', 'Agrega un correo válido').isEmail(),
    check('correo').custom(checkEmailExists),
    check('telefono', 'El teléfono es obligatorio').not().isEmpty(),
    check('contrasena', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
    check('rol', 'El rol no es válido').optional().isIn(['Admin', 'Boss', 'Worker', 'admin', 'boss', 'worker']),
    validateFields
];

const validateUpdateUser = [
    check('nombre', 'El nombre es obligatorio').optional().not().isEmpty(),
    check('apellido', 'El apellido es obligatorio').optional().not().isEmpty(),
    check('correo', 'Agrega un correo válido').optional().isEmail(),
    check('telefono', 'El teléfono es obligatorio').optional().not().isEmpty(),
    check('rol', 'El rol no es válido').optional().isIn(['Admin', 'Boss', 'Worker', 'admin', 'boss', 'worker']),
    validateFields
];

module.exports = {
    validateCreateUser,
    validateUpdateUser
};