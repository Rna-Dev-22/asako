import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import taskService from "services/taskService";
import { Col, Row } from "react-bootstrap";
import remunerationService from "services/remunerationService";
import remunerationFixeService from "services/remunerationFixeService";
import { useProfil } from "contexts/ProfilContext.jsx";
import { Modal } from "react-bootstrap";
import AsakoPagination from "components/AsakoPagination.jsx";
import notifyService from "services/notifyService";
import RemunerationCalculModal from "./RemunerationCalculModal";
import ModalMembresInactifs from "./ModalMembersInactifs";
import MemberPointsDetaislModal from "./memberPointsDetaislModal";
import dashboardService from "services/dashboardService";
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

    // Détails membre (points du mois)
    const [showMemberPoints, setShowMemberPoints] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);
    // Confirmation modale
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmType, setConfirmType] = useState("pay");
    const [userIdToConfirm, setUserIdToConfirm] = useState(null);
    const [updatingUserId, setUpdatingUserId] = useState(null);

    // Permissions via ProfilContext (Admin || Manager || Caissier)
    const { isAdminOrManagerOrCaissier, userInfo } = useProfil();
    const userId = userInfo?.id;
    const [canPay, setCanPay] = useState(false);
    const [permLoading, setPermLoading] = useState(true);

    const [showCalcModal, setShowCalcModal] = useState(false);
    const [showModalInactifs, setShowModalInactifs] = useState(false);

    // Pagination et filtres
    const [page, setPage] = useState(1);
    const perPage = 20;
    const [filters, setFilters] = useState({ name: "", role: "", profil: "" });
    const [filterOptions, setFilterOptions] = useState({ roles: [], profils: [] });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const lastAvailableMonth = currentMonth;

    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [selectedMonth, setSelectedMonth] = useState(lastAvailableMonth);
    const [validYears, setValidYears] = useState([]);

    const getMonthsForYear = (year) => {
        if (Number(year) < currentYear) {
            return Array.from({ length: 12 }, (_, i) => i + 1);
        }
        const count = Math.max(1, lastAvailableMonth);
        return Array.from({ length: count }, (_, i) => i + 1);
    };

    const monthsForSelectedYear = getMonthsForYear(selectedYear);

    useEffect(() => {
        if (Number(selectedYear) === currentYear) {
            const maxMonth = Math.max(1, lastAvailableMonth);
            if (selectedMonth > maxMonth) {
                setSelectedMonth(maxMonth);
                setPage(1);
            }
        }
    }, [selectedYear, selectedMonth, currentYear, lastAvailableMonth]);

    const beneficeTotalDuMois = 0;
    const [projectName, setProjectName] = useState("");

    // Filtres
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
        setPage(1);
    };

    // Nom projet
    useEffect(() => {
        if (!projectId) return;
        remunerationFixeService
            .getProjectDetails(projectId)
            .then((res) => {
                const d = res?.data;
                const name = d?.name ?? d?.project?.name ?? d?.data?.name ?? d?.data?.project?.name ?? "";
                setProjectName(name);
            })
            .catch(() => setProjectName(""));
    }, [projectId]);

    // Options filtres
    useEffect(() => {
        if (!projectId) return;
        taskService
            .getRemunerationFilterOptions(projectId)
            .then((options) => setFilterOptions(options))
            .catch(() => setFilterOptions({ roles: [], profils: [] }));
    }, [projectId]);

    // Permissions (Admin || Manager || Caissier)
    useEffect(() => {
        let alive = true;
        (async () => {
            if (!projectId) return;
            setPermLoading(true);
            try {
                const allowed = await isAdminOrManagerOrCaissier(projectId);
                if (!alive) return;
                setCanPay(!!allowed);
            } catch {
                if (alive) setCanPay(false);
            } finally {
                if (alive) setPermLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, [projectId, isAdminOrManagerOrCaissier, userId]);

    useEffect(() => {
        let alive = true;
        if (!projectId) return;
        dashboardService
            .getValideYear(projectId)
            .then((yrs) => {
                if (!alive) return;
                const list = (Array.isArray(yrs) ? yrs : [])
                    .map(Number)
                    .filter((n) => Number.isFinite(n))
                    .sort((a, b) => b - a);

                if (list.length) {
                    setValidYears(list);
                    setSelectedYear((prev) => (list.includes(Number(prev)) ? prev : list[0]));
                } else {
                    setValidYears([currentYear]);
                    setSelectedYear(currentYear);
                    setSelectedMonth((m) => Math.min(m, lastAvailableMonth));
                }
            })
            .catch(() => {
                setValidYears([currentYear]);
                setSelectedYear(currentYear);
                setSelectedMonth((m) => Math.min(m, lastAvailableMonth));
            });
        return () => {
            alive = false;
        };
    }, [projectId, currentYear, lastAvailableMonth]);

    // Chargement données + liste des payés
    useEffect(() => {
        if (!projectId) return;
        setLoading(true);

        remunerationService
            .cleanZeroPoint()
            .catch(() => {
                notifyService.warning(
                    <strong>Nettoyage automatique échoué. Vérifiez les droits ou la logique serveur.</strong>,
                );
            })
            .finally(() => {
                Promise.all([
                    taskService.getPaginated(projectId, page, perPage, filters, selectedYear, selectedMonth),
                    remunerationService.getAllPaid(selectedYear, selectedMonth),
                ])
                    .then(([paginated, paidList]) => {
                        setRemunerations(paginated.data || []);
                        setPagination({
                            current_page: paginated.current_page,
                            last_page: paginated.last_page,
                            per_page: paginated.per_page,
                            total: paginated.total,
                        });
                        setPaidUserIds(
                            paidList
                                .filter((item) => {
                                    const createdAt = new Date(item.created_at);
                                    const y = createdAt.getFullYear();
                                    const m = createdAt.getMonth() + 1;
                                    return y === Number(selectedYear) && m === Number(selectedMonth);
                                })
                                .map((p) => String(p.user_id)),
                        );
                    })
                    .catch(() => {
                        alert("Erreur lors du chargement des rémunérations !");
                    })
                    .finally(() => setLoading(false));
            });
    }, [projectId, page, filters, selectedYear, selectedMonth]);

    const handleResetFilters = () => {
        setFilters({ name: "", role: "", profil: "" });
        setSelectedYear(currentYear);
        setSelectedMonth(lastAvailableMonth);
        setPage(1);
    };

    // Modal confirmation paiement/unpay
    const handleConfirmModal = (userId, type) => {
        setUserIdToConfirm(userId);
        setConfirmType(type);
        setShowConfirmModal(true);
    };

    const handleConfirmAction = async () => {
        setUpdatingUserId(userIdToConfirm);
        if (confirmType === "pay") {
            try {
                await remunerationService.pay(userIdToConfirm, selectedYear, selectedMonth);
                setPaidUserIds((prev) => [...prev, String(userIdToConfirm)]);
                notifyService.success(
                    <div>
                        <strong>Le paiement a été effectué avec succès.</strong>
                    </div>,
                );
            } catch (e) {
                notifyService.error(
                    <div>
                        <strong>
                            Erreur lors du paiement : {e?.response?.data?.error || "Une erreur est survenue"}
                        </strong>
                    </div>,
                );
            }
        } else {
            try {
                await remunerationService.unpay(userIdToConfirm, selectedYear, selectedMonth);
                setPaidUserIds((prev) => prev.filter((id) => id !== String(userIdToConfirm)));
                notifyService.success(
                    <div>
                        <strong>Le paiement a été annulé avec succès.</strong>
                    </div>,
                );
            } catch (e) {
                notifyService.error(
                    <div>
                        <strong>
                            Erreur lors de l'annulation : {e?.response?.data?.error || "Une erreur est survenue"}
                        </strong>
                    </div>,
                );
            }
        }
        setUpdatingUserId(null);
        setShowConfirmModal(false);
        setUserIdToConfirm(null);
    };

    const getConfirmText = () => {
        const user = remunerations.find((u) => String(u.user_id) === String(userIdToConfirm));
        if (!user) return null;
        if (confirmType === "pay") {
            return (
                <>
                    Voulez-vous effectuer le paiement pour{" "}
                    <span className="fw-bold">
                        {user.first_name} {user.last_name}
                    </span>{" "}
                    sur{" "}
                    <b>
                        {selectedMonth}/{selectedYear}
                    </b>{" "}
                    ?
                </>
            );
        }
        return (
            <>
                Ce membre a déjà été marqué comme <span className="fw-25">payé</span> pour{" "}
                <b>
                    {selectedMonth}/{selectedYear}
                </b>
                .<br />
                Voulez-vous vraiment le marquer comme <span className="fw-bold">non payé</span> ?
            </>
        );
    };

    const formatMonthYear = (month, year) =>
        `${new Date(year, month - 1).toLocaleString("fr", { month: "long" })} ${year}`;

    return (
        <>
            <div className="mb-3">
                {projectName && (
                    <h3>
                        {projectName} a opté la rémunération <span className=" bold">Variable</span>
                    </h3>
                )}
            </div>

            {/* Filtres */}
            <div className="card mb-4 p-3 shadow-sm border-0">
                <h4 className="semi-bold mb-4">Filtres</h4>
                <Row className=" g-3">
                    {/* Recherche par nom */}
                    <Col xs={12} md={6} lg={3}>
                        <div className="form-group">
                            <label htmlFor="nameFilter" className="form-label fw-bold text-dark">
                                Recherche par nom
                            </label>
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
                    </Col>
                    {/* Rôle */}
                    <Col xs={12} md={6} lg={3}>
                        <div className="form-group">
                            <label htmlFor="roleFilter" className="form-label">
                                Rôle
                            </label>
                            <select
                                id="roleFilter"
                                className="form-control"
                                name="role"
                                value={filters.role}
                                onChange={handleFilterChange}
                            >
                                <option value="">Tous les rôles</option>
                                {filterOptions.roles.map((role, idx) => (
                                    <option key={`role-${idx}`} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Col>
                    {/* Profil */}
                    <Col xs={12} md={6} lg={3}>
                        <div className="form-group">
                            <label htmlFor="profilFilter" className="form-label">
                                Profil
                            </label>
                            <select
                                id="profilFilter"
                                className="form-control"
                                name="profil"
                                value={filters.profil}
                                onChange={handleFilterChange}
                            >
                                <option value="">Tous les profils</option>
                                {filterOptions.profils.map((profil, idx) => (
                                    <option key={`profil-${idx}`} value={profil}>
                                        {profil}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </Col>
                    {/* Effacer les filtres */}
                    <Col xs={12} md={6} lg={3} className="d-flex pt-3 reset-button-container">
                        <button
                            className="btn btn-secondary px-2 py-6 w-100 mt-1 pt-10 reset align-self-start"
                            onClick={handleResetFilters}
                            disabled={
                                !filters.name &&
                                !filters.role &&
                                !filters.profil &&
                                selectedYear === currentYear &&
                                selectedMonth === lastAvailableMonth
                            }
                        >
                            Effacer les filtres
                        </button>
                    </Col>
                </Row>
            </div>

            {/* Tableau */}
            <div className="row">
                <div className="col-12">
                    <div className="card shadow rounded-4 border-0">
                        <div className="card-body p-4">
                            <div className="row align-items-center mb-4">
                                <div className="col-md-4 text-start">
                                    <h4 className="semi-bold mb-4 titre-table-remuneration">
                                        {filters.name || filters.role || filters.profil
                                            ? `Résultat de la recherche `
                                            : "Tableau des rémunérations"}
                                    </h4>
                                </div>

                                <div className="col-md-12 ">
                                    <div className="row align-items-center">
                                        <div className="blocfiltre col-md-4 d-flex align-items-center gap-2 justify-content-start mb-2 mb-md-0">
                                            {/* Mois */}
                                            <select
                                                className="form-control form-select-sm select-compact me-3"
                                                value={selectedMonth}
                                                onChange={(e) => {
                                                    setSelectedMonth(Number(e.target.value));
                                                    setPage(1);
                                                }}
                                            >
                                                {monthsForSelectedYear.map((m) => {
                                                    const label = new Date(0, m - 1).toLocaleString("fr", {
                                                        month: "long",
                                                    });
                                                    const labelCap = label.charAt(0).toUpperCase() + label.slice(1);
                                                    return (
                                                        <option key={m} value={m}>
                                                            {labelCap}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            {/* Année */}
                                            <select
                                                className="form-control form-select-sm select-compact me-3"
                                                value={selectedYear}
                                                onChange={(e) => {
                                                    const y = Number(e.target.value);
                                                    setSelectedYear(y);
                                                    setPage(1);
                                                    if (y === currentYear) {
                                                        const maxMonth = Math.max(1, currentMonth);
                                                        if (selectedMonth > maxMonth) setSelectedMonth(maxMonth);
                                                    }
                                                }}
                                            >
                                                {(validYears.length ? validYears : [currentYear]).map((year) => (
                                                    <option key={year} value={year}>
                                                        {year}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-12 col-md-8 d-flex flex-column flex-md-row justify-content-md-end align-items-center">
                                            <button
                                                className="btn px-4 btn-calcul w-100 w-md-auto"
                                                type="button"
                                                onClick={() => setShowCalcModal(true)}
                                            >
                                                <i className="bi bi-calculator me-2"></i>
                                                Calculer les salaires
                                            </button>
                                            <button
                                                className="btn px-4 w-100 w-md-auto btn-innactif mt-2"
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
                                                <th className="text-capitalize">Nom</th>
                                                <th className="text-capitalize">Profil</th>
                                                <th className="text-capitalize">Rôle</th>
                                                <th className="text-capitalize">Total points du mois</th>
                                                <th className="text-capitalize">Statut </th>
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
                                                            <td className="fw-semibold text-dark">
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-link p-0 text-decoration-none"
                                                                    onClick={() => {
                                                                        setSelectedMember(item);
                                                                        setShowMemberPoints(true);
                                                                    }}
                                                                    style={{ color: "#5E17EB" }}
                                                                >
                                                                    {item.first_name} {item.last_name}
                                                                </button>
                                                            </td>
                                                            <td>{item.profil}</td>
                                                            <td>{item.roles}</td>
                                                            <td className="text-center">{item.total_points}</td>
                                                            <td className="text-center status-column">
                                                                {updatingUserId === item.user_id ? (
                                                                    <div className="d-flex justify-content-center">
                                                                        <div
                                                                            className="spinner-border spinner-border-sm text-primary"
                                                                            role="status"
                                                                        ></div>
                                                                    </div>
                                                                ) : (
                                                                    <span
                                                                        role="button"
                                                                        className={`badge fs-8 fw-semibold px-2 py-1 text-dark text-center ${isPaid ? "bg-success" : "bg-danger"} ${
                                                                            !permLoading && canPay
                                                                                ? "cursor-pointer"
                                                                                : "cursor-not-allowed disabled"
                                                                        } same-width-badge`}
                                                                        onClick={
                                                                            !permLoading && canPay
                                                                                ? () =>
                                                                                      handleConfirmModal(
                                                                                          item.user_id,
                                                                                          isPaid ? "unpay" : "pay",
                                                                                      )
                                                                                : undefined
                                                                        }
                                                                        tabIndex={!permLoading && canPay ? 0 : -1}
                                                                        aria-disabled={!canPay}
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
                    <button
                        className={`asako-btn ${confirmType === "unpay" ? "asako-btn-danger" : "asako-btn-success"}`}
                        onClick={handleConfirmAction}
                        disabled={updatingUserId === userIdToConfirm}
                    >
                        {updatingUserId === userIdToConfirm ? (
                            <span
                                className="spinner-border spinner-border-sm me-2"
                                role="status"
                                aria-hidden="true"
                            ></span>
                        ) : null}
                        {confirmType === "pay" ? "Confirmer le paiement" : "Confirmer l'annulation"}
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
            <MemberPointsDetaislModal
                show={showMemberPoints}
                onClose={() => setShowMemberPoints(false)}
                user={selectedMember}
                projectId={projectId}
            />
        </>
    );
};

export default RemunerationTable;
