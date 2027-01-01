import '../css/EditAssignmentForm.css';

function EditAssignmentForm({ handleEdit, onCancel, showEdit }) {
  return (
    <main className="editAssignmentPage">
      <form className="assignmentForm" onSubmit={handleEdit}>
        <h2>Edit Assignment</h2>

        <input
          name="title"
          type="text"
          aria-label="Title"
          placeholder={showEdit[2] ? showEdit[2] : 'Title'}
        />

        <input
          name="description"
          type="text"
          aria-label="Description"
          placeholder={showEdit[3] ? showEdit[3] : 'Description'}
        />

        <input name="due_date" type="date" aria-label="Due date" />

        <button type="submit">Save Changes</button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </main>
  );
}

export default EditAssignmentForm;
