import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import StatusDrop from "../Shared/StatusDrop";

function TasksAll() {
  const [tasks, settaskss] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchTasksAll = async () => {
    try {
      const response = await api.get('/tasks');
      settaskss(response.data || []);
    } catch (error) {
      alert("Failed to fetch tasks");
      settaskss([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasksAll();
  }, []);

  if (loading) {
    return <p>Loading tasks...</p>;
  }

  if (tasks.length === 0) {
    return <h3>No tasks found</h3>;
  }

  return (
    <div>
      <h1>All tasks</h1>
      <ul>
        {tasks.map(task => (
          <li key={task.id} className="task-card" onClick={()=> navigate(`/tasks/${task.id}`)}>
            <pre>ProjectId:{task?.project_id}    </pre>
            <h2>{task?.title}</h2>
            <p>{task?.status}</p>
            
            {/* You can add other task details here */}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TasksAll;
