const courseModel = require('../models/courseModel');
const enrollmentModel = require('../models/enrollmentModel');

const listCourses = async (req, res, next) => {
  try {
    const courses = await courseModel.list(req.session.user.user_id);

    res.send(courses);
  } catch (err) {
    next(err);
  }
};

const listStudentCourses = async (req, res, next) => {
  try {
    const user_id = Number(req.params.user_id);

    if (
      req.session.user.role !== 'student' ||
      user_id !== req.session.user.user_id
    ) {
      return res.status(403).send({
        message: 'You can only view your own enrolled courses.',
      });
    }

    const courses = await courseModel.listByStudent(user_id);

    res.send(courses);
  } catch (err) {
    next(err);
  }
};

const listProfessorCourses = async (req, res, next) => {
  try {
    const user_id = Number(req.params.user_id);

    if (
      req.session.user.role !== 'professor' ||
      user_id !== req.session.user.user_id
    ) {
      return res.status(403).send({
        message: 'You can only view your own courses.',
      });
    }

    const courses = await courseModel.listByProfessor(user_id);

    res.send(courses);
  } catch (err) {
    next(err);
  }
};

const findCourse = async (req, res, next) => {
  try {
    const course_id = Number(req.params.course_id);

    const course = await courseModel.find(course_id);

    if (!course) {
      return res.status(404).send({
        message: 'Course not found.',
      });
    }

    res.send(course);
  } catch (err) {
    next(err);
  }
};

const createCourse = async (req, res, next) => {
  try {
    if (req.session.user.role !== 'professor') {
      return res.status(403).send({
        message: 'Only professors can create courses.',
      });
    }

    const { description, max_capacity } = req.body;
    const course_name = req.body.course_name?.trim();

    if (!course_name) {
      return res.status(400).send({ message: 'Course name is required.' });
    }

    if (
      max_capacity === null ||
      max_capacity === '' ||
      !Number.isInteger(Number(max_capacity))
    ) {
      return res
        .status(400)
        .send({ message: 'Max capacity must be a whole number.' });
    }

    if (max_capacity < 0) {
      return res
        .status(400)
        .send({ message: 'Max capacity cannot be below 0' });
    }

    const existingName = await courseModel.findByName(course_name);
    if (existingName) {
      return res.status(409).send({
        message: 'Course name already in use',
      });
    }

    const course = await courseModel.create(
      course_name,
      description,
      max_capacity,
      req.session.user.user_id,
    );

    res.status(201).send(course);
  } catch (err) {
    next(err);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    if (req.session.user.role !== 'professor') {
      return res.status(403).send({
        message: 'Only professors can update courses.',
      });
    }

    const course_id = Number(req.params.course_id);

    const existing = await courseModel.find(course_id);

    if (!existing) {
      return res.status(404).send({
        message: 'Course not found.',
      });
    }

    if (existing.professor_id !== req.session.user.user_id) {
      return res.status(403).send({
        message: 'You can only update your own courses.',
      });
    }

    const { description, max_capacity } = req.body;
    const course_name = req.body.course_name?.trim();

    if (course_name === '') {
      return res
        .status(400)
        .send({ message: 'Course name cannot be blank.' });
    }

    if (
      max_capacity !== undefined &&
      max_capacity !== null &&
      (max_capacity === '' || !Number.isInteger(Number(max_capacity)))
    ) {
      return res
        .status(400)
        .send({ message: 'Max capacity must be a whole number.' });
    }

    if (max_capacity < 0) {
      return res
        .status(400)
        .send({ message: 'Max capacity cannot be below 0' });
    }

    if (max_capacity !== undefined && max_capacity !== null) {
      const enrollmentCount = await enrollmentModel.countByCourse(course_id);
      if (max_capacity < enrollmentCount) {
        return res.status(400).send({
          message: "Course capacity can't be below current enrollments!",
        });
      }
    }

    if (course_name) {
      const existingName = await courseModel.findByName(course_name);
      if (existingName && existingName.course_id !== course_id) {
        return res.status(409).send({
          message: 'Course name already in use',
        });
      }
    }

    const updatedCourse = await courseModel.update(
      course_id,
      course_name,
      description,
      max_capacity,
    );

    res.send(updatedCourse);
  } catch (err) {
    next(err);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    if (req.session.user.role !== 'professor') {
      return res.status(403).send({
        message: 'Only professors can delete courses.',
      });
    }

    const course_id = Number(req.params.course_id);

    const existing = await courseModel.find(course_id);

    if (!existing) {
      return res.status(404).send({
        message: 'Course not found.',
      });
    }

    if (existing.professor_id !== req.session.user.user_id) {
      return res.status(403).send({
        message: 'You can only delete your own courses.',
      });
    }

    const deletedCourse = await courseModel.destroy(course_id);

    res.send(deletedCourse);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listCourses,
  listStudentCourses,
  listProfessorCourses,
  findCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
