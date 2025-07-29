import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import taskService from 'services/taskService';
import remunerationService from 'services/remunerationService';
import dashboardService from 'services/dashboardService';
import { useProfil } from "contexts/ProfilContext.jsx";
import { Modal } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination.jsx";
import notifyService from "services/notifyService";
import RemunerationCalculModal from "./RemunerationCalculModal";
import ModalMembresInactifs from "./ModalMembersInactifs";
import RemunerationPaiementModal from "./RemunerationPaiementModal";
import cashMovementTypeService from "services/cashMovementTypeService";
import cashRegisterService from "services/cashRegisterService";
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
  const [filterOptions, setFilterOptions] = useState({ roles: [], profils: [] });
  const [filters, setFilters] = useState({ name: '', role: '', profil: '' });

  // Période
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [page, setPage] = useState(1);
  const perPage = 20;

  // Pour modals
  const { isAdmin } = useProfil();
  const [admin, setAdmin] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [showModalInactifs, setShowModalInactifs] = useState(false);
  const [showPaiementModal, setShowPaiementModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [totalPointsMoisGlobal, setTotalPointsMoisGlobal] = useState(0);
  const [beneficeTotalDuMois, setBeneficeTotalDuMois] = useState(0);

  // Pour annulation paiement
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [userIdToConfirm, setUserIdToConfirm] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  // Caisses et type de mouvement
  const [caisses, setCaisses] = useState([]);
  const [selectedCaisseId, setSelectedCaisseId] = useState(null);
  const [typeSalaireId, setTypeSalaireId] = useState(null);

  // Filtres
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

  // Charger les caisses
  useEffect(() => {
    if (!projectId) return;
    cashRegisterService.getPaginatedCashRegisterByProject(projectId, 1).then(data => {
      if (data.data && data.data.length > 0) {
        setCaisses(data.data);
        if (data.data.length === 1) {
          setSelectedCaisseId(data.data[0].id);
        }
      }
    });
  }, [projectId]);

  // Charger type mouvement "Charge"
  useEffect(() => {
    if (!projectId) return;
    cashMovementTypeService.getPaginatedCashMovementTypeByProject(projectId, 1).then(data => {
      if (data.data && data.data.length > 0) {
        const chargeType = data.data.find(type => type.name.toLowerCase() === "charge");
        if (chargeType) setTypeSalaireId(chargeType.id);
      }
    });
  }, [projectId]);

  // Récupération rémunérations
  useEffect(() => {
    if (!projectId) return;
    setLoading(true);

    remunerationService.cleanZeroPoint()
      .catch(() => {
        notifyService.warning(<strong>Nettoyage automatique échoué. Vérifiez les droits ou la logique serveur.</strong>);
      })
      .finally(() => {
        Promise.all([
          taskService.getPaginated(projectId, page, perPage, filters, selectedYear, selectedMonth),
          remunerationService.getAllPaid(selectedYear, selectedMonth),
          dashboardService.getProfitsGraphe(projectId, selectedYear)
        ])
          .then(([paginated, paidList, profits]) => {
            setRemunerations(paginated.data || []);
            setTotalPointsMoisGlobal(paginated.total_points_mois || 0);
            const benefice = profits.find(
              item => Number(item.month_movement) === Number(selectedMonth)
            )?.total_profit || 0;
            setBeneficeTotalDuMois(benefice);
            setPagination({
              current_page: paginated.current_page,
              last_page: paginated.last_page,
              per_page: paginated.per_page,
              total: paginated.total,
            });
            setPaidUserIds(
              paidList
                .filter(item => {
                  const createdAt = new Date(item.created_at);
                  const y = createdAt.getFullYear();
                  const m = createdAt.getMonth() + 1;
                  return y === Number(selectedYear) && m === Number(selectedMonth);
                })
                .map(p => String(p.user_id))
            );
          })
          .finally(() => setLoading(false));
      });
  }, [projectId, page, filters, selectedYear, selectedMonth]);

  const handleResetFilters = () => {
    setFilters({ name: '', role: '', profil: '' });
    setPage(1);
  };

  const formatMonthYear = (month, year) =>
    `${new Date(year, month - 1).toLocaleString('fr', { month: 'long' })} ${year}`;

  // Modal annulation paiement
  const handleConfirmModal = (userId) => {
    setUserIdToConfirm(userId);
    setShowConfirmModal(true);
  };

  const handleConfirmAction = async () => {
    setUpdatingUserId(userIdToConfirm);
    try {
      await remunerationService.unpay(userIdToConfirm, selectedYear, selectedMonth);
      setPaidUserIds(prev => prev.filter(id => id !== String(userIdToConfirm)));
      notifyService.success(<div><strong>Le paiement a été annulé avec succès.</strong></div>);
    } catch (e) {
      notifyService.error(<div><strong>Erreur lors de l'annulation : {e?.response?.data?.error || "Une erreur est survenue"}</strong></div>);
    }
    setUpdatingUserId(null);
    setShowConfirmModal(false);
    setUserIdToConfirm(null);
  };

  const getConfirmText = () => {
    const user = remunerations.find(u => String(u.user_id) === String(userIdToConfirm));
    if (!user) return null;
    return (
      <>
        Ce membre a déjà été marqué comme <span className="fw-25">payé</span> pour <b>{selectedMonth}/{selectedYear}</b>.<br />
        Voulez-vous vraiment le marquer comme <span className="fw-bold">non payé</span> ?
      </>
    );
  };

  return (
    <>
      {/* --- Filtres période + autres --- */}
      <div className="card mb-4 p-3 shadow-sm border-0">
        <h3 className="mb-4">Filtres</h3>
        <div className="row g-3">
          {/* Recherche par nom */}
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
          {/* Rôle */}
          <div className="col-md-3">
            <div className="form-group">
              <label htmlFor="roleFilter" className="form-label">Rôle</label>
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
          {/* Profil */}
          <div className="col-md-3">
            <div className="form-group">
              <label htmlFor="profilFilter" className="form-label">Profil</label>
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
          {/* Effacer les filtres */}
          <div className="col-md-3 d-flex pt-3 reset-button-container">
            <button
              className="btn btn-secondary px-2 py-6 w-100 mt-1 pt-10 reset align-self-start"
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
                <div className="col-md-4 text-start">
                  <h3 className="fw-bold mb-0 titre-table-remuneration">
                    {(filters.name || filters.role || filters.profil)
                      ? `Résultat de la recherche `
                      : "Tableau des rémunérations"}
                  </h3>
                </div>
                <div className="col-md-8 ">
                  <div className="row align-items-center">
                    {/* Filtres Mois/Année */}
                    <div className="blocfiltre col-md-4 d-flex align-items-center gap-2 justify-content-start mb-2 mb-md-0">
                      <select
                        className="form-control form-select-sm select-compact me-3"
                        value={selectedMonth}
                        onChange={e => {
                          setSelectedMonth(Number(e.target.value));
                          setPage(1);
                        }}
                      >
                        {[...Array(12)].map((_, i) => (
                          <option value={i + 1} key={i}>
                            {new Date(0, i).toLocaleString('fr', { month: 'long' }).charAt(0).toUpperCase() +
                              new Date(0, i).toLocaleString('fr', { month: 'long' }).slice(1)}
                          </option>
                        ))}
                      </select>
                      <select
                        className="form-control form-select-sm select-compact me-3"
                        value={selectedYear}
                        onChange={e => {
                          setSelectedYear(Number(e.target.value));
                          setPage(1);
                        }}
                      >
                        {[...Array(5)].map((_, idx) => {
                          const year = today.getFullYear() - idx;
                          return <option key={year} value={year}>{year}</option>
                        })}
                      </select>
                    </div>
                    <div className="col-md-8 d-flex justify-content-end align-items-center gap-3">
                      <button
                        className="btn px-4 btn-calcul w-auto"
                        type="button"
                        onClick={() => setShowCalcModal(true)}
                      >
                        <i className="bi bi-calculator me-2"></i>
                        Calculer les salaires
                      </button>
                      <button
                        className="btn px-4 w-auto btn-innactif"
                        onClick={() => setShowModalInactifs(true)}
                      >
                        <i className="bi bi-eye me-2"></i>
                        Voir les membres inactifs
                      </button>
                    </div>
                  </div>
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
                              : `Aucune donnée pour ${formatMonthYear(selectedMonth, selectedYear)}`}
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
                                  <>
                                    {isPaid ? (
                                      <span
                                        role="button"
                                        className={`badge fs-8 fw-semibold px-2 py-1 text-dark text-center bg-success ${admin ? 'cursor-pointer' : 'cursor-not-allowed disabled'} same-width-badge`}
                                        onClick={admin ? () => handleConfirmModal(item.user_id) : undefined}
                                        tabIndex={admin ? 0 : -1}
                                        aria-disabled={!admin}
                                      >
                                        Payé
                                      </span>
                                    ) : (
                                      <span
                                        role="button"
                                        className={`badge fs-8 fw-semibold px-2 py-1 text-dark text-center bg-danger ${admin ? 'cursor-pointer' : 'cursor-not-allowed disabled'} same-width-badge`}
                                        onClick={admin ? () => {
                                          setSelectedUser(item);
                                          setShowPaiementModal(true);
                                        } : undefined}
                                        tabIndex={admin ? 0 : -1}
                                        aria-disabled={!admin}
                                      >
                                        Non payé
                                      </span>
                                    )}
                                  </>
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

      {/* Modal Paiement individuel */}
      <RemunerationPaiementModal
        caisses={caisses}
        selectedCaisseId={selectedCaisseId}
        setSelectedCaisseId={setSelectedCaisseId}
        show={showPaiementModal}
        onClose={() => {
          setShowPaiementModal(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        beneficeTotal={beneficeTotalDuMois}
        totalPointsMois={totalPointsMoisGlobal}
        pourcentage={80}
        typeSalaireId={typeSalaireId}
        projectId={projectId}
        afterPaiement={(userId, salaire) => {
          setPaidUserIds(prev => [...prev, String(userId)]);          
        }}
      />


      {/* Modal confirmation annulation paiement */}
      <Modal className="asako__modal" show={showConfirmModal} centered onHide={() => setShowConfirmModal(false)}>
        <Modal.Header className="header">
          <h4>Confirmation</h4>
          <i className="bi bi-x-lg pe-auto" onClick={() => setShowConfirmModal(false)}></i>
        </Modal.Header>
        <Modal.Body className="body">
          <p>{getConfirmText()}</p>
        </Modal.Body>
        <Modal.Footer className="footer">
          <button className="asako-btn asako-btn-danger"
            onClick={handleConfirmAction}
            disabled={updatingUserId === userIdToConfirm}
          >
            {updatingUserId === userIdToConfirm ? (
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            ) : null}
            Confirmer l'annulation
          </button>
        </Modal.Footer>
      </Modal>

      <ModalMembresInactifs
        show={showModalInactifs}
        onClose={() => setShowModalInactifs(false)}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />
      <RemunerationCalculModal
        show={showCalcModal}
        onClose={() => setShowCalcModal(false)}
        remunerationData={remunerations}
        beneficeTotal={beneficeTotalDuMois}
        defaultPourcentage={80}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />
    </>
  );
};

export default RemunerationTable;
