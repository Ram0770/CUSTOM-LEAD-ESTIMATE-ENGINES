const jwt = require('jsonwebtoken');

function login(req, res) {
  const { username, password } = req.body || {};

  const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
  const expectedPassword = process.env.ADMIN_PASSWORD || 'password123';
  const secret = process.env.JWT_SECRET || 'default_jwt_secret_wantace';

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required.'
    });
  }

  if (username !== expectedUsername || password !== expectedPassword) {
    return res.status(401).json({
      success: false,
      message: 'Invalid owner credentials.'
    });
  }

  const token = jwt.sign(
    { username, role: 'admin' },
    secret,
    { expiresIn: '24h' }
  );

  // Set HTTP-only cookie
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 24 * 60 * 60 * 1000
  });

  return res.json({
    success: true,
    message: 'Owner authenticated successfully.',
    token,
    user: { username }
  });
}

function logout(req, res) {
  res.clearCookie('token');
  return res.json({
    success: true,
    message: 'Logged out successfully.'
  });
}

module.exports = {
  login,
  logout
};
