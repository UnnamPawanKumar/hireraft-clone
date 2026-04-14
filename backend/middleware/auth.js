const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) throw new Error();
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId);
    if (!user) throw new Error();
    req.user = user;
    req.userId = user._id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

const recruiterOnly = (req, res, next) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Access denied. Recruiters only.' });
  next();
};

const candidateOnly = (req, res, next) => {
  if (req.user.role !== 'candidate') return res.status(403).json({ message: 'Access denied. Candidates only.' });
  next();
};

module.exports = { authMiddleware, recruiterOnly, candidateOnly };
