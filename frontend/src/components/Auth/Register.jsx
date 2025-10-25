import Forms from "./AuthForm.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";


function Register(){
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();


    const handleSubmit = async (e) => {
        e.preventDefault();
        try{
            const res = await api.post('/register', { username, password});
            if (res.status === 200){
                navigate("/login");
            }
        }catch (error){
            alert("Registration Failed!" + (error.response?.data?.error || error.message));
        }
    };


    return (
      <div className="login-register-form">
        <h2>Create an account</h2><br/><br/>
        <Forms 
        username = {username}
        setUsername = {setUsername}
        password = {password}
        setPassword = {setPassword}
        handleSubmit={handleSubmit}
        />
      </div>
    );
}

export default Register;
