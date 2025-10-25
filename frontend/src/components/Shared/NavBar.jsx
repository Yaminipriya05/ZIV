import { Link } from 'react-router-dom';
import ziv_grey from '../../assets/ziv_grey.png';
import user_logo from '../../assets/user_logo.png';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';


function NavBar({user, page}){
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        navigate('/login');
    };

    return (
        <header id="header-navbar">
            <nav id="navbar-left">
                <img src={ziv_grey} alt="ZIV logo" className='logo' />
                <h4 style={{ fontFamily: 'Arial MT Pro' }}>Ziv</h4>
 </nav>

            <nav id="navbar-right">
                {user ? (
                <>
                    <img src={user_logo}  alt="Profile"
                    className="logo" 
                    onClick = {() => setShowDropdown((prev) => !prev)}
                    />

                    {showDropdown && (
                        <div className="user-dropdown">
                            <p>Welcome {user.username}</p>
                            <button onClick={handleLogout}>Logout</button>
                        </div>
                    )}
                    
                </>
            ) : (
                <>
                    {page === "login" && (<Link to="/register" className="link-to">Register</Link>)}
                    {page ==="register" && (<Link to="/login" className="link-to">Login</Link>)}
                </>
            )}
            </nav>
            
        </header>
    );
}

export default NavBar;