import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";
import { AuthContext } from "../contexts/AuthContext";
// import logo from "/images/videoChatIcon.png"

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { userData } = useContext(AuthContext);
  const { handleLogout } = useContext(AuthContext);

  return (
    <nav className="glass navBar">
      <div className="nav-left">
        <img className="logo" src="/images/logo.png" alt="logo" />
      </div>

      <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
        ☰
      </div>

      <div className={`nav-right ${menuOpen ? "active" : ""}`}>
        <ul>
          {!userData && <li><Link to="/auth" onClick={() => setMenuOpen(false)}>Register</Link></li>}
          <li><Link className="loginBtn" to="/docs">Docs</Link></li>
          {!userData && (
            <li>
              <Link to="/auth" className="loginBtn" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            </li>
          )}
          
          {userData && (
            <li>
              <button className="logoutBtn " onClick={handleLogout} style={{marginRight:12}}>Logout</button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}