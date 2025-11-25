import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/appliances.css";

export default function Appliance({ name, status, setManualOverride }) {
  const [on, setOn] = useState(false);
  const navigate = useNavigate();

  const isLights = name === "Lights";
  const trueStatus = status !== undefined ? status : on;

  const handleClick = () => {
    navigate(`/${name.toLowerCase()}`);
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (isLights && setManualOverride) {
      setManualOverride(!trueStatus);
    } else {
      setOn((prev) => !prev);
    }
  };

  return (
    <div className="appliance-card cursor-pointer" onClick={handleClick}>
      <h3 className="appliance-title">{name}</h3>
      <div className={`appliance-status ${trueStatus ? "status-on" : "status-off"}`}>
        Status: {trueStatus ? "On" : "Off"}
      </div>
      <button
        className="toggle-btn"
        onClick={handleToggle}
      >
        Turn {trueStatus ? "Off" : "On"}
      </button>
    </div>
  );
}





