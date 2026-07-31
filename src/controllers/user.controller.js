const bcrypt = require('bcryptjs');
const User = require('../models/User');

const createUser = async (req, res) => {
    const passwordInput = req.body.contrasena || req.body.Contrasena || req.body.password;
    const rawEmail = req.body.email || req.body.Email || req.body.correo || req.body.Correo;

    if (!rawEmail || typeof rawEmail !== 'string' || !rawEmail.trim()) {
        return res.status(400).json({
            ok: false,
            msg: 'El correo electrónico es obligatorio y debe venir incluido en la petición.'
        });
    }

    const cleanEmail = rawEmail.trim().toLowerCase();
    const callerRole = (req.user?.rol || req.user?.Rol || '').toLowerCase();
    const callerCode = req.user?.uniqueCode || req.user?.UniqueCode;

    try {
        const emailExists = await User.findOne({
            $or: [
                { email: cleanEmail },
                { Email: cleanEmail },
                { correo: cleanEmail },
                { Correo: cleanEmail }
            ]
        });

        if (emailExists) {
            return res.status(400).json({
                ok: false,
                msg: `El correo ${cleanEmail} ya está registrado en el sistema.`
            });
        }

        const newUser = new User(req.body);

        // Normalize email fields across all key variations
        newUser.email = cleanEmail;
        newUser.Email = cleanEmail;
        newUser.correo = cleanEmail;
        newUser.Correo = cleanEmail;

        // Normalize roles and fields to support both casing forms
        const targetRol = (newUser.rol || newUser.Rol || 'worker').toLowerCase();
        
        // If caller is boss, they can ONLY create workers
        if (callerRole === 'boss' && targetRol !== 'worker') {
            return res.status(403).json({
                ok: false,
                msg: 'Los usuarios con rol "boss" únicamente pueden registrar usuarios de tipo "worker".'
            });
        }

        newUser.rol = targetRol;
        newUser.Rol = targetRol;

        // Generate uniqueCode for boss if not provided
        if (targetRol === 'boss') {
            let code = newUser.uniqueCode || newUser.UniqueCode;
            if (!code) {
                const generateCode = () => {
                    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
                    let generated = '';
                    for (let i = 0; i < 8; i++) {
                        generated += chars.charAt(Math.floor(Math.random() * chars.length));
                    }
                    return generated;
                };
                code = generateCode();
                while (await User.findOne({ $or: [{ uniqueCode: code }, { UniqueCode: code }] })) {
                    code = generateCode();
                }
            }
            newUser.uniqueCode = code;
            newUser.UniqueCode = code;
        } else if (targetRol === 'worker') {
            let code = newUser.uniqueCode || newUser.UniqueCode || callerCode;
            if (!code) {
                return res.status(400).json({
                    ok: false,
                    msg: 'El código único del jefe es obligatorio para vincular al trabajador.'
                });
            }
            const boss = await User.findOne({ 
                $or: [{ rol: 'boss' }, { Rol: 'boss' }],
                $or: [{ uniqueCode: code }, { UniqueCode: code }] 
            });
            if (!boss) {
                return res.status(400).json({
                    ok: false,
                    msg: 'El código único del jefe no corresponde a ningún jefe existente.'
                });
            }
            newUser.uniqueCode = code;
            newUser.UniqueCode = code;
        } else {
            newUser.uniqueCode = undefined;
            newUser.UniqueCode = undefined;
        }

        // Normalize database keys
        newUser.nombre = newUser.nombre || newUser.Nombre;
        newUser.Nombre = newUser.nombre;
        newUser.apellido = newUser.apellido || newUser.Apellido;
        newUser.Apellido = newUser.apellido;
        newUser.telefono = newUser.telefono || newUser.Telefono;
        newUser.Telefono = newUser.telefono;

        if (passwordInput) {
            const salt = bcrypt.genSaltSync(10);
            const hashed = bcrypt.hashSync(passwordInput, salt);
            newUser.contrasena = hashed;
            newUser.Contrasena = hashed;
        }

        await newUser.save();

        res.status(201).json({
            ok: true,
            msg: 'Usuario creado exitosamente',
            usuario: newUser
        });

    } catch (error) {
        console.error('Error en createUser:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                ok: false,
                msg: Object.values(error.errors || {}).map(e => e.message).join(', ') || error.message
            });
        }
        if (error.code === 11000) {
            return res.status(400).json({
                ok: false,
                msg: 'El correo o código único ya está registrado en el sistema.'
            });
        }
        res.status(500).json({
            ok: false,
            msg: error.message || 'Error inesperado al crear el usuario. Hable con el administrador.'
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const { rol } = req.query;
        const callerRole = (req.user?.rol || req.user?.Rol || '').toLowerCase();
        const callerCode = req.user?.uniqueCode || req.user?.UniqueCode;

        let query = {};
        
        if (callerRole === 'boss') {
            // Bosses only see WORKERS linked to their unique code (excluding boss's own account)
            query = {
                $and: [
                    {
                        $or: [
                            { uniqueCode: callerCode },
                            { UniqueCode: callerCode }
                        ]
                    },
                    {
                        $or: [
                            { rol: 'worker' },
                            { Rol: 'worker' }
                        ]
                    }
                ]
            };
        } else if (rol) {
            query = { 
                $or: [
                    { rol: rol.toLowerCase() },
                    { Rol: rol.toLowerCase() }
                ]
            };
        }

        const usuarios = await User.find(query);

        res.status(200).json({
            ok: true,
            usuarios
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok: false,
            msg: 'Error al obtener los usuarios'
        });
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { contrasena, Contrasena, _id, ...fieldsToUpdate } = req.body;
    const callerRole = (req.user?.rol || req.user?.Rol || '').toLowerCase();
    const callerCode = req.user?.uniqueCode || req.user?.UniqueCode;

    try {
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                ok: false,
                msg: 'Usuario no encontrado'
            });
        }

        if (callerRole === 'boss') {
            const userCode = user.uniqueCode || user.UniqueCode;
            if (userCode !== callerCode) {
                return res.status(403).json({
                    ok: false,
                    msg: 'No tiene permisos para modificar este usuario.'
                });
            }
        }

        if (fieldsToUpdate.nombre !== undefined) {
            fieldsToUpdate.Nombre = fieldsToUpdate.nombre;
        } else if (fieldsToUpdate.Nombre !== undefined) {
            fieldsToUpdate.nombre = fieldsToUpdate.Nombre;
        }

        if (fieldsToUpdate.apellido !== undefined) {
            fieldsToUpdate.Apellido = fieldsToUpdate.apellido;
        } else if (fieldsToUpdate.Apellido !== undefined) {
            fieldsToUpdate.apellido = fieldsToUpdate.Apellido;
        }

        if (fieldsToUpdate.email !== undefined || fieldsToUpdate.correo !== undefined || fieldsToUpdate.Correo !== undefined || fieldsToUpdate.Email !== undefined) {
            const emailVal = fieldsToUpdate.email || fieldsToUpdate.correo || fieldsToUpdate.Correo || fieldsToUpdate.Email;
            if (!emailVal || typeof emailVal !== 'string' || !emailVal.trim()) {
                return res.status(400).json({
                    ok: false,
                    msg: 'El correo electrónico no puede estar vacío'
                });
            }
            const cleanEmail = emailVal.trim().toLowerCase();
            const emailExists = await User.findOne({ 
                _id: { $ne: id },
                $or: [
                    { email: cleanEmail },
                    { Email: cleanEmail },
                    { correo: cleanEmail },
                    { Correo: cleanEmail }
                ]
            });
            if (emailExists) {
                return res.status(400).json({
                    ok: false,
                    msg: `El correo ${cleanEmail} ya está registrado en el sistema`
                });
            }
            fieldsToUpdate.email = cleanEmail;
            fieldsToUpdate.Email = cleanEmail;
            fieldsToUpdate.correo = cleanEmail;
            fieldsToUpdate.Correo = cleanEmail;
        }

        if (fieldsToUpdate.telefono !== undefined) {
            fieldsToUpdate.Telefono = fieldsToUpdate.telefono;
        }

        if (fieldsToUpdate.rol !== undefined) {
            const newRol = fieldsToUpdate.rol.toLowerCase();
            if (callerRole === 'boss' && newRol !== 'worker') {
                return res.status(403).json({
                    ok: false,
                    msg: 'No puede cambiar el rol de un usuario a un valor distinto de worker.'
                });
            }
            fieldsToUpdate.rol = newRol;
            fieldsToUpdate.Rol = newRol;
        }

        const updatedUser = await User.findByIdAndUpdate(id, fieldsToUpdate, { new: true });

        res.status(200).json({
            ok: true,
            msg: 'Usuario actualizado exitosamente',
            usuario: updatedUser
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok: false,
            msg: 'Error al actualizar el usuario'
        });
    }
};

module.exports = {
    createUser,
    getUsers,
    updateUser
};