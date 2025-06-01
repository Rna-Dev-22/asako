import { useProfil } from 'contexts/ProfilContext';
import React, { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import clientService from 'services/clientService';
import ModifyProfileModal from 'components/admin/ModifyProfileModal';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const Navbar = ({ changeSize, fullWidth }) => {
  const { userInfo, refreshUserInfo } = useProfil();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleProfileClick = () => {
    setShowProfileModal(true);
  };
  const changeSidebarForm = () => {
    document.body.classList.toggle('sidebar-icon-only');
    changeSize();
  }

  const handleModalClose = (updated) => {
    setShowProfileModal(false);
    if (updated) {
      refreshUserInfo();
    }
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
          {!fullWidth && (
            <button
              className="navbar-toggler align-self-center"
              type="button"
              onClick={() => changeSidebarForm()}
            >
              <i className="mdi mdi-menu"></i>
            </button>
          )}
          <ul className="navbar-nav navbar-nav-right">
            <li className="nav-item nav-profile border-0">
              <Dropdown>
                <Dropdown.Toggle className="nav-link count-indicator bg-transparent">
                  <i className="bi bi-person"></i> {userInfo.first_name}{' '}
                  {userInfo.last_name}
                </Dropdown.Toggle>
                <Dropdown.Menu className="preview-list navbar-dropdown pb-3">
                  <Dropdown.Item
                    className="preview-item d-flex align-items-center border-0"
                    onClick={handleProfileClick}
                  >
                    Mon Profil
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item
                    className="preview-item d-flex align-items-center border-0"
                    onClick={() => clientService.logout()}
                  >
                    Déconnexion
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </li>
          </ul>
        </div>
      </nav>

      {/* Modal de modification du profil */}
      <ModifyProfileModal
        show={showProfileModal}
        onHide={handleModalClose}
        user={userInfo}
      />
    </>
  );
};

export default Navbar;