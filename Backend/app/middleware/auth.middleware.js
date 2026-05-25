import jwt from 'jsonwebtoken';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  console.log("auth.middleware  : ",authHeader);
  
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
  if (!token) return res.status(401).json({ message: 'Missing auth token' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // ensure token exists in DB (and hasn't been revoked/expired)
    const dbToken = await Token.findOne({ token });
    if (!dbToken) return res.status(401).json({ message: 'Token not recognized or expired' });

    req.userId = payload.sub;
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}
