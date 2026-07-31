const Lectura = require('../models/Lectura');
const Estanque = require('../models/Estanque');
const { getPondQuery } = require('./estanque.controller');

const createLectura = async (req, res) => {
    try {
        const lectura = new Lectura(req.body);
        await lectura.save();
        res.status(201).json({ ok: true, lectura });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al registrar lectura' });
    }
};

const getLecturas = async (req, res) => {
    try {
        const callerRole = (req.role || req.user?.rol || req.user?.Rol || '').toLowerCase();
        let query = {};

        if (callerRole !== 'admin') {
            const pondQuery = await getPondQuery(req);
            const userEstanques = await Estanque.find(pondQuery).select('_id');
            const estanqueIds = userEstanques.map(e => e._id);
            query = { estanqueId: { $in: estanqueIds } };
        }

        const lecturas = await Lectura.find(query).populate('estanqueId', 'nombre ubicacion');
        res.json({ ok: true, lecturas });
    } catch (error) {
        console.error("Error al obtener lecturas:", error);
        res.status(500).json({ ok: false, msg: 'Error al obtener lecturas' });
    }
};

const getLecturasByEstanque = async (req, res) => {
    try {
        const callerRole = (req.role || req.user?.rol || req.user?.Rol || '').toLowerCase();
        const { estanqueId } = req.params;

        if (callerRole !== 'admin') {
            const pondQuery = await getPondQuery(req);
            const estanqueValido = await Estanque.findOne({ _id: estanqueId, ...pondQuery });
            if (!estanqueValido) {
                return res.status(403).json({ ok: false, msg: 'No tiene acceso a las lecturas de este estanque.' });
            }
        }

        const lecturas = await Lectura.find({ estanqueId });
        res.json({ ok: true, lecturas });
    } catch (error) {
        console.error("Error al obtener lecturas del estanque:", error);
        res.status(500).json({ ok: false, msg: 'Error al obtener lecturas del estanque' });
    }
};

const deleteLectura = async (req, res) => {
    try {
        await Lectura.findByIdAndDelete(req.params.id);
        res.json({ ok: true, msg: 'Lectura eliminada' });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al eliminar lectura' });
    }
};

module.exports = { createLectura, getLecturas, getLecturasByEstanque, deleteLectura };