import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Collapse } from 'react-bootstrap';
import { useProfil } from 'contexts/ProfilContext.jsx';
import '../../assets/styles/sidebar.scss';

const Sidebar = ({ setSidebarWidth }) => {
  const TYPE_PROJET = { FORMATION: 1, BOUTIQUE: 2 };

  const {
    getProjectId,
    projectType,
    isAdmin,
    isAdminOrManagerOrCaissier,
    profil,
    roles,
    ROLE_MANAGER_ID,
    ROLE_CAISSIER_ID,
    isThisProfilAdmin,
  } = useProfil();

  const projectId = getProjectId();

  const snapshotAdmin = isThisProfilAdmin
    ? isThisProfilAdmin(profil?.id)
    : Number(profil?.id) === 1;

  const snapshotCanRemAndParam =
    snapshotAdmin ||
    (Array.isArray(roles) && (roles.includes(ROLE_MANAGER_ID) || roles.includes(ROLE_CAISSIER_ID)));


  const [admin, setAdmin] = useState(!!snapshotAdmin);
  const [canRemAndParam, setCanRemAndParam] = useState(!!snapshotCanRemAndParam);
  const [canSeeCaisse, setCanSeeCaisse] = useState(false);
  const [canShowCaisseSidebar, setCanShowCaisseSidebar] = useState(true);

  const [menuState, setMenuState] = useState({});
  const location = useLocation();

  useEffect(() => {
    if (!projectId) return;
    let cancelled = false;

    (async () => {
      try {
        const [isAdm, canSeeAMC] = await Promise.all([
          isAdmin(projectId),
          isAdminOrManagerOrCaissier(projectId),
        ]);
        if (cancelled) return;
        setAdmin(!!isAdm);
        setCanRemAndParam(!!canSeeAMC);
        setCanSeeCaisse(!!canSeeAMC);
      } catch (_) {
        // noop
      } finally {
        if (!cancelled) setCanShowCaisseSidebar(true);
      }
    })();

    return () => { cancelled = true; };
  }, [projectId, isAdmin, isAdminOrManagerOrCaissier]);


  const toggleMenuState = (menuStateKey) => {
    setMenuState(prev => {
      if (prev[menuStateKey]) return { ...prev, [menuStateKey]: false };
      if (Object.keys(prev).length === 0) return { ...prev, [menuStateKey]: true };
      const newState = Object.keys(prev).reduce((acc, k) => { acc[k] = false; return acc; }, {});
      return { ...newState, [menuStateKey]: true };
    });
  };

  useEffect(() => {
    const onRouteChanged = () => {
      setSidebarWidth(270);
      const el = document.querySelector('#sidebar');
      if (el) el.classList.remove('active');

      setMenuState(prev => {
        const newState = Object.keys(prev).reduce((acc, k) => { acc[k] = false; return acc; }, {});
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
          if (location.pathname.startsWith(obj.path)) newState[obj.state] = true;
        });
        return newState;
      });
    };
    onRouteChanged();
  }, [location.pathname, setSidebarWidth]);

  useEffect(() => {
    const body = document.querySelector('body');
    const items = Array.from(document.querySelectorAll('.sidebar .nav-item'));

    items.forEach(el => {
      const over = () => { if (body?.classList.contains('sidebar-icon-only')) el.classList.add('hover-open'); };
      const out = () => { if (body?.classList.contains('sidebar-icon-only')) el.classList.remove('hover-open'); };
      el._over = over; el._out = out;
      el.addEventListener('mouseover', over);
      el.addEventListener('mouseout', out);
    });

    return () => {
      items.forEach(el => {
        if (el._over) el.removeEventListener('mouseover', el._over);
        if (el._out) el.removeEventListener('mouseout', el._out);
        delete el._over; delete el._out;
      });
    };
  }, []);

  const isPathActive = (path) => {
    const p = location.pathname;
    if (path === `/projects/${projectId}/teams`) {
      return p === `/projects/${projectId}/teams/members` || p === `/projects/${projectId}/teams/tasks`;
    }
    if (path === `/projects/${projectId}/cash-movements`) {
      return p.startsWith(`/projects/${projectId}/cash-movements`);
    }
    return p === path;
  };


  const isBoutique = projectType === TYPE_PROJET.BOUTIQUE;
  const isFormation = projectType === TYPE_PROJET.FORMATION;

  return (
    <nav className="sidebar sidebar-offcanvas my-sidebar" id="sidebar">
      <div className="text-center sidebar-brand-wrapper d-flex align-items-center">
        <a className="sidebar-brand brand-logo" href="#">
          <div className='logo'>
            <img src={'/assets/img/Asako.png'} alt='asako logo' />
          </div>
        </a>
        <a className="sidebar-brand brand-logo-mini pt-3" href="#">
          <img src={'/assets/img/Asako.png'} alt='asako logo' />
        </a>
      </div>

      <ul className="nav">

  {/* ✅ TOUJOURS EN PREMIER */}
  <li className={isPathActive(`/projects/${projectId}/dashboard`) ? 'nav-item active' : 'nav-item'}>
    <Link className="nav-link" to={`/projects/${projectId}/dashboard`}>
      <i className="bi bi-graph-up menu-icon"></i>
      <span className="menu-title">Tableau de bord</span>
    </Link>
  </li>

  {/* ✅ Apprenants (Formation) */}
  {isFormation && (
    <li className={isPathActive(`/projects/${projectId}/students`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/students`}>
        <i className="bi bi-person-bounding-box menu-icon"></i>
        <span className="menu-title">Apprenants</span>
      </Link>
    </li>
  )}

  {/* ✅ Caisse */}
  {canShowCaisseSidebar && canSeeCaisse && (
    <li className={isPathActive(`/projects/${projectId}/cash-movements`) ? 'nav-item active' : 'nav-item'}>
      <div
        className={menuState.cashMovements ? 'nav-link menu-expanded' : 'nav-link'}
        onClick={() => toggleMenuState('cashMovements')}
      >
        <i className="bi bi-wallet-fill menu-icon"></i>
        <span className="menu-title">Caisse</span>
        <i className="menu-arrow"></i>
      </div>
      <Collapse in={menuState.cashMovements}>
        <ul className="nav flex-column sub-menu">
          <li className="nav-item">
            <Link className="nav-link" to={`/projects/${projectId}/cash-movements/flows`}>
              Mouvement de caisse
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to={`/projects/${projectId}/cash-movements/parameters`}>
              Paramétrage des caisses
            </Link>
          </li>
        </ul>
      </Collapse>
    </li>
  )}

  {/* ✅ Clients (Boutique) */}
  {isBoutique && (
    <li className={isPathActive(`/projects/${projectId}/clients`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/clients`}>
        <i className="bi bi-people menu-icon"></i>
        <span className="menu-title">Clients</span>
      </Link>
    </li>
  )}

  {/* ✅ Commandes (Boutique) */}
  {isBoutique && (
    <li className={isPathActive(`/projects/${projectId}/orders`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/orders`}>
        <i className="bi bi-bag-fill menu-icon"></i>
        <span className="menu-title">Commandes</span>
      </Link>
    </li>
  )}

  {/* ✅ Équipes */}
  <li className={isPathActive(`/projects/${projectId}/teams`) ? 'nav-item active' : 'nav-item'}>
    <div
      className={menuState.teams ? 'nav-link menu-expanded' : 'nav-link'}
      onClick={() => toggleMenuState('teams')}
    >
      <i className="bi bi-people-fill menu-icon"></i>
      <span className="menu-title">Équipes</span>
      <i className="menu-arrow"></i>
    </div>
    <Collapse in={menuState.teams}>
      <ul className="nav flex-column sub-menu">
        <li className="nav-item">
          <Link className="nav-link" to={`/projects/${projectId}/teams/members`}>
            Membres
          </Link>
        </li>
        <li className="nav-item">
          <Link className="nav-link" to={`/projects/${projectId}/teams/tasks`}>
            Tâches
          </Link>
        </li>

        {/* Rémunération & Paramètre — Admin OU (Manager || Caissier) */}
        {canRemAndParam && (
          <>
            <li className={isPathActive(`/projects/${projectId}/remuneration`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/remuneration`}>
                <i className="bi bi-cash-stack menu-icon"></i>
                <span className="menu-title">Rémunération</span>
              </Link>
            </li>

          </>
        )}

        {isBoutique && (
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
            <li className={isPathActive(`/projects/${projectId}/clients`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/clients`}>
                <i className="bi bi-people menu-icon"></i>
                <span className="menu-title">Clients</span>
                </Link>
            </li>
            <li className={isPathActive(`/projects/${projectId}/products`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/products`}>
                <i className="bi bi-box menu-icon"></i>
                <span className="menu-title">Produits</span>
              </Link>
            </li>
            <li className={isPathActive(`/projects/${projectId}/parametre`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/parametre`}>
                <i className="bi bi-gear-fill menu-icon"></i>
                <span className="menu-title">Paramètre</span>
              </Link>
            </li>
          </>
        )}
        {isFormation && (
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
            <li className={isPathActive(`/projects/${projectId}/parametre`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/parametre`}>
                <i className="bi bi-gear-fill menu-icon"></i>
                <span className="menu-title">Paramètre</span>
              </Link>
            </li>
          </>
        )}
          {true && ( 
              <li className={isPathActive(`/projects/${projectId}/invoices`) ? 'nav-item active' : 'nav-item'}>
                <Link className="nav-link" to={`/projects/${projectId}/invoices`}>
                  <i className="bi bi-receipt menu-icon"></i>
                  <span className="menu-title">Factures</span>
                </Link>
              </li>
          )}
          {(isBoutique || isFormation) && (
            <li className={isPathActive(`/projects/${projectId}/facebook`) ? 'nav-item active' : 'nav-item'}>
              <Link className="nav-link" to={`/projects/${projectId}/facebook`}>
                <i className="bi bi-facebook menu-icon"></i>
                <span className="menu-title">Facebook</span>
              </Link>
            </li>
          )}
      </ul>
    </Collapse>
  </li>

  {/* ✅ Facebook */}
  {(isBoutique || isFormation) && (
    <li className={isPathActive(`/projects/${projectId}/facebook`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/facebook`}>
        <i className="bi bi-facebook menu-icon"></i>
        <span className="menu-title">Facebook</span>
      </Link>
    </li>
  )}

  {/* ✅ Factures */}
  <li className={isPathActive(`/projects/${projectId}/invoices`) ? 'nav-item active' : 'nav-item'}>
    <Link className="nav-link" to={`/projects/${projectId}/invoices`}>
      <i className="bi bi-receipt menu-icon"></i>
      <span className="menu-title">Factures</span>
    </Link>
  </li>

  {/* ✅ Formateurs (Formation) */}
  {isFormation && (
    <li className={isPathActive(`/projects/${projectId}/teams/trainers`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/teams/trainers`}>
        <i className="bi bi-person-fill menu-icon"></i>
        <span className="menu-title">Formateurs</span>
      </Link>
    </li>
  )}

  {/* ✅ Fournisseurs (Boutique) */}
  {isBoutique && (
    <li className={isPathActive(`/projects/${projectId}/suppliers`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/suppliers`}>
        <i className="bi bi-person-fill menu-icon"></i>
        <span className="menu-title">Fournisseurs</span>
      </Link>
    </li>
  )}

  {/* ✅ Formations (Formation) */}
  {isFormation && (
    <li className={isPathActive(`/projects/${projectId}/trainings`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/trainings`}>
        <i className="bi bi-mortarboard-fill menu-icon"></i>
        <span className="menu-title">Formations</span>
      </Link>
    </li>
  )}

  {/* ✅ Produits (Boutique) */}
  {isBoutique && (
    <li className={isPathActive(`/projects/${projectId}/products`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/products`}>
        <i className="bi bi-box menu-icon"></i>
        <span className="menu-title">Produits</span>
      </Link>
    </li>
  )}

  {/* ✅ Rémunération */}
  {canRemAndParam && (
    <li className={isPathActive(`/projects/${projectId}/remuneration`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/remuneration`}>
        <i className="bi bi-cash-stack menu-icon"></i>
        <span className="menu-title">Rémunération</span>
      </Link>
    </li>
  )}

  {/* ✅ TOUJOURS EN DERNIER */}
  {(isBoutique || isFormation) && (
    <li className={isPathActive(`/projects/${projectId}/parametre`) ? 'nav-item active' : 'nav-item'}>
      <Link className="nav-link" to={`/projects/${projectId}/parametre`}>
        <i className="bi bi-gear-fill menu-icon"></i>
        <span className="menu-title">Paramètres</span>
      </Link>
    </li>
  )}

</ul>

    </nav>
  );
};

export default Sidebar;
