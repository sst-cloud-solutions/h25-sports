import React from "react";
import { FaBolt } from "react-icons/fa6";


export default function Navbar(){
  return (
    <nav className="py-3">
      <div className="container d-flex justify-content-between align-items-center">
        <div className="brand">
          <div className="logo"></div>
          <div>
            <h1 style={{margin:0}}>H25 Sports</h1>
            <div className="muted" style={{fontSize:12}}>Live Analytics — Soccer</div>
          </div>
        </div>
        <div className="d-flex align-items-center">
          <button className="btn btn-outline-light btn-sm me-2">Follow</button>
          <button className="btn btn-warning btn-sm"><FaBolt /> Live</button>
        </div>
      </div>
    </nav>
  );
}
