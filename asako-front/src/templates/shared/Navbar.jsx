import { useProfil } from 'contexts/ProfilContext.jsx';
import React, { useState, useEffect } from 'react';
import { Dropdown, Spinner } from 'react-bootstrap';
import clientService from 'services/clientService';
import projectService from 'services/projectService';
import FacebookService from 'services/FacebookService.js';
import FacebookPageModal from 'components/FacebookPageModal.jsx';
import ModifyProfileModal from 'components/admin/ModifyProfileModal.jsx';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'assets/css/navbar.scss'

const Navbar = ({ changeSize, fullWidth }) => {
  const { userInfo, refreshUserInfo, setProfil, setProjectId } = useProfil();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showFacebookModal, setShowFacebookModal] = useState(false);
  const [pageInfo, setPageInfo] = useState(null);
  const [currentProject, setCurrentProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const projectTypeIcons = {
    1: 'bi bi-mortarboard-fill',  // projetType_FORMATION
    2: 'bi bi-bag-fill',        // projetType_BOUTIQUE
  };

  const loadProjects = () => {
  projectService.getClientConnectedProject()
    .then(async result => {
      setProjects(result.projects);
      // On récupère l'ID du projetType pour chaque projet
      const projectsWithType = await Promise.all(
        result.projects.map(async (p) => {
          const typeId = await projectService.getProjectType(p.id);
          return { ...p, project_type_id: typeId };
        })
      );
      setProjects(projectsWithType);

      // Obtenir l'ID du projet depuis l'URL
      const match = window.location.pathname.match(/\/projects\/(\d+)/);
      const projectIdFromUrl = match ? parseInt(match[1], 10) : null;

      if (projectIdFromUrl) {
        const selected = result.projects.find(p => p.id === projectIdFromUrl);
        if (selected) {
          setCurrentProject(selected);
        }
      }
      //On ne sélectionne plus automatiquement le 1er projet
    })
    .catch(error => console.error(error))
    .finally(() => setLoading(false));
};


  useEffect(() => {
    loadProjects();
  }, []);

  const handleProfileClick = () => {
    setShowProfileModal(true);
  };

  const changeSidebarForm = () => {
    document.body.classList.toggle('sidebar-icon-only');
    changeSize();
  };

  const handleModalClose = (updated) => {
    setShowProfileModal(false);
    if (updated) {
      refreshUserInfo();
    }
  };

  const handleFacebookInfo = async () => {
  try {
    const data = await FacebookService.getPageInformation();
    setPageInfo(data);
    setShowFacebookModal(true);
  } catch (error) {
    alert("Erreur lors de la récupération des infos Facebook.");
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
        className={`navbar col-lg-12 col-12 p-lg-0 fixed-top d-flex flex-row ${fullWidth ? 'navbar--full' : ''}`}
      >
        <div
          className={`navbar-menu-wrapper d-flex align-items-center justify-content-between ${fullWidth ? 'nav-bar-menu-wrapper-full' : ''}`}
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
              ) :
              projects.length > 0 ? (
              <Dropdown className="project-selector">
                <Dropdown.Toggle variant="outline-dark" id="project-dropdown" className="d-flex align-items-center project-toggle border-0">
                  <i className="bi bi-kanban me-2"></i>
                  <span className="project-name">
                    {currentProject ? currentProject.name : "Sélectionnez un projet"}
                  </span>
                </Dropdown.Toggle>

                <Dropdown.Menu className="project-dropdown-menu">
                  <Dropdown.Header className="dropdown-header">
                    <i className="bi bi-kanban mr-2">     </i>
                    Vos projets ({projects.length})
                  </Dropdown.Header>

                  {projects.map((project) => (
                    <Dropdown.Item 
                      key={project.id}
                      onClick={() => handleProjectChange(project)}
                      className={`d-flex align-items-center ${currentProject?.id === project.id ? 'active-project' : ''}`}
                    >         
                      <i
                        className={`icon mr-2 ${projectTypeIcons[project.project_type_id] || 'bi bi-question-circle'} ${currentProject?.id === project.id ? 'current-project-color' : 'default-color'}`} 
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
                    onClick={handleFacebookInfo}
                  >
                    <i className="bi bi-facebook menu-icon"></i>
                    <span className="menu-title">Infos Page Facebook</span>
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

      <ModifyProfileModal
        show={showProfileModal}
        onHide={handleModalClose}
        user={userInfo}
      />
      <FacebookPageModal
        show={showFacebookModal}
        onHide={() => setShowFacebookModal(false)}
        pageInfo={pageInfo}
      />

    </>
  );
};

export default Navbar;