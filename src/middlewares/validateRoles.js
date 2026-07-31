const validateAdminRole = (req, res, next) => {
    if (!req.user) {
        return res.status(500).json({ 
            ok: false, 
            msg: 'Se intentó verificar el rol sin validar el token primero' 
        });
    }

    const rol = req.user.rol || req.user.Rol || 'worker';
    const nombre = req.user.nombre || req.user.Nombre;

    console.log('[validateAdminRole] 👤 User details:', JSON.stringify(req.user, null, 2));

    if (!rol || rol.toLowerCase() !== 'admin') {
        console.log('[validateAdminRole] ❌ Access denied. Role is:', rol);
        return res.status(403).json({ 
            ok: false, 
            msg: `${nombre} no tiene privilegios de administrador para realizar esta acción` 
        });
    }

    next();
};

const verifyAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(500).json({ 
            ok: false, 
            msg: 'Se intentó verificar el rol sin validar el token primero' 
        });
    }

    const rol = req.user.rol || req.user.Rol || '';
    if (rol.toLowerCase() !== 'admin') {
        return res.status(403).json({ 
            ok: false, 
            msg: 'Acceso denegado: se requieren privilegios de administrador' 
        });
    }
    next();
};

const validateBossOrAdminRole = (req, res, next) => {
    if (!req.user) {
        return res.status(500).json({ 
            ok: false, 
            msg: 'Se intentó verificar el rol sin validar el token primero' 
        });
    }

    const rol = (req.user.rol || req.user.Rol || '').toLowerCase();
    const nombre = req.user.nombre || req.user.Nombre || 'Usuario';

    if (rol !== 'admin' && rol !== 'boss') {
        console.log('[validateBossOrAdminRole] ❌ Access denied. Role is:', rol);
        return res.status(403).json({ 
            ok: false, 
            msg: `${nombre} no tiene privilegios suficientes para realizar esta acción` 
        });
    }

    next();
};

module.exports = { validateAdminRole, verifyAdmin, validateBossOrAdminRole };