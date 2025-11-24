import React, { useEffect, useState } from "react";
import { Modal, Button, Spinner, Table } from "react-bootstrap";
import { useParams } from "react-router-dom";
import teamService from "services/teamService";
import taskService from "services/taskService";
import { renderMoisAnnee } from 'helpers';
import "../../../assets/css/projects/cashing/remunerationTable.scss";

const ModalMembresInactifs = ({ show, onClose, selectedMonth, selectedYear }) => {
  const { projectId } = useParams();
  const [loading, setLoading] = useState(false);
  const [inactifs, setInactifs] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!show) return;

    setLoading(true);

    Promise.all([
      teamService.getMembersByProjectId(projectId),
      taskService.getPaginated(
        projectId,
        1,
        100,
        {},
        selectedYear,
        selectedMonth
      )
    ])
      .then(([allMembers, remunData]) => {
        const activeUserIds = Array.isArray(remunData.data)
          ? remunData.data.map(r => String(r.user_id))
          : [];

        const inactifsFiltered = Array.isArray(allMembers)
          ? allMembers.filter(m => !activeUserIds.includes(String(m.id)))
          : [];

        setInactifs(inactifsFiltered);
      })
      .catch(() => setInactifs([]))
      .finally(() => setLoading(false));
  }, [show, projectId, selectedMonth, selectedYear]);


  const getRoles = (user) => {
    if (Array.isArray(user.roles)) {
      return user.roles
        .map(r => typeof r === "string" ? r : (r?.name ?? "-"))
        .join(", ");
    }
    if (typeof user.roles === "object" && user.roles !== null) {
      return user.roles.name ?? "-";
    }
    if (user.role) {
      return typeof user.role === "string"
        ? user.role
        : (user.role.name ?? "-");
    }
    return "-";
  };

  const filteredInactifs = inactifs.filter(user =>
    (`${user.first_name} ${user.last_name}`).toLowerCase().includes(search.toLowerCase()) ||
    (user.profil ?? "-").toLowerCase().includes(search.toLowerCase()) ||
    getRoles(user).toLowerCase().includes(search.toLowerCase())
  );


  return (
    <Modal show={show} onHide={onClose} centered size="md" className="modal-inactifs-large">
      <Modal.Header className="header-modal-inactifs">
        <Modal.Title>
          Membres inactifs ( {renderMoisAnnee(selectedMonth, selectedYear)} )
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>

        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" size="sm" className="me-2" /> Chargement…
          </div>
        ) : !inactifs.length ? (
          <div className="text-muted text-center py-2">
            Aucun membre inactif ce mois-ci.
          </div>
        ) : (
          <>
            <div className="search-right">

              <div className="search-wrapper">
                <i className="bi bi-search search-icon"></i>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Rechercher membres..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="clear-btn"
                    onClick={() => setSearch("")}
                    type="button"
                  >
                    <i className="bi bi-x clear-icon" />
                  </button>
                )}
              </div>
            </div>
            <div className="table-responsive table-scroll-4">
              <Table striped hover bordered className="mb-0 align-middle table-inactifs">
                <thead className="table-light">
                  <tr>
                    <th className="text-capitalize">Nom Complet</th>
                    <th className="text-capitalize">Profil</th>
                    <th className="text-capitalize">Rôle</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInactifs.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="text-center text-muted py-3">
                        Aucun résultat correspondant à votre recherche
                      </td>
                    </tr>
                  ) : (
                    filteredInactifs.map((user, idx) => (
                      <tr key={user.id || idx}>
                        <td className="fw-semibold">
                          <i className="bi bi-person-dash me-2 text-secondary" />
                          {user.first_name} {user.last_name}
                        </td>
                        <td>{user.profil ?? "-"}</td>
                        <td>{getRoles(user)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </>
        )}

      </Modal.Body>

      <Modal.Footer>
        <Button className="btn-lg px-5 py-2 btn-innactif" onClick={onClose}>
          Fermer
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalMembresInactifs;
