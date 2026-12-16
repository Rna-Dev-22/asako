import { useProfil } from "contexts/ProfilContext.jsx";
import React, { useState, useEffect } from "react";
import { Dropdown, Spinner } from "react-bootstrap";
import clientService from "services/clientService";
import projectService from "services/projectService";
import ModifyProfileModal from "components/admin/ModifyProfileModal.jsx";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "assets/css/navbar.scss";
import NotificationBell from "./NotificationBell";

const Navbar = ({ changeSize, fullWidth }) => {
    const { userInfo, refreshUserInfo, setProfil, setProjectId } = useProfil();
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [currentProject, setCurrentProject] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const projectTypeIcons = {
        1: "bi bi-mortarboard-fill", // projetType_FORMATION
        2: "bi bi-bag-fill", // projetType_BOUTIQUE
    };

    useEffect(() => {
        const loadProjects = (attempt = 1) => {
            projectService
                .getClientConnectedProject()
                .then(async (result) => {
                    if (!result?.projects) {
                        throw new Error("Réponse projet invalide ou vide");
                    }
                    const projectsWithType = await Promise.all(
                        result.projects.map(async (p) => {
                            const typeId = await projectService.getProjectType(p.id);
                            return { ...p, project_type_id: typeId };
                        }),
                    );
                    setProjects(projectsWithType);

                    const match = window.location.pathname.match(/\/projects\/(\d+)/);
                    const projectIdFromUrl = match ? parseInt(match[1], 10) : null;
                    if (projectIdFromUrl) {
                        const selected = projectsWithType.find((p) => p.id === projectIdFromUrl);
                        if (selected) setCurrentProject(selected);
                    }
                })
                .catch((error) => {
                    console.error(error);
                    if (attempt < 3) {
                        setTimeout(() => loadProjects(attempt + 1), 1000 * attempt);
                    }
                })
                .finally(() => setLoading(false));
        };

        loadProjects();
    }, []);

    const handleProfileClick = () => {
        setShowProfileModal(true);
    };

    const changeSidebarForm = () => {
        document.body.classList.toggle("sidebar-icon-only");
        changeSize();
    };

    const handleModalClose = (updated) => {
        setShowProfileModal(false);
        if (updated) {
            refreshUserInfo();
        }
    };

    const handleProjectChange = (project) => {
        setCurrentProject(project);
        setProfil({
            id: project.profil_id,
            name: project.profil,
        });
        setProjectId(project.id);

        // Redirection vers le dashboard du projet sélectionné
        window.location.href = `/projects/${project.id}/dashboard`;
    };

    return (
        <>
            <nav
                className={`navbar col-lg-12 col-12 p-lg-0 fixed-top d-flex flex-row ${fullWidth ? "navbar--full" : ""}`}
            >
                <div
                    className={`navbar-menu-wrapper d-flex align-items-center justify-content-between ${fullWidth ? "nav-bar-menu-wrapper-full" : ""}`}
                >
                    <div className="d-flex align-items-center">
                        {!fullWidth && (
                            <button
                                className="navbar-toggler align-self-center me-3"
                                type="button"
                                onClick={changeSidebarForm}
                            >
                                <i className="mdi mdi-menu"></i>
                            </button>
                        )}

                        {/* Liste déroulante des projets */}
                        {loading ? (
                            <div className="d-flex align-items-center me-3">
                                <Spinner animation="border" size="sm" className="me-2 spinner-fast" />
                                <span className="text-muted charged-text">Chargement du projet...</span>
                            </div>
                        ) : projects.length > 0 ? (
                            <Dropdown className="project-selector">
                                <Dropdown.Toggle
                                    variant="outline-dark"
                                    id="project-dropdown"
                                    className="d-flex align-items-center project-toggle border-0"
                                >
                                    <i
                                        className={`icon mr-2 ${currentProject ? projectTypeIcons[currentProject.project_type_id] || "bi bi-question-circle" : "bi bi-kanban"} default-color`}
                                    ></i>
                                    <span className="project-name">
                                        {currentProject ? currentProject.name : "Sélectionnez un projet"}
                                    </span>
                                </Dropdown.Toggle>

                                <Dropdown.Menu className="project-dropdown-menu">
                                    <Dropdown.Header className="dropdown-header">
                                        <i className="bi bi-kanban mr-2"> </i>
                                        Vos projets ({projects.length})
                                    </Dropdown.Header>

                                    {projects.map((project) => (
                                        <Dropdown.Item
                                            key={project.id}
                                            onClick={() => handleProjectChange(project)}
                                            className={`d-flex align-items-center ${currentProject?.id === project.id ? "active-project" : ""}`}
                                        >
                                            <i
                                                className={`icon mr-2 ${projectTypeIcons[project.project_type_id] || "bi bi-question-circle"} ${currentProject?.id === project.id ? "current-project-color" : "default-color"}`}
                                            />
                                            <span className="project-item-name">{project.name}</span>
                                        </Dropdown.Item>
                                    ))}
                                </Dropdown.Menu>
                            </Dropdown>
                        ) : (
                            <div className="me-3">Aucun projet</div>
                        )}
                    </div>

                    <ul className="navbar-nav navbar-nav-right">
                        <li className="nav-item">
                            <NotificationBell />
                        </li>
                        <li className="nav-item nav-profile border-0">
                            <Dropdown>
                                <Dropdown.Toggle className="nav-link count-indicator bg-transparent">
                                    <i className="bi bi-person"></i> {userInfo.first_name} {userInfo.last_name}
                                </Dropdown.Toggle>
                                <Dropdown.Menu className="preview-list navbar-dropdown pb-3">
                                    <Dropdown.Item
                                        className="preview-item d-flex align-items-center border-0"
                                        onClick={handleProfileClick}
                                    >
                                        <i className="bi bi-person me-1"></i> Mon Profil
                                    </Dropdown.Item>
                                    <Dropdown.Divider />
                                    <Dropdown.Item
                                        className="preview-item d-flex align-items-center border-0"
                                        onClick={() => clientService.logout()}
                                    >
                                        <i className="bi bi-box-arrow-right me-1"></i> Déconnexion
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        </li>
                    </ul>
                </div>
            </nav>

            <ModifyProfileModal show={showProfileModal} onHide={handleModalClose} user={userInfo} />
        </>
    );
};

export default Navbar;
