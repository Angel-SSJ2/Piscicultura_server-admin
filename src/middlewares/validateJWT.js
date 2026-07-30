const jwt = require('jsonwebtoken');
const User = require('../models/User');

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

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('[validateJWT] ✅ Token decoded successfully. Payload keys:', Object.keys(decoded));
        console.log('[validateJWT] 📋 Full decoded payload:', JSON.stringify(decoded, null, 2));

        const userId = decoded.uid || decoded.nameid || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
        console.log('[validateJWT] 👤 Extracted userId:', userId);

        const user = await User.findById(userId);
        console.log('[validateJWT] 🔍 User lookup result:', user ? `Found: ${user.nombre} (${user._id})` : 'NOT FOUND');

        if (!user) {
            return res.status(401).json({ ok: false, msg: 'Token no válido - usuario no existe' });
        }

        req.user = user;
        
        next();
    } catch (error) {
        console.log('[validateJWT] ❌ Token verification ERROR:', error.message);
        return res.status(401).json({ ok: false, msg: 'Token no válido' });
    }
};

module.exports = { validateJWT };