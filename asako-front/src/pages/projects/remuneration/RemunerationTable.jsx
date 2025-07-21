import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import taskService from 'services/taskService';
import remunerationService from 'services/remunerationService';
import { useProfil } from "contexts/ProfilContext.jsx";
import { Modal } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination.jsx";
import notifyService from "services/notifyService";
import RemunerationCalculModal from "./RemunerationCalculModal";
import ModalMembresInactifs from "./ModalMembersInactifs";
import "../../../assets/css/projects/cashing/remunerationTable.scss";

const RemunerationTable = () => {
  const { projectId } = useParams();

  const [remunerations, setRemunerations] = useState([]);
  const [paidUserIds, setPaidUserIds] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: "",
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmType, setConfirmType] = useState('pay'); // 'pay' ou 'unpay'
  const [userIdToConfirm, setUserIdToConfirm] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const { isAdmin } = useProfil();
  const [admin, setAdmin] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [showModalInactifs, setShowModalInactifs] = useState(false);

  // Pagination et filtres
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [filters, setFilters] = useState({ name: '', role: '', profil: '' });
  const [filterOptions, setFilterOptions] = useState({ roles: [], profils: [] });

  const beneficeTotalDuMois = 500000; // Remplace par ta vraie source si besoin

  // --- Filtres ---
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPage(1);
  };

  useEffect(() => {
    if (!projectId) return;
    taskService.getRemunerationFilterOptions(projectId)
      .then(options => setFilterOptions(options))
      .catch(() => setFilterOptions({ roles: [], profils: [] }));
  }, [projectId]);

  useEffect(() => {
    if (typeof isAdmin === "function") {
      isAdmin(projectId)
        .then(result => setAdmin(result))
        .catch(() => setAdmin(false));
    } else {
      setAdmin(isAdmin);
    }
  }, [isAdmin, projectId]);

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);

    // Étape 1 : nettoyer les rémunérations obsolètes (membres sans points)
    remunerationService.cleanZeroPoint()
      .catch(() => {
        notifyService.warning(<strong>Nettoyage automatique échoué. Vérifiez les droits ou la logique serveur.</strong>);
      })
      .finally(() => {
        // Étape 2 : charger les données après nettoyage
        Promise.all([
          taskService.getPaginated(projectId, page, perPage, filters),
          remunerationService.getAllPaid()
        ])
          .then(([paginated, paidList]) => {
            setRemunerations(paginated.data || []);
            setPagination({
              current_page: paginated.current_page,
              last_page: paginated.last_page,
              per_page: paginated.per_page,
              total: paginated.total,
            });
            setPaidUserIds(paidList.map(p => String(p.user_id)));
          })
          .catch(() => {
            alert("Erreur lors du chargement des rémunérations !");
          })
          .finally(() => setLoading(false));
      });
  }, [projectId, page, filters]);

  const handleResetFilters = () => {
    setFilters({ name: '', role: '', profil: '' });
    setPage(1);
  };

  // Modal confirmation paiement/unpay
  const handleConfirmModal = (userId, type) => {
    setUserIdToConfirm(userId);
    setConfirmType(type); // 'pay' ou 'unpay'
    setShowConfirmModal(true);
  };

  const handleConfirmAction = async () => {
    setUpdatingUserId(userIdToConfirm);
    if (confirmType === 'pay') {
      try {
        await remunerationService.pay(userIdToConfirm);
        setPaidUserIds(prev => [...prev, String(userIdToConfirm)]);
        notifyService.success(<div><strong>Le paiement a été effectué avec succès.</strong></div>);
      } catch (e) {
        notifyService.error(<div><strong>Erreur lors du paiement : {e?.response?.data?.error || "Une erreur est survenue"}</strong></div>);
      }
    } else {
      try {
        await remunerationService.unpay(userIdToConfirm);
        setPaidUserIds(prev => prev.filter(id => id !== String(userIdToConfirm)));
        notifyService.success(<div><strong>Le paiement a été annulé avec succès.</strong></div>);
      } catch (e) {
        notifyService.error(<div><strong>Erreur lors de l'annulation : {e?.response?.data?.error || "Une erreur est survenue"}</strong></div>);
      }
    }
    setUpdatingUserId(null);
    setShowConfirmModal(false);
    setUserIdToConfirm(null);
  };

  const getConfirmText = () => {
    const user = remunerations.find(u => String(u.user_id) === String(userIdToConfirm));
    if (!user) return null;
    if (confirmType === "pay") {
      return (
        <>
          Voulez-vous effectuer le paiement pour <span className="fw-bold">{user.first_name} {user.last_name}</span> ?
        </>
      );
    }
    return (
      <>
        Ce membre a déjà été marqué comme <span className="fw-25">payé</span>.<br />
        Voulez-vous vraiment le marquer comme <span className="fw-bold">non payé</span> ?
      </>
    );
  };

  return (
    <>
      {/* --- Filtres --- */}
      <div className="card mb-4 p-3 shadow-sm border-0">
        <h3 className="mb-4">Filtres</h3>
        <div className="row g-3">
          <div className="col-md-3">
            <div className="form-group">
              <label htmlFor="nameFilter" className="form-label fw-bold text-dark">Recherche par nom</label>
              <input
                id="nameFilter"
                type="text"
                className="form-control"
                name="name"
                placeholder="Tapez le nom ou prénom..."
                value={filters.name}
                onChange={handleFilterChange}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="col-md-3">
            <div className="form-group">
              <label htmlFor="roleFilter" className="form-label">Rôle</label> <br />
              <select
                id="roleFilter"
                className="form-control"
                name="role"
                value={filters.role}
                onChange={handleFilterChange}
              >
                <option value="">Tous les rôles</option>
                {filterOptions.roles.map((role, idx) => (
                  <option key={`role-${idx}`} value={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-md-3">
            <div className="form-group">
              <label htmlFor="profilFilter" className="form-label">Profil</label> <br />
              <select
                id="profilFilter"
                className="form-control"
                name="profil"
                value={filters.profil}
                onChange={handleFilterChange}
              >
                <option value="">Tous les profils</option>
                {filterOptions.profils.map((profil, idx) => (
                  <option key={`profil-${idx}`} value={profil}>{profil}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-md-3 mt-4">
            <button
              className="btn btn-secondary px-4 py-2 h-40 reset"
              onClick={handleResetFilters}
              disabled={!filters.name && !filters.role && !filters.profil}
            >
              Effacer les filtres
            </button>
          </div>
        </div>
      </div>
      {/* --- Tableau --- */}
      <div className="row">
        <div className="col-12">
          <div className="card shadow rounded-4 border-0">
            <div className="card-body p-4">
              <div className="row align-items-center mb-4">
                <div className="col-md-6">
                  <h3 className="fw-bold mb-0">
                      {(filters.name || filters.role || filters.profil)
                        ? `Résultat de la recherche `
                        : "Tableau des rémunérations"}
                    </h3> 
                </div>

                <div className="col-md-6 d-flex justify-content-end gap-5">
                  <button
                    className="btn btn-primary px-4 btn-calcul"
                    type="button"
                    onClick={() => setShowCalcModal(true)}
                  >
                    <i className="bi bi-calculator me-2"></i>
                    Calculer les salaires
                  </button>
                  <button
                    className="btn btn-primary px-4 btn-calcul"
                    onClick={() => setShowModalInactifs(true)}
                  >
                    Voir les membres inactifs
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                {loading ? (
                  <div className="text-center my-5">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-2">Chargement des données...</p>
                  </div>
                ) : (
                  <table className="table table-striped table-hover table-bordered align-middle mb-0 rounded-3 overflow-hidden table-custom">
                    <thead className="table-light">
                      <tr>
                        <th className="text-capitalize">Nom complet</th>
                        <th className="text-capitalize">Profil</th>
                        <th className="text-capitalize">Rôle</th>
                        <th className="text-center text-capitalize">Total points du mois</th>
                        <th className="text-capitalize">Statut de paiement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {remunerations.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="text-center text-muted py-4">
                            {filters.name || filters.role || filters.profil
                              ? "Ce membre n'existe pas ou ne correspond à aucun filtre."
                              : "Aucune donnée pour ce mois"}
                          </td>
                        </tr>
                      ) : (
                        remunerations.map((item, idx) => {
                          const isPaid = paidUserIds.includes(String(item.user_id));
                          return (
                            <tr key={item.user_id || idx}>
                              <td className="fw-semibold">{item.first_name} {item.last_name}</td>
                              <td>{item.profil}</td>
                              <td>{item.roles}</td>
                              <td className="text-center">{item.total_points}</td>
                              <td className='text-center'>
                                {updatingUserId === item.user_id ? (
                                  <div className="d-flex justify-content-center">
                                    <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                                  </div>
                                ) : (
                                  <span
                                    role="button"
                                    className={`badge fs-8 fw-semibold px-2 py-1 text-dark text-center ${isPaid ? 'bg-success' : 'bg-danger'} ${admin ? 'cursor-pointer' : 'cursor-not-allowed disabled'} same-width-badge`}
                                    onClick={admin ? () => handleConfirmModal(item.user_id, isPaid ? 'unpay' : 'pay') : undefined}
                                    tabIndex={admin ? 0 : -1}
                                    aria-disabled={!admin}
                                  >
                                    {isPaid ? "Payé" : "Non payé"}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>

                  </table>
                )}
              </div>
              {!loading && (
                <AsakoPagination
                  page={pagination.current_page}
                  setPage={setPage}
                  pagination={pagination}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal confirmation Paiement/Annulation */}
      <Modal className="asako__modal" show={showConfirmModal} centered onHide={() => setShowConfirmModal(false)}>
        <Modal.Header className="header">
          <h4>Confirmation</h4>
          <i className="bi bi-x-lg pe-auto" onClick={() => setShowConfirmModal(false)}></i>
        </Modal.Header>
        <Modal.Body className="body">
          <p>{getConfirmText()}</p>
        </Modal.Body>
        <Modal.Footer className="footer">
          <button className={`asako-btn ${confirmType === 'unpay' ? 'asako-btn-danger' : 'asako-btn-success'}`}
            onClick={handleConfirmAction}
            disabled={updatingUserId === userIdToConfirm}
          >
            {updatingUserId === userIdToConfirm ? (
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            ) : null}
            {confirmType === 'pay' ? 'Confirmer le paiement' : "Confirmer l'annulation"}
          </button>
        </Modal.Footer>
      </Modal>

      <ModalMembresInactifs show={showModalInactifs} onClose={() => setShowModalInactifs(false)} />

      <RemunerationCalculModal
        show={showCalcModal}
        onClose={() => setShowCalcModal(false)}
        remunerationData={remunerations}
        beneficeTotal={beneficeTotalDuMois}
        defaultPourcentage={80}
      />
    </>
  );
};

export default RemunerationTable;