import jwt from 'jsonwebtoken';
export function protect(req, res, next) {
  try {
    req.admin = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    if (req.admin.role !== 'admin') throw new Error();
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
}
