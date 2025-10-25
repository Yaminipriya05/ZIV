import { useState } from "react";
import FormModal from "./FormModal";
import api from "../api";
import add_button from "../../assets/add_button.png"


function AddButton({ location, projectId, imgSrc, onCreated }) {
    const [showForm, setShowForm] = useState(false);

    const handleSubmit = async (payload) => {
        try {
            if (location === "dashboard") {
                await api.post("/projects", payload);
            } else if (location === "project" && projectId) {
                payload.project_id = projectId;
                await api.post("/tasks", payload);
            }

            setShowForm(false);
            onCreated?.();
        } catch (error) {
            alert(error.response?.data?.error || error.message);
        }
    };

    const fields =
        location === "dashboard"
            ? [
                  { name: "name", label: "Project Name", type: "text" },
                  { name: "description", label: "Description", type: "textarea" },
              ]
            : [
                  { name: "title", label: "Task Title", type: "text" },
                  { name: "description", label: "Description", type: "textarea" },
              ];

    return (
        <>
            <div className="add-btn" onClick={() => setShowForm(true)}>
                <img src={add_button} alt="Add" className="add-btn" />
            </div>

            {showForm && (
                <FormModal
                    title={location === "dashboard" ? "Create Project" : "Create Task"}
                    fields={fields}
                    onSubmit={handleSubmit}
                    onClose={() => setShowForm(false)}
                />
            )}
        </>
    );
}

export default AddButton;
