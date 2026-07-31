const RegistroActividad = require('../models/RegistroActividad');
const Estanque = require('../models/Estanque');
const { getPondQuery } = require('./estanque.controller');

const createActividad = async (req, res) => {
    try {
        const actividad = new RegistroActividad(req.body);
        await actividad.save();
        res.status(201).json({ ok: true, actividad });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al registrar actividad' });
    }
};

const getActividades = async (req, res) => {
    try {
        const callerRole = (req.role || req.user?.rol || req.user?.Rol || '').toLowerCase();
        let query = {};

        if (callerRole !== 'admin') {
            const pondQuery = await getPondQuery(req);
            const userEstanques = await Estanque.find(pondQuery).select('_id');
            const estanqueIds = userEstanques.map(e => e._id);
            query = { estanqueId: { $in: estanqueIds } };
        }

        const actividades = await RegistroActividad.find(query).populate('estanqueId', 'nombre');
        res.json({ ok: true, actividades });
    } catch (error) {
        console.error("Error al obtener actividades:", error);
        res.status(500).json({ ok: false, msg: 'Error al obtener actividades' });
    }
};

const getActividadesByEstanque = async (req, res) => {
    try {
        const callerRole = (req.role || req.user?.rol || req.user?.Rol || '').toLowerCase();
        const { estanqueId } = req.params;

        if (callerRole !== 'admin') {
            const pondQuery = await getPondQuery(req);
            const estanqueValido = await Estanque.findOne({ _id: estanqueId, ...pondQuery });
            if (!estanqueValido) {
                return res.status(403).json({ ok: false, msg: 'No tiene acceso a las actividades de este estanque.' });
            }
        }

        const actividades = await RegistroActividad.find({ estanqueId });
        res.json({ ok: true, actividades });
    } catch (error) {
        console.error("Error al obtener actividades del estanque:", error);
        res.status(500).json({ ok: false, msg: 'Error al obtener actividades del estanque' });
    }
};

const deleteActividad = async (req, res) => {
    try {
        await RegistroActividad.findByIdAndDelete(req.params.id);
        res.json({ ok: true, msg: 'Registro de actividad eliminado' });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al eliminar actividad' });
    }
};

module.exports = { createActividad, getActividades, getActividadesByEstanque, deleteActividad };