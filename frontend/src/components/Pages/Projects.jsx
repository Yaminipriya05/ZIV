import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../api";
import add_button from "../../assets/add_button.png"; 

function Projects() {
    
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [title, setTitle] = useState(''); 
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [showForm, setShowForm] = useState(false); // project update form
    const [showTaskForm, setShowTaskForm] = useState(false); // create task form

    const navigate = useNavigate();
    const { projectId } = useParams();

    // Fetch projects
    const fetchProject = async () =>{
        try {
            const response = await api.get(`/projects/${projectId}`);
            setProject(response.data);
        } catch (error) {
            alert(error.message);
        }
    };

    // Fetch tasks
    const fetchTasks = async () =>{
        try {
            const response = await api.get(`/tasks?project_id=${projectId}`);
            setTasks(response.data);
        } catch (error) {
            alert(error.message);
        }
    };

    // Update project
    const updateProject = async (projId, payload) => {
        try {
            const response = await api.put(`/projects/${projId}`, payload);
            setProject(response.data);
            fetchProject();
            setShowForm(false);
            setName('');
            setDescription('');
        } catch (error) {
            alert(error.message);
        }
    };

    // Delete project
    const deleteProject = async (projId) => {
        const confirm = window.confirm("Strike delete? This project will vanish into the digital void.");
        if (!confirm) return; // user clicked cancel

        try {
            await api.delete(`/projects/${projId}`);
            navigate('/dashboard');
        } catch (error) {
            alert(error.message);
        }
    };

    // Handle Submit project update form
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name && !description) {
            alert("No field edited. Edit at least one field to update.");
            return;
        }

        const payload = {
            name: name || project.name,
            description: description || project.description,
        };

        updateProject(project.id, payload);
    };

    // Show project edit form
    const handleShowEditForm = () => {
        setName(project.name || '');
        setDescription(project.description || '');
        setShowForm(true);
    };

    // Show task creation form
    const handleShowTaskForm = () => {
        setTitle('');
        setDescription('');
        setShowTaskForm(true);
    };

    // Create new task
    const createTask = async (payload) => {
        try {
            const response = await api.post(`/tasks`, payload);
            fetchTasks();
            setShowTaskForm(false);
            setTitle('');
            setDescription('');
        } catch (error) {
            alert(error.message);
        }
    };

    // Submit new task
    const handleSubmitTaskForm = async (e) => {
        e.preventDefault();

        if (!title) {
            alert("Please give title to the task.");
            return;
        }

        const payload = {
            title,
            description: description || "",
            project_id: parseInt(projectId),
        };

        createTask(payload);
    };

    // Initial Fetch
    useEffect(() => {
        fetchProject();
        fetchTasks();
    }, [projectId]);

    // Render
    return (
        <div>
            {/* Add Button to create task */}
            <button className="add-btn" onClick={handleShowTaskForm}>
                <img src={add_button} alt="create task" />
            </button>

            {/* Project Details */}
            <h1>{project?.name}</h1>
            <p>{project?.description}</p>

            {/* Task List */}
            <ul>
                {tasks.map((task) => (
                    <li key={task.id} className="task-card" onClick={()=> navigate(`/tasks/${task.id}`)}>
                        {task.title} - {task.status}
                    </li>
                ))}
            </ul>

            {/* Button Group */}
            <div className="btn-group">
                {/* Edit Project Button */}
                <button className="project-form-btn" onClick={handleShowEditForm}>
                    Edit
                </button>

                {/* Update Project Form */}
                {showForm && (
                    <div className="modal-overlay">
                        <form className="project-form" onSubmit={handleSubmit}>
                            <h2>Update Project</h2>

                            <label htmlFor="name">Name</label>
                            <input
                                className="form-input"
                                type="text"
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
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

                {/* Create Task Form */}
                {showTaskForm && (
                    <div className="modal-overlay">
                        <form className="project-form" onSubmit={handleSubmitTaskForm}>
                            <h2>Create Task</h2>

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
                                Create
                            </button>

                            <button
                                className="project-form-btn"
                                type="button"
                                onClick={() => setShowTaskForm(false)}
                            >
                                Cancel
                            </button>
                        </form>
                    </div>
                )}

                {/* Delete Project Button */}
                <button
                    className="project-form-btn"
                    onClick={() => deleteProject(project.id)}
                >
                    Delete
                </button>
            </div>
        </div>
    );
}

export default Projects;
