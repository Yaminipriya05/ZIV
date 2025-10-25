import NavBar from "../Shared/NavBar";
import { Outlet, useLocation } from "react-router-dom";


function PublicLayout(){
    const location = useLocation();
    const page = 
        location.pathname ==='/login' ? 'login'
        : location.pathname ==='/register' ? 'register'
        : '';


    return(
        <div className="public-layout">
            <NavBar page = {page} />
            <main className="public-content">
                <Outlet />
            </main>
        </div>
    );
}

export default PublicLayout;