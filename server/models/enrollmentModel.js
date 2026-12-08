const pool = require('../db/pool');

module.exports.enroll = async (course_id, student_id) => {
  const query = `
    INSERT INTO enrollments (course_id, student_id)
    VALUES ($1, $2)
    ON CONFLICT DO NOTHING
    RETURNING *
  `;

  const { rows } = await pool.query(query, [course_id, student_id]);

  return rows[0] || null;
};

module.exports.unenroll = async (course_id, student_id) => {
  await pool.query(
    `
    DELETE FROM assignment_completions
    WHERE student_id = $1
      AND assignment_id IN (
        SELECT assignment_id
        FROM assignments
        WHERE course_id = $2
      )
    `,
    [student_id, course_id],
  );

  const query = `
    DELETE FROM enrollments
    WHERE course_id = $1
      AND student_id = $2
    RETURNING *
  `;

  const { rows } = await pool.query(query, [course_id, student_id]);

  return rows[0] || null;
};

module.exports.enrollmentsByStudent = async (student_id) => {
  const query = `
    SELECT
      courses.*,
      users.username,
      (
        SELECT COUNT(enrollment_id)
        FROM enrollments
        WHERE enrollments.course_id = courses.course_id
      ) AS enrollment_count
    FROM enrollments
    JOIN courses
      ON enrollments.course_id = courses.course_id
    JOIN users
      ON courses.professor_id = users.user_id
    WHERE enrollments.student_id = $1
    ORDER BY courses.course_id
  `;

  const { rows } = await pool.query(query, [student_id]);

  return rows;
};

module.exports.countByCourse = async (course_id) => {
  const query = `SELECT COUNT(*) AS count FROM enrollments WHERE course_id = $1`;
  const { rows } = await pool.query(query, [course_id]);
  return Number(rows[0].count);
};

module.exports.getCapacityInfo = async (course_id) => {
  const query = `
    SELECT
      max_capacity,
      (
        SELECT COUNT(enrollment_id)
        FROM enrollments
        WHERE enrollments.course_id = courses.course_id
      ) AS enrollment_count
    FROM courses
    LEFT JOIN enrollments
      ON courses.course_id = enrollments.course_id
    WHERE courses.course_id = $1
    GROUP BY courses.course_id
  `;

  const { rows } = await pool.query(query, [course_id]);

  if (rows.length === 0) return null;

  return (
    parseInt(rows[0].enrollment_count || 0) < parseInt(rows[0].max_capacity)
  );
};
