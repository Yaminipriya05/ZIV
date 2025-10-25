import { createContext, useState, useContext, useEffect } from "react";
import api from "./api";


const UserContext = createContext();

function useUser() {
    return useContext(UserContext);
}


function UserProvider({children}){
    const [user, setUser] = useState(null);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = () => {
        setUser(null);
    };

        
    useEffect(() => {
        const access_token = localStorage.getItem("access_token");
        if(access_token){
            api.get('/me')
            .then(res => setUser(res.data))
            .catch(() => localStorage.removeItem("access_token"));
        }
    }, []);

    return (
        <UserContext.Provider value = {{user, login, logout }}>
            {children}
        </UserContext.Provider>
    );
}



export { useUser, UserProvider };