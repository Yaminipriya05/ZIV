import React from "react";
import NavBar from "../Shared/NavBar";
import SideBar from "../Shared/SideBar";
import {Outlet, useLocation, Navigate} from "react-router-dom";
import { useUser } from "../../UserContext";


function PrivateLayout(){
    const location = useLocation();
    const {user} = useUser();
    const access_token = localStorage.getItem("access_token");

    if (!user && !access_token){
        return <Navigate to="/login" replace />;
    }
    const page =
        location.pathname === '/projects' ? 'projects':
        location.pathname === '/tasks' ? 'tasks' :
        location.pathname === '/comments' ? 'comments' :
        location.pathname === '/dashboard' ? 'dashboard' :
        '';

    return (
        <div className="private-layout">
            <NavBar page ={page} user = {user}/>
            <main className="private-content">
                <SideBar />
                <Outlet />
            </main>
        </div>
    );
}

export default PrivateLayout;