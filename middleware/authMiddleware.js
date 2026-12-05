import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Borrower from '../models/Borrower.js';

export async function protect(req, res, next) {
    const match = /^Bearer (\S+)$/i.exec(req.headers.authorization || '');
    if (!match) return res.status(401).json({error: 'Not authorized, no token'});

    try {
        const claims = jwt.verify(match[1], process.env.JWT_SECRET, {algorithms: ['HS256']});
        if (typeof claims.id !== 'string') throw new Error('Missing account ID');
        // Older borrower tokens contain only an ID. Admin tokens also carry their role.
        const Account = claims.role === 'admin' ? User : Borrower;
        req.user = await Account.findById(claims.id).select('-password');
    } catch {
        return res.status(401).json({error: 'Not authorized, token failed'});
    }
    if (!req.user) return res.status(401).json({error: 'Account unavailable'});
    next();
}

export function adminOnly(req, res, next) {
    if (req.user?.role !== 'admin') return res.status(403).json({error: 'Not authorized as admin'});
    next();
}
