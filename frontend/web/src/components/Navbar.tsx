import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">NeXperio</Link>
      </div>
      <div className="navbar-links">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Home
        </NavLink>
        <NavLink to="/food" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Food
        </NavLink>
        <NavLink to="/street-food" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Street Food
        </NavLink>
        <NavLink to="/culture" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Culture
        </NavLink>
        <NavLink to="/videos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Videos
        </NavLink>
        <NavLink to="/translator" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Translate
        </NavLink>
        <NavLink to="/booking" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Bookings
        </NavLink>
      </div>
      <div className="navbar-actions">
        <button className="btn-main btn-solid" style={{padding: '0.6rem 1.25rem', fontSize: '0.9rem'}}>
          Get App
        </button>
      </div>
    </nav>
  );
}
