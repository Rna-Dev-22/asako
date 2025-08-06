import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Collapse } from 'react-bootstrap';
import { useProfil } from 'contexts/ProfilContext.jsx';
import '../../assets/styles/sidebar.scss';

const Sidebar = ({setSidebarWidth}) => {
  const TYPE_PROJET = {
    FORMATION: 1,
    BOUTIQUE: 2
  };
  const { getProjectId, getProjectType } = useProfil();
  const [profilTypeId, setProfilTypeId] = useState(null);
  const projectId = getProjectId();

  const { isAdmin } = useProfil();
  const [menuState, setMenuState] = useState({});
  const location = useLocation();
  const [admin, setAdmin] = useState(false);
  const [canShowCaisseSidebar, setCanShowCaisseSidebar] = useState(false);

  useEffect(() => {
    if (!projectId) {
      return;
    }
    getProjectType()
      .then(type => {
        setProfilTypeId(type);
      })
      .catch(error => {
        console.error("Erreur lors de la récupération du type de projet sidebar:", error);
      });

    isAdmin(projectId)
      .then(result => {
        setAdmin(result)
      })
      .catch(error => console.log(error))
      .finally(() => {
        setCanShowCaisseSidebar(true);
      });
  }, [projectId]);

  const toggleMenuState = (menuStateKey) => {
    if (menuState[menuStateKey]) {
      setMenuState(prevState => ({ ...prevState, [menuStateKey]: false }));
    } else if (Object.keys(menuState).length === 0) {
      setMenuState(prevState => ({ ...prevState, [menuStateKey]: true }));
    } else {
      setMenuState(prevState => {
        const newState = Object.keys(prevState).reduce((acc, key) => {
          acc[key] = false;
          return acc;
        }, {});
        return { ...newState, [menuStateKey]: true };
      });
    }
  };

  useEffect(() => {
    const onRouteChanged = () => {
      setSidebarWidth(270);
      document.querySelector('#sidebar').classList.remove('active');
      setMenuState(prevState => {
        const newState = Object.keys(prevState).reduce((acc, key) => {
          acc[key] = false;
          return acc;
        }, {});
        
        const dropdownPaths = [
          { path: '/apps', state: 'appsMenuOpen' },
          { path: '/basic-ui', state: 'basicUiMenuOpen' },
          { path: '/form-elements', state: 'formElementsMenuOpen' },
          { path: '/tables', state: 'tablesMenuOpen' },
          { path: '/icons', state: 'iconsMenuOpen' },
          { path: '/charts', state: 'chartsMenuOpen' },
          { path: '/user-pages', state: 'userPagesMenuOpen' },
          { path: '/error-pages', state: 'errorPagesMenuOpen' },
        ];

        dropdownPaths.forEach(obj => {
          if (location.pathname.startsWith(obj.path)) {
            newState[obj.state] = true;
          }
        });

        return newState;
      });
    };

    onRouteChanged();
  }, [location.pathname]);

  useEffect(() => {
    const body = document.querySelector('body');
    const handleMouseOver = (el) => {
      if (body.classList.contains('sidebar-icon-only')) {
        el.classList.add('hover-open');
      }
    };
    const handleMouseOut = (el) => {
      if (body.classList.contains('sidebar-icon-only')) {
        el.classList.remove('hover-open');
      }
    };

    document.querySelectorAll('.sidebar .nav-item').forEach(el => {
      el.addEventListener('mouseover', () => handleMouseOver(el));
      el.addEventListener('mouseout', () => handleMouseOut(el));
    });

    return () => {
      document.querySelectorAll('.sidebar .nav-item').forEach(el => {
        el.removeEventListener('mouseover', () => handleMouseOver(el));
        el.removeEventListener('mouseout', () => handleMouseOut(el));
      });
    };
  }, []);

  const isPathActive = (path) => {
    const currentPath = location.pathname;
    if (path === `/projects/${projectId}/teams`) {
      // "Équipes" est actif uniquement pour /teams/members ou /teams/tasks
      return currentPath === `/projects/${projectId}/teams/members` || currentPath === `/projects/${projectId}/teams/tasks`;
    }
    // "Formateurs" est actif uniquement pour /teams/trainers
    return currentPath === path;
  };

  return (
    <nav className="sidebar sidebar-offcanvas my-sidebar" id="sidebar">
      <div className="text-center sidebar-brand-wrapper d-flex align-items-center">
        <a className="sidebar-brand brand-logo" href="#">
          <div className='logo'>
            <img src={'/assets/img/Asako.png'} alt='asako logo'/>
          </div>
        </a>
        <a className="sidebar-brand brand-logo-mini pt-3" href="#">
          <img src={'/assets/img/Asako.png'} alt='asako logo'/>
        </a>
      </div>
      <ul className="nav">
        <li className={isPathActive(`/projects/${projectId}/dashboard`) ? 'nav-item active' : 'nav-item'}>
          <Link className="nav-link" to={`/projects/${projectId}/dashboard`}>
            <i className="bi bi-graph-up menu-icon"></i>
            <span className="menu-title">Tableaux de bord</span>
          </Link>
        </li>
        { canShowCaisseSidebar && (
            admin ? 
            <li className={isPathActive(`/projects/${projectId}/cash-movements`) ? 'nav-item active' : 'nav-item'}>
              <div className={menuState.cashMovements ? 'nav-link menu-expanded' : 'nav-link'} onClick={() => toggleMenuState('cashMovements')} data-toggle="collapse">
                <i className="bi bi-wallet-fill menu-icon"></i>
                <span className="menu-title">Caisse</span>
                <i className="menu-arrow"></i>
              </div>
              <Collapse in={menuState.cashMovements}>
                <ul className="nav flex-column sub-menu">
                  <li className="nav-item">
                    <Link className={isPathActive(`/projects/${projectId}/cash-movements/flows`) ? 'nav-link active' : 'nav-link'} to={`/projects/${projectId}/cash-movements/flows`}>
                      Mouvement de caisse
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link className={isPathActive(`/projects/${projectId}/cash-movements/parameters`) ? 'nav-link active' : 'nav-link'} to={`/projects/${projectId}/cash-movements/parameters`}>
                      Paramétrage des caisses
                    </Link>
                  </li>
                </ul>
              </Collapse>
            </li>
            :
            <li className={isPathActive(`/projects/${projectId}/cash-movements`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/cash-movements`}>
                <i className="bi bi-cash-fill menu-icon"></i>
                <span className="menu-title">Mouvement de caisse</span>
              </Link>
            </li> )
        }
        <li className={isPathActive(`/projects/${projectId}/teams`) ? 'nav-item active' : 'nav-item'}>
          <div className={menuState.teams ? 'nav-link menu-expanded' : 'nav-link'} onClick={() => toggleMenuState('teams')} data-toggle="collapse">
            <i className="bi bi-people-fill menu-icon"></i>
            <span className="menu-title">Équipes</span>
            <i className="menu-arrow"></i>
          </div>
          <Collapse in={menuState.teams}>
            <ul className="nav flex-column sub-menu">
              <li className="nav-item">
                <Link className={isPathActive(`/projects/${projectId}/teams/members`) ? 'nav-link active' : 'nav-link'} to={`/projects/${projectId}/teams/members`}>
                  Membres
                </Link>
              </li>
              <li className="nav-item">
                <Link className={isPathActive(`/projects/${projectId}/teams/tasks`) ? 'nav-link active' : 'nav-link'} to={`/projects/${projectId}/teams/tasks`}>
                  Tâches
                </Link>
              </li>
            </ul>
          </Collapse>
        </li>
        <li className={isPathActive(`/projects/${projectId}/remuneration`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/remuneration`}>
                <i className="bi bi-cash-stack menu-icon"></i>
                <span className="menu-title">Rémunération</span>
              </Link>
            </li>
        {profilTypeId === TYPE_PROJET.BOUTIQUE && (
          <>
            <li className={isPathActive(`/projects/${projectId}/suppliers`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/suppliers`}>
                <i className="bi bi-person-fill menu-icon"></i>
                <span className="menu-title">Fournisseurs</span>
              </Link>
            </li>
            <li className={isPathActive(`/projects/${projectId}/orders`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/orders`}>
                <i className="bi bi-bag-fill menu-icon"></i>
                <span className="menu-title">Commandes</span>
              </Link>
            </li>
          </>
        )}
        {profilTypeId === TYPE_PROJET.FORMATION && (
          <>
            <li className={isPathActive(`/projects/${projectId}/teams/trainers`) ? 'nav-item active formateurs-item' : 'nav-item formateurs-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/teams/trainers`}>
                <i className="bi bi-person-fill menu-icon"></i>
                <span className="menu-title">Formateurs</span>
              </Link>
            </li>
            <li className={isPathActive(`/projects/${projectId}/trainings`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/trainings`}>
                <i className="bi bi-mortarboard-fill menu-icon"></i>
                <span className="menu-title">Formation</span>
              </Link>
            </li>
            <li className={isPathActive(`/projects/${projectId}/students`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/students`}>
                <i className="bi bi-person-bounding-box menu-icon"></i>
                <span className="menu-title">Apprenants</span>
              </Link>
            </li>
          </>
        )}
        <li className={isPathActive(`/projects/choose`) ? 'nav-item active' : 'nav-item'}>
          <Link className="nav-link" to={`/projects/choose`}>
            <i className="bi bi-kanban-fill menu-icon"></i>
            <span className="menu-title">Mes Projets</span>
          </Link>
        </li>



      </ul>
    </nav>
  );
};

export default Sidebar;
