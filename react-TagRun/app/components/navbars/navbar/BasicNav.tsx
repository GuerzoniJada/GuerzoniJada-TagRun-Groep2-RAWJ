import "./BasicNav.css";
import { Gamepad2, ChartNoAxesColumn, Home, Users, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router";

const BasicNav = () => {
    const location = useLocation();

    return (
        <nav className="basic-nav">
            <Link 
                to="/admin/games"
                className={`nav-icon ${location.pathname === "/admin/games" ? "active" : ""}`}
            >
                <Gamepad2 />
            </Link>
            <Link 
                to="/admin/scoreboard"
                className={`nav-icon ${location.pathname === "/admin/scoreboard" ? "active" : ""}`}
            >
                <ChartNoAxesColumn />
            </Link>
            <Link 
                to="/admin/view"
                className={`nav-icon ${location.pathname === "/admin/view" ? "active" : ""}`}
            >
                <Home />
            </Link>
            <Link 
                to="/admin/management-users"
                className={`nav-icon ${location.pathname === "/admin/management-users" ? "active" : ""}`}
            >
                <Users />
            </Link>
            <Link 
                to="/admin/checkpoints"
                className={`nav-icon ${location.pathname === "/admin/checkpoints" ? "active" : ""}`}
            >
                <MapPin />
            </Link>
        </nav>
    )
}

export default BasicNav;