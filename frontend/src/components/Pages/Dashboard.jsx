import { useState, useEffect } from "react";
import api from "../../api";
import add_button from "../../assets/add_button.png";
import { useNavigate } from "react-router-dom";


function Dashboard(){

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [projects, setProjects] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const navigate = useNavigate();


    useEffect (() => { fetchProjects(); }, []); // passing empty [] renders fetchProjects just once after the mount

    // Fetch Project
    const fetchProjects = async () =>{
        const response = await api.get('/projects');
        setProjects(response.data);
    };


    //Create Project
    const createProject = async (payload) =>{
        try{
            const response = await api.post('/projects', payload);
            fetchProjects();
            setName('');
            setDescription('');
        } catch (error){
            alert(error.message);
        }
        
    };

    // Handle Submit on submiting the form
    const handleSubmit = async (e) =>{
        e.preventDefault();

        
        if (!name || !description){
            alert("Both fields required!");
            return;
        }
        const payload = {name, description}
        createProject(payload);   
    };

    // Handle Show Create Form
    const handleShowCreateForm = () => {
        setShowForm(true);
        setName('');
        setDescription('');
    }

    // Return 
    return (
        <div>

            {/* add button */}
            <button className="add-btn" onClick={handleShowCreateForm}><img src={add_button} alt="add button" /></button>
            {showForm && ( 

            <div className="modal-overlay">

            <form className="project-form"  onSubmit={handleSubmit}>
                <h2>Create Project</h2>
                <br/>
            
                <label htmlFor="name">Name</label>
                <input className="form-input"
                    type="text" id="name" placeholder="Project Title"
                    value = {name}
                    onChange = {e => setName(e.target.value)}
                    required 
                 />

                <label htmlFor="description">Description</label>
                <textarea className="form-textarea"
                    id="description" placeholder="Project Description"
                    value = {description}
                    onChange = {e => setDescription(e.target.value)}
                    required
        
                />

                <button className="project-form-btn" type="submit">Create</button>
                <button className="project-form-btn" type="submit" onClick={() => {
                    setName(''); 
                    setDescription(''); 
                    setShowForm(false);
                    }}>
                    Cancel
                </button> 
        </form>
        </div>

        )}


        {/* Mapping each project to card */}
        <div className="project-list">
            {projects.map(project => (
                <div key={project.id} className="project-card" onClick={() => navigate(`/projects/${project.id}`)} >
                   
                        <h3>{project.name}</h3>
                        <h6>{project.description}</h6>

                </div>
            ))}
        </div>

    </div>
    );
}


export default Dashboard;