import { useProfil } from 'contexts/ProfilContext.jsx';
import React, { useState, useEffect } from 'react';
import { Dropdown, Spinner } from 'react-bootstrap';
import clientService from 'services/clientService';
import projectService from 'services/projectService';
import ModifyProfileModal from 'components/admin/ModifyProfileModal.jsx';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const Navbar = ({ changeSize, fullWidth }) => {
  const { userInfo, refreshUserInfo, setProfil, setProjectId } = useProfil();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const projectTypeIcons = {
    1: 'bi bi-mortarboard',  // projetType_BOUTIQUE
    2: 'bi bi-bag',        // projetType_FORMATION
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
        className="navbar col-lg-12 col-12 p-lg-0 fixed-top d-flex flex-row"
        style={fullWidth ? { marginLeft: '-270px' } : {}}
      >
        <div
          className="navbar-menu-wrapper d-flex align-items-center justify-content-between"
          style={fullWidth ? { width: '100%' } : {}}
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
                  <Spinner style={{animationDuration: '0.5s' }} animation="border" size="sm" className="me-2" />
                  <span style={{ color: '#666',marginLeft:'10px' }} className="text-muted">Chargement du projet...</span>
                </div>
              ) :
              projects.length > 0 ? (
              <Dropdown className="project-selector">
                <Dropdown.Toggle variant="outline-dark" id="project-dropdown" className="d-flex align-items-center project-toggle border-0">
                  <i className="bi bi-kanban me-2" style={{ color: 'var(--primary-color)' }}></i>
                  <span className="project-name">
                    {currentProject ? currentProject.name : "Sélectionnez un projet"}
                  </span>
                </Dropdown.Toggle>

                <Dropdown.Menu className="project-dropdown-menu">
                  <Dropdown.Header className="dropdown-header">
                    <i className="bi bi-kanban me-2">     </i>
                    Vos projets ({projects.length})
                  </Dropdown.Header>

                  {projects.map((project) => (
                    <Dropdown.Item 
                      key={project.id}
                      onClick={() => handleProjectChange(project)}
                      className={`d-flex align-items-center ${currentProject?.id === project.id ? 'active-project' : ''}`}
                    >
                      <i 
                        className="bi bi-circle-fill me-1" 
                        style={{
                          color: currentProject?.id === project.id ? '#28a745' : (project.color || 'var(--primary-color)'),
                          fontSize: '0.6rem'
                        }}
                      />
                      <span style={{marginLeft:'5px'}} className="project-item-name">{project.name}</span>
                      <i
                        className={projectTypeIcons[project.project_type_id] || 'bi bi-question-circle'}
                        style={{
                          color: currentProject?.id === project.id ? '#28a745' : (project.color || 'var(--primary-color)'),
                          marginLeft: '10px',

                        }} 
                      />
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
                  <i 
                    className="bi bi-person me-1" 
                    style={{ fontSize: '1rem' }}
                  ></i>Mon Profil
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item
                    className="preview-item d-flex align-items-center border-0"
                    onClick={() => clientService.logout()}
                  >
                    <i className="bi bi-box-arrow-right me-1"
                    style={{ fontSize: '1rem' }}
                    ></i> Déconnexion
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
    </>
  );
};

export default Navbar;