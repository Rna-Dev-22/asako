import React from "react";

import Navbar from '../templates/shared/Navbar';
import Sidebar from '../templates/shared/Sidebar';
import "../assets/css/admin/template.scss";

const ProjectLayout = ({ children }) => {

    return (
        <>
            <div className="container-scroller">
                <Navbar />
                <div className="container-fluid page-body-wrapper">
                    <Sidebar />
                    <div className="main-panel">
                        <div className="content-wrapper">
                            { children }
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
export default ProjectLayout;