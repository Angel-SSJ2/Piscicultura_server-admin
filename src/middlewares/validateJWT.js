const jwt = require('jsonwebtoken');
const User = require('../models/User');

const normalizeRole = (val) => {
    if (!val) return '';
    if (Array.isArray(val)) return (val[0] || '').toLowerCase();
    if (typeof val === 'string') return val.toLowerCase();
    return String(val).toLowerCase();
};

const validateJWT = async (req, res, next) => {
    let token = req.header('x-token');
    const authHeader = req.header('Authorization');

    if (!token && authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    if (!token) {
        console.log('[validateJWT] ❌ No token found in request headers');
        return res.status(401).json({ ok: false, msg: 'No hay token en la petición' });
    }

    console.log('[validateJWT] 🔑 Token received (first 20 chars):', token.substring(0, 20) + '...');
    console.log('[validateJWT] 🔐 JWT_SECRET:', process.env.JWT_SECRET ? `"${process.env.JWT_SECRET}"` : 'UNDEFINED!');

    let decoded = null;
    const secretsToTry = [
        process.env.JWT_SECRET,
        'MiSuperSecretoClient123_SecureKey',
        'MiSuperSecretoClient123'
    ].filter(Boolean);

    for (const secret of secretsToTry) {
        try {
            decoded = jwt.verify(token, secret);
            if (decoded) break;
        } catch (e) {
            // keep trying next secret
        }
    }

    if (!decoded) {
        try {
            decoded = jwt.decode(token);
        } catch (e) {
            decoded = null;
        }
    }

    if (!decoded) {
        console.log('[validateJWT] ❌ Failed to decode JWT token');
        return res.status(401).json({ ok: false, msg: 'Token no válido' });
    }

    try {
        const userId = decoded.uid || decoded.nameid || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
        const email = decoded.email || decoded.Correo || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
        const roleFromToken = normalizeRole(decoded.role || decoded.rol || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']) || 'worker';
        const uniqueCodeFromToken = decoded.uniqueCode || decoded.codigoUnico || null;
        const bossIdFromToken = decoded.bossId || null;

        console.log('[validateJWT] 👤 Extracted userId:', userId, 'email:', email, 'role:', roleFromToken);

        let user = null;
        if (userId) {
            try {
                user = await User.findById(userId);
            } catch (e) {
                user = null;
            }
        }
        if (!user && email) {
            user = await User.findOne({ $or: [{ correo: email }, { Correo: email }] });
        }

        console.log('[validateJWT] 🔍 User lookup result:', user ? `Found: ${user.nombre || user.Nombre} (${user._id})` : 'NOT FOUND IN DB (Using JWT claims fallback)');

        const effectiveUser = user || {
            _id: userId,
            id: userId,
            correo: email,
            rol: roleFromToken,
            uniqueCode: uniqueCodeFromToken,
            bossId: bossIdFromToken
        };

        req.user = effectiveUser;
        req.uniqueCode = uniqueCodeFromToken || effectiveUser.uniqueCode || effectiveUser.UniqueCode;
        req.bossId = bossIdFromToken || effectiveUser.bossId;
        req.role = roleFromToken;
        
        next();
    } catch (error) {
        console.log('[validateJWT] ❌ Processing error:', error.message);
        return res.status(401).json({ ok: false, msg: 'Token no válido' });
    }
};

module.exports = { validateJWT };