const userModel = require('../models/userModel');

const VALID_ROLES = ['student', 'professor'];

const register = async (req, res, next) => {
  try {
    const { password, role } = req.body;
    const username = req.body.username?.trim();
    const email = req.body.email?.trim();
    if (!username || !password || !email || !role) {
      return res.status(400).send({
        message: 'All fields are required.',
      });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).send({
        message: 'Role must be either student or professor.',
      });
    }
    const existingUser = await userModel.findByUsername(username);
    if (existingUser) {
      return res.status(409).send({
        message: 'Username already taken',
      });
    }
    const existingEmail = await userModel.findByEmail(email);
    if (existingEmail) {
      return res.status(409).send({
        message: 'Email already in use',
      });
    }
    const user = await userModel.create(username, password, email, role);
    req.session.user = {
      user_id: user.user_id,
      username: user.username,
      role: user.role,
    };
    res.status(201).send(user);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).send({
        error: 'Username and password are required.',
      });
    }
    const user = await userModel.validatePassword(username.trim(), password);
    if (!user) {
      return res.status(401).send({
        message: 'Invalid credentials',
      });
    }
    req.session.user = {
      user_id: user.user_id,
      username: user.username,
      role: user.role,
    };
    res.send(user);
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    if (!req.session.user) {
      return res.status(401).send(null);
    }
    const user = await userModel.find(req.session.user.user_id);
    if (!user) {
      return res.status(401).send(null);
    }
    res.send(user);
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  req.session = null;
  res.send({ message: 'Logged out' });
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
