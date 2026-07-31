const mongoose = require('mongoose');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
    {
        _id: {
            type: String,
            default: () => crypto.randomUUID(),
        },
        nombre: {
            type: String,
            trim: true,
        },
        Nombre: {
            type: String,
            trim: true,
        },
        apellido: {
            type: String,
            trim: true,
        },
        Apellido: {
            type: String,
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'El correo electrónico es obligatorio'],
            unique: true,
            sparse: true,
            trim: true,
            lowercase: true,
        },
        Email: {
            type: String,
            trim: true,
            lowercase: true,
        },
        correo: {
            type: String,
            trim: true,
            lowercase: true,
        },
        Correo: {
            type: String,
            trim: true,
            lowercase: true,
        },
        telefono: {
            type: String,
            trim: true,
        },
        Telefono: {
            type: String,
            trim: true,
        },
        contrasena: {
            type: String,
        },
        Contrasena: {
            type: String,
        },
        rol: {
            type: String,
            enum: ['Admin', 'Boss', 'Worker', 'admin', 'boss', 'worker'],
        },
        Rol: {
            type: String,
            enum: ['Admin', 'Boss', 'Worker', 'admin', 'boss', 'worker'],
        },
        uniqueCode: {
            type: String,
            trim: true,
        },
        UniqueCode: {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true, 
        versionKey: false,
        strict: false
    }
);

userSchema.pre('validate', function (next) {
    const userEmail = this.email || this.Email || this.correo || this.Correo;
    if (userEmail && typeof userEmail === 'string') {
        const cleaned = userEmail.trim().toLowerCase();
        this.email = cleaned;
        this.Email = cleaned;
        this.correo = cleaned;
        this.Correo = cleaned;
    }
    next();
});

userSchema.methods.toJSON = function () {
    const { contrasena, ...user } = this.toObject();
    return user;
};

module.exports = mongoose.model('User', userSchema);