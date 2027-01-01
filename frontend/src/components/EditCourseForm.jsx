import '../css/EditCoursesForm.css';

function EditCourseForm({ handleEdit, onCancel, showEdit }) {
  return (
    <main className="editCoursePage">
      <form className="courseForm" onSubmit={handleEdit}>
        <h2>Edit Course</h2>
        <input
          name="course_name"
          type="text"
          aria-label="Course name"
          placeholder={showEdit[2] ? showEdit[2] : 'Course Name'}
        />

        <input
          name="description"
          type="text"
          aria-label="Description"
          placeholder={showEdit[3] ? showEdit[3] : 'Description'}
        />

        <input
          name="max_capacity"
          type="number"
          min="0"
          aria-label="Max capacity"
          placeholder={showEdit[4] ? showEdit[4] : 'Max Capacity'}
        />

        <button type="submit">Save Changes</button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </main>
  );
}

export default EditCourseForm;
