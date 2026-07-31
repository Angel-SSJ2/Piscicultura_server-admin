const mongoose = require('mongoose');

const estanqueSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: [true, 'El nombre del estanque es obligatorio'],
            trim: true,
        },
        ubicacion: {
            type: String,
            default: 'Principal',
            trim: true,
        },
        capacidad: {
            type: Number,
            default: 1000,
            min: [0, 'La capacidad no puede ser negativa'],
        },
        especiePez: {
            type: String,
            default: 'Tilapia del Nilo',
            trim: true,
        },
        estado: {
            type: String,
            enum: ['activo', 'inactivo'],
            default: 'activo',
        },
        usuarioId: {
            type: String,
            ref: 'User',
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

module.exports = mongoose.model('Estanque', estanqueSchema);
