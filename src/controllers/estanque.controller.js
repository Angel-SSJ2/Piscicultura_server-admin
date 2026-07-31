const User = require('../models/User');
const Estanque = require('../models/Estanque');

const getPondQuery = async (req) => {
    const callerRole = (req.role || req.user?.rol || req.user?.Rol || '').toLowerCase();

    // Admins see all ponds
    if (callerRole === 'admin') {
        return {};
    }

    const userId = req.user?._id?.toString() || req.user?.id;
    const uniqueCode = req.uniqueCode || req.user?.uniqueCode || req.user?.UniqueCode;
    let bossId = req.bossId || req.user?.bossId;

    if (!bossId && uniqueCode) {
        const boss = await User.findOne({
            $or: [{ rol: 'boss' }, { Rol: 'boss' }],
            $or: [{ uniqueCode: uniqueCode }, { UniqueCode: uniqueCode }]
        });
        if (boss) {
            bossId = boss._id.toString();
        }
    }

    const conditions = [];
    if (userId) conditions.push({ usuarioId: userId });
    if (bossId) conditions.push({ usuarioId: bossId });
    if (uniqueCode) {
        conditions.push({ uniqueCode: uniqueCode });
        conditions.push({ UniqueCode: uniqueCode });
    }

    return conditions.length > 0 ? { $or: conditions } : { usuarioId: userId };
};

const createEstanque = async (req, res) => {
    try {
        const callerCode = req.uniqueCode || req.user?.uniqueCode || req.user?.UniqueCode;
        const callerId = req.user?._id || req.user?.id || req.user?.uid;

        const codeToSet = req.body.uniqueCode || req.body.UniqueCode || callerCode;

        const payload = {
            ...req.body,
            usuarioId: req.body.usuarioId || callerId,
            uniqueCode: codeToSet,
            UniqueCode: codeToSet
        };

        const estanque = new Estanque(payload);
        await estanque.save();
        res.status(201).json({ ok: true, estanque });
    } catch (error) {
        console.error("Error al crear estanque:", error);
        res.status(500).json({ ok: false, msg: 'Error al crear estanque' });
    }
};

const getEstanques = async (req, res) => {
    try {
        const query = await getPondQuery(req);
        const estanques = await Estanque.find(query).populate('usuarioId', 'nombre correo');
        res.json({ ok: true, estanques });
    } catch (error) {
        console.error("Error al obtener estanques:", error);
        res.status(500).json({ ok: false, msg: 'Error al obtener estanques' });
    }
};

const getEstanqueById = async (req, res) => {
    try {
        const estanque = await Estanque.findById(req.params.id).populate('usuarioId', 'nombre correo');
        if (!estanque) return res.status(404).json({ ok: false, msg: 'Estanque no encontrado' });
        res.json({ ok: true, estanque });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al obtener estanque' });
    }
};

const updateEstanque = async (req, res) => {
    try {
        const estanqueActualizado = await Estanque.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!estanqueActualizado) return res.status(404).json({ ok: false, msg: 'Estanque no encontrado' });
        res.json({ ok: true, estanque: estanqueActualizado });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al actualizar estanque' });
    }
};

const deleteEstanque = async (req, res) => {
    try {
        const estanqueEliminado = await Estanque.findByIdAndDelete(req.params.id);
        if (!estanqueEliminado) return res.status(404).json({ ok: false, msg: 'Estanque no encontrado' });
        res.json({ ok: true, msg: 'Estanque eliminado' });
    } catch (error) {
        res.status(500).json({ ok: false, msg: 'Error al eliminar estanque' });
    }
};

module.exports = { createEstanque, getEstanques, getEstanqueById, updateEstanque, deleteEstanque, getPondQuery };