import Forms from "./AuthForm.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import { useUser } from "../../UserContext.jsx";


function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();
    const { login } = useUser();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');


        try{
            const response = await api.post('/login', {username, password});
            
            if (response.data.access_token) {
                localStorage.setItem('access_token', response.data.access_token);
                login(response.data.user);
                navigate('/dashboard');
            }
        }catch (error){
            const msg = error.responseponse?.data?.error || "Login failed!";
            setErrorMsg(msg)
           // alert('Login failed!' + error.responseponse?.data?.error || error.message);

        }
    };




  return (
    <div className="login-register-form">
        <h2>Please login</h2><br/><br/>
        {errorMsg && <p style={{color:"white",
                                backgroundColor: "#e0a2899b",
                                padding: "10px",
                                border: "1px solid grey",
                                borderRadius: "3px",
        }}>{errorMsg}</p>}
        <Forms 
        username = {username}
        setUsername = {setUsername}
        password = {password}
        setPassword={setPassword}
        handleSubmit={handleSubmit}
        
        />
      </div>
    
  );
}

export default Login;
