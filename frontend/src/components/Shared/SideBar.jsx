import {Link} from 'react-router-dom';



function SideBar(){

    return (
        <nav className="sidebar">
                <Link to="/dashboard" className="link-to">Dashboard</Link>
                <Link to="/tasks" className="link-to">Tasks</Link>
                <Link to="/comments" className="link-to">Comments</Link>
            
        </nav>
    );

}

export default SideBar