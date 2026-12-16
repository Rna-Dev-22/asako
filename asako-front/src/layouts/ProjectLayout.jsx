import React, { useEffect, useState } from "react";
import Navbar from "../templates/shared/Navbar.jsx";
import Sidebar from "../templates/shared/Sidebar.jsx";
import Footer from "templates/shared/Footer.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import { useParams } from "react-router-dom";
import projectService from "../services/projectService";
import "../assets/css/admin/template.scss";

const ProjectLayout = ({ children }) => {
    const [sidebarWidth, setSidebarWidth] = useState(270);

    const { setProjectType, projectType, loadMyRoles, setProjectId, getProjectId } = useProfil();

    const { projectId } = useParams();

    const needSidebar = () => projectType !== null;
    const SIDEBAR_WIDTH = 270;
    const SIDEBAR_CLOSED_WIDTH = 0;

    useEffect(() => {
        if (!projectId) return;
        if (String(getProjectId()) !== String(projectId)) {
            setProjectId(projectId);
        }
    }, [projectId, getProjectId, setProjectId]);

    useEffect(() => {
        const fetchProjectType = async () => {
            if (!projectId) return;
            try {
                const type = await projectService.getProjectType(projectId);
                setProjectType(type);
            } catch (error) {
                console.error("Erreur lors de la récupération du type de projet", error);
            }
        };
        fetchProjectType();
    }, [projectId, setProjectType]);

    useEffect(() => {
        if (!projectId) return;
        Promise.all([loadMyRoles(projectId)]).catch(() => {});
    }, [projectId, loadMyRoles]);

    useEffect(() => {
        setSidebarWidth(projectType !== null ? SIDEBAR_WIDTH : SIDEBAR_CLOSED_WIDTH);
    }, [projectType]);

    const changeSize = () => {
        if (!needSidebar()) {
            setSidebarWidth(0);
            return;
        }
        const body = document.querySelector("body");
        if (body.classList.contains("sidebar-icon-only")) {
            setSidebarWidth(70);
        } else {
            setSidebarWidth(270);
        }
    };

    return (
        <div className="container-scroller">
            <Navbar changeSize={changeSize} fullWidth={!needSidebar()} />
            <div className="container-fluid page-body-wrapper">
                {needSidebar() && <Sidebar setSidebarWidth={setSidebarWidth} />}
                <div className="main-panel" style={{ marginLeft: sidebarWidth }}>
                    <div className="content-wrapper">{children}</div>
                    <Footer />
                </div>
            </div>
        </div>
    );
};

export default ProjectLayout;
