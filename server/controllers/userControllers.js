const userModel = require('../models/userModel');

const listUsers = async (req, res, next) => {
  try {
    const users = await userModel.list();
    res.send(users);
  } catch (err) {
    next(err);
  }
};

const listUsersByRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const users = await userModel.listByRole(role);
    res.send(users);
  } catch (err) {
    next(err);
  }
};

const listStudentsByProfessorCourses = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id);
    if (
      req.session.user.role !== 'professor' ||
      userId !== req.session.user.user_id
    ) {
      return res.status(403).send({
        message: 'You can only view your own students.',
      });
    }
    const students = await userModel.listUserByEnrollments(userId);
    res.send(students);
  } catch (err) {
    next(err);
  }
};

const listProfessorsByStudentCourses = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id);
    if (
      req.session.user.role !== 'student' ||
      userId !== req.session.user.user_id
    ) {
      return res.status(403).send({
        message: 'You can only view your own professors.',
      });
    }
    const professors = await userModel.listUsersByCourses(userId);
    res.send(professors);
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id);
    if (userId !== req.session.user.user_id) {
      return res.status(403).send({
        message: 'You can only update your own account.',
      });
    }

    const { password } = req.body;
    const email = req.body.email?.trim();

    if (email === '') {
      return res.status(400).send({
        message: 'Email cannot be blank.',
      });
    }

    if (!password && !email)
      return res.status(400).send({
        message: 'Please fill out atleast one field',
      });

    if (email) {
      const existingEmail = await userModel.findByEmail(email);
      if (existingEmail && existingEmail.user_id !== userId) {
        return res.status(409).send({
          message: 'Email already in use',
        });
      }
    }

    const user = await userModel.update(userId, password, email);

    if (!user) {
      return res.status(404).send({
        message: 'User not found',
      });
    }

    res.send(user);
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const userId = Number(req.params.user_id);

    if (userId !== req.session.user.user_id) {
      return res.status(403).send({
        message: 'You can only delete your own account.',
      });
    }

    const user = await userModel.delete(userId);

    if (!user) {
      return res.status(404).send({
        message: 'User not found',
      });
    }

    req.session = null;

    res.send(user);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listUsers,
  listUsersByRole,
  listStudentsByProfessorCourses,
  listProfessorsByStudentCourses,
  updateUser,
  deleteUser,
};
