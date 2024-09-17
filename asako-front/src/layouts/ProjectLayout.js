import React, { useEffect, useState } from "react";

import Navbar from '../templates/shared/Navbar';
import Sidebar from '../templates/shared/Sidebar';
import Footer from '../templates/shared/Footer';
import "../assets/css/admin/template.scss";
import SettingsPanel from "templates/shared/SettingsPanel";

const ProjectLayout = ({ children }) => {
    const [sidebarWidth, setSidebarWidth] = useState(270);

    const changeSize = () => {
        const body = document.querySelector('body');
        if (body.classList.contains('sidebar-icon-only')) {
            setSidebarWidth(70);
        } else {
            setSidebarWidth(270);
        }
    }

    return (
        <>
            <div className="container-scroller">
                <Navbar changeSize={changeSize}/>
                <div className="container-fluid page-body-wrapper">
                    <Sidebar />
                    <div className="main-panel" style={{marginLeft: sidebarWidth}}>
                        <div className="content-wrapper">
                            { children }
                        </div>
                        <Footer />
                    </div>
                </div>
            </div>
        </>
    );
}
export default ProjectLayout;