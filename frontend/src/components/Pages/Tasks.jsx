import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import add_button from "../../assets/add_button.png";
import { useUser } from "../../UserContext";

function Tasks() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [comments, setComments] = useState([]);
  const [task, setTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const { user } = useUser();
  const navigate = useNavigate();
  const { taskId } = useParams();

  const fetchTask = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}`);
      setTask(response.data);
    } catch (error) {
      alert(error.message);
    }
  };

  const updateTask = async (taskId, payload) => {
    try {
      await api.put(`/tasks/${taskId}`, payload);
      await fetchTask();
      setShowForm(false);
      setTitle("");
      setDescription("");
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteTask = async (taskId) => {
    const confirm = window.confirm(
      "Hold tight! This deletion is irreversible. Wanna continue?"
    );
    if (!confirm) return;

    const pId = task?.project_id;
    try {
      await api.delete(`/tasks/${taskId}`);
      navigate(`/projects/${pId}`);
    } catch (error) {
      alert(error.message);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}/comments`);
      setComments(response.data);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        setComments([]); // No comments found, set empty array silently
      } else {
        alert(error.message);
      }
    }
  };

  const createComment = async (payload) => {
    try {
      await api.post(`/tasks/${taskId}/comments`, payload);
      await fetchComments();
      setContent("");
      setShowCommentForm(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleShowCommentForm = () => {
    setShowCommentForm(true);
    setContent("");
  };

  const handleShowForm = () => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title && !description) {
      alert("Please enter at least one field to update.");
      return;
    }

    const payload = {
      title: title || task.title,
      description: description || task.description,
      user_id: parseInt(user?.id),
      project_id: parseInt(task?.project_id),
    };

    await updateTask(taskId, payload);
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!content) {
      alert("Please enter a comment/issue.");
      return;
    }
    const payload = {
      content,
      issue_id: parseInt(taskId),
      user_id: parseInt(user.id),
    };

    await createComment(payload);
  };

  useEffect(() => {
    fetchTask();
    fetchComments();
  }, [taskId]);

  return (
    <div>
      <button className="add-btn" onClick={handleShowCommentForm}>
        <img src={add_button} alt="add comment" />
      </button>

      {showCommentForm && (
        <div className="modal-overlay">
          <form className="project-form" onSubmit={handleSubmitComment}>
            <h2>Create a new comment/issue</h2>

            <label htmlFor="content">Comment</label>
            <textarea
              id="content"
              className="form-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            <button className="project-form-btn" type="submit">
              Create
            </button>

            <button
              className="project-form-btn"
              type="button"
              onClick={() => setShowCommentForm(false)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <h1>{task?.title}</h1>
      <p>{task?.description}</p>

      <ul>
        {comments.map((comment) => (
          <li
            key={comment.id}
            className="task-card"
            onClick={() => navigate(`/tasks/${taskId}/comments/${comment.id}`)}
          >
            {comment.content}
          </li>
        ))}
      </ul>

      <div className="btn-group">
        <button className="project-form-btn" onClick={handleShowForm}>
          Edit
        </button>

        {showForm && (
          <div className="modal-overlay">
            <form className="project-form" onSubmit={handleSubmit}>
              <h2>Update Task</h2>

              <label htmlFor="title">Title</label>
              <input
                className="form-input"
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label htmlFor="description">Description</label>
              <textarea
                className="form-textarea"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <button className="project-form-btn" type="submit">
                Update
              </button>

              <button
                className="project-form-btn"
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        <button
          className="project-form-btn"
          onClick={() => deleteTask(parseInt(taskId))}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default Tasks;
