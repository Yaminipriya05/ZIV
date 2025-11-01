import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import add_button from "../../assets/add_button.png";
import assign_user from  "../../assets/assign_user.png";
import { useUser } from "../../UserContext";
import StatusDrop from "../Shared/StatusDrop";

function Tasks() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [content, setContent] = useState("");
  const [comments, setComments] = useState([]);
  const [task, setTask] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [userRole, setUserRole] = useState(null);
   const [showAssignModal, setShowAssignModal] = useState(false); // NEW
  const [availableUsers, setAvailableUsers] = useState([]); // NEW
  const [selectedUser, setSelectedUser] = useState(""); // NEW
  

  const { user } = useUser();
  const navigate = useNavigate();
  const { taskId } = useParams();

  const fetchTask = async () => {
    try {
      const response = await api.get(`/tasks/${taskId}`);
      setTask(response.data);
      setStatus(response.data.status);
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
        setComments([]);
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

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);

    const payload = { status: newStatus };
    await api.put(`/tasks/status/${taskId}`, payload);  // Use the correct endpoint
    await fetchTask();  // Refresh task data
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

  const fetchUserRole = async (projectId) => {
    try{
      const res = await api.get(`/projects/${projectId}/user-role`);
      if (res.status === 200){
        setUserRole(res.data.role);
      }
    } catch (error) {
      setUserRole(null);
    }
  };

    const fetchProjectMembers = async (projectId) => {
    try {
      const res = await api.get(`/projects/${projectId}/users`); // must exist in your backend
      setAvailableUsers(res.data);
    } catch (error) {
      console.error("Error fetching project members:", error);
    }
  };

  const assignDeveloper = async (userId) => {
    try {
      await api.post(`/tasks/${taskId}/assign`, { user_id: parseInt(userId) });
      alert("Developer assigned successfully!");
      setShowAssignModal(false);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  };

  const handleAssignDeveloper = () => {
    setShowAssignModal(true);
    fetchProjectMembers(task.project_id);
  };

  useEffect(() => {
    fetchTask();
    fetchComments();
  }, [taskId]);

  useEffect(() => {
  if (task?.project_id) fetchUserRole(task.project_id);
}, [task]);

  return (
    <div>
      {/* Add Button to create comment */}
      <button className="add-btn" onClick={handleShowCommentForm}>
        <img src={add_button} alt="add comment" />
      </button>

      {/* Task Header with Edit/Delete Buttons */}
      <div className="project-header">
        <div className="project-info">
          <h1>{task?.title}</h1>
          <p>{task?.description}</p>
          <StatusDrop status={status} onChange={handleStatusChange} />
        </div>

      {userRole === 'admin' && (
        <div className="btn-group">
          <button className="project-form-btn" onClick={handleShowForm}>
            Edit
          </button>
          <button
            className="project-form-btn"
            onClick={() => deleteTask(parseInt(taskId))}
          >
            Delete
          </button>

          {/* NEW BUTTON */}
          <button className="assign_user-btn"
            //className="project-form-btn"
            onClick={handleAssignDeveloper}
          >
            <img src={assign_user} alt="assign user" />
          </button>
        </div>
      )}

      </div>

      {/* Comments List */}
      <div className="task-list-container">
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
      </div>

            {/* Assign Developer Modal */}
      {showAssignModal && (
        <div className="modal-overlay">
          <form
            className="project-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedUser) return alert("Please select a developer");
              assignDeveloper(parseInt(selectedUser));
            }}
          >
            <h2>Assign Developer to Task</h2>

            <label htmlFor="developer">Select Developer</label>
            <select
              id="developer"
              className="form-input"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              <option value="">-- Select --</option>
              {availableUsers
                .filter((u) => u.role === "developer") // show only developers
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
            </select>

            <button className="project-form-btn" type="submit">
                Assign
            </button>
            <button
              className="project-form-btn"
              type="button"
              onClick={() => setShowAssignModal(false)}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Create Comment Form Modal */}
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

      {/* Update Task Form Modal */}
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
    </div>
  );
}

export default Tasks;
