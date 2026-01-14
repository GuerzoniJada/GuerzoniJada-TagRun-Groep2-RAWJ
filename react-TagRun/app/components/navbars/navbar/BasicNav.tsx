import "./BasicNav.css";
import { Gamepad2, ChartNoAxesColumn, Home, Users, MapPin, BarChart3 } from "lucide-react";
import { useState } from "react";

const BasicNav = () => {
    const [activeIcon, setActiveIcon] = useState("home");

    return (
        <nav className="basic-nav">
            <button 
                className={`nav-icon ${activeIcon === "game" ? "active" : ""}`}
                onClick={() => setActiveIcon("game")}
            >
                <Gamepad2 />
            </button>
            <button 
                className={`nav-icon ${activeIcon === "stats" ? "active" : ""}`}
                onClick={() => setActiveIcon("stats")}
            >
                <ChartNoAxesColumn />
            </button>
            <button 
                className={`nav-icon ${activeIcon === "home" ? "active" : ""}`}
                onClick={() => setActiveIcon("home")}
            >
                <Home />
            </button>
            <button 
                className={`nav-icon ${activeIcon === "users" ? "active" : ""}`}
                onClick={() => setActiveIcon("users")}
            >
                <Users />
            </button>
            <button 
                className={`nav-icon ${activeIcon === "map" ? "active" : ""}`}
                onClick={() => setActiveIcon("map")}
            >
                <MapPin />
            </button>
        </nav>
    )
}

export default BasicNav;