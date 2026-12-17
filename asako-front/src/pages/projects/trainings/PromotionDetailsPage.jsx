import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useHistory } from "react-router-dom";
import { Card, Table } from "react-bootstrap";
import Select from "react-select";
import promotionService from "services/promotionService";
import BulkAttachStudentsModal from "./modals/BulkAttachStudentsModal";
import TrainingPaymentModal from "./modals/TrainingPaymentModal";
import AsakoPagination from "components/AsakoPagination";
import { INITIAL_PAGE, PAGE_SIZE_LIST, TABLE_COLS_APPRENANT } from "./helpers/constants";
import { renderFacebookCell } from "./helpers/renderFacebookCell";
import { formatDate, formatCurrency } from "utils/pipes/formatter";
import PaymentHistoryModal from "./modals/PayementHistoryModal";
import DeleteStudentFromPromotionModal from "./modals/DeleteStudentFromPromotionModal";
import "../../../assets/css/projects/trainings/training-list-page.scss";
import "../../../assets/css/projects/students/students-list-page.scss";

const PAYMENT_STATUS_OPTIONS = [
    { value: "", label: "Tous" },
    { value: "paid", label: "Payé" },
    { value: "partial", label: "Partiel" },
    { value: "unpaid", label: "Non payé" },
];

const getPaymentStatus = (student) => {
    const price = student.training_price || 0;
    const paid = student.total_paid_amount || 0;

    if (price <= 0) {
        return { label: "Non défini", color: "text-secondary" };
    }

    if (paid >= price) {
        return { label: "Payé", color: "text-success" };
    }

    if (paid > 0 && paid < price) {
        const percentage = ((paid / price) * 100).toFixed(0);
        return { label: `Partiel (${percentage}%)`, color: "text-warning" };
    }

    return { label: "Non payé", color: "text-danger" };
};

const getPaymentStatusKey = (student) => {
    const price = student.training_price || 0;
    const paid = student.total_paid_amount || 0;

    if (price <= 0 || price === null) {
        return "undefined";
    }
    if (paid >= price) {
        return "paid";
    }
    if (paid > 0 && paid < price) {
        return "partial";
    }
    return "unpaid";
};

const PromotionDetailsPage = () => {
    const { projectId, promotionId, trainingId } = useParams();

    const [promotion, setPromotion] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ nom_prenom: "", email: "", facebook: "" });
    const [page, setPage] = useState(INITIAL_PAGE);
    const [showBulk, setShowBulk] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
    const history = useHistory();

    const loadPromotion = useCallback(async () => {
        setLoading(true);
        try {
            const data = await promotionService.getPromotion(promotionId, projectId);

            setPromotion(data);
        } catch {
            setPromotion(null);
        } finally {
            setLoading(false);
        }
    }, [promotionId, projectId]);

    const removeStudentFromState = useCallback((studentId) => {
        setPromotion((prev) => {
            if (!prev) return prev;
            return {
                ...prev,
                students: prev.students.filter((s) => s.id !== studentId),
            };
        });
    }, []);

    useEffect(() => {
        loadPromotion();
    }, [loadPromotion]);

    const filteredStudents = useMemo(() => {
        if (!promotion?.students) return [];

        const qName = filters.nom_prenom.toLowerCase();
        const qEmail = filters.email.toLowerCase();
        const qFb = filters.facebook.toLowerCase();

        return promotion.students.filter((s) => {
            const fullName = `${s.last_name} ${s.first_name}`.toLowerCase();
            const email = (s.email || "").toLowerCase();
            const fbName = (s.facebook_name || "").toLowerCase();
            const fbLink = (s.facebook_link || "").toLowerCase();

            const statusKey = getPaymentStatusKey(s);
            const matchStatus = !paymentStatusFilter || statusKey === paymentStatusFilter;

            return (
                (!qName || fullName.includes(qName)) &&
                (!qEmail || email.includes(qEmail)) &&
                (!qFb || fbName.includes(qFb) || fbLink.includes(qFb)) &&
                matchStatus
            );
        });
    }, [promotion, filters, paymentStatusFilter]);

    const total = filteredStudents.length;
    const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE_LIST));
    const currentPage = Math.min(page, lastPage);
    const pageData = filteredStudents.slice((currentPage - 1) * PAGE_SIZE_LIST, currentPage * PAGE_SIZE_LIST);

    const handleSetPage = (p) => setPage(p);

    if (loading) return <div className="container">Chargement...</div>;
    if (!promotion) return <div className="container">Promotion introuvable.</div>;

    const updateStudentPayment = (studentId, newTotalPaid, lastPaymentDate) => {
        setPromotion((prev) => {
            if (!prev) return prev;

            const updatedStudents = prev.students.map((s) => {
                if (s.id === studentId) {
                    return { ...s, total_paid_amount: newTotalPaid, last_payment_date: lastPaymentDate };
                }
                return s;
            });

            return { ...prev, students: updatedStudents };
        });
    };

    return (
        <div className="row">
            <div className="promotion-header mb-4">
                <div
                    className="promotion-header__breadcrumb"
                    role="button"
                    onClick={() => history.push(`/projects/${projectId}/trainings/${trainingId}`)}
                >
                    <i className="bi bi-collection-fill"></i>
                    <span>{promotion.training?.nom || "Formation"}</span>
                    <i className="bi bi-chevron-right"></i>
                </div>
                <h3 className="promotion-header__title">{promotion.nom}</h3>
            </div>
            <Card className="mb-4 training-list-card">
                <Card.Header>
                    <div className="training-header-title">
                        <strong>Liste des apprenants liés</strong>
                    </div>
                    <div className="d-flex buttons-space">
                        <button
                            type="submit"
                            className="asako-btn-primary-reverse"
                            onClick={() => history.push(`/projects/${projectId}/trainings/${trainingId}`)}
                            title="Retour vers la liste des promotions"
                        >
                            <i className="bi bi-arrow-left"></i>
                        </button>

                        <button
                            onClick={() => setShowPaymentModal(true)}
                            className="asako-btn-primary asako-btn"
                            type="submit"
                        >
                            Enregistrer Paiement
                        </button>

                        <button onClick={() => setShowBulk(true)} className="asako-btn-primary asako-btn" type="submit">
                            Ajouter des apprenants
                        </button>
                    </div>
                </Card.Header>
                <Card.Body className="pb-0">
                    <form onSubmit={(e) => e.preventDefault()} className="mb-3">
                        <div className="row g-3 align-items-end">
                            <div className="col-md-3">
                                <label htmlFor="searchName" className="form-label">
                                    Nom & Prénom
                                </label>
                                <input
                                    id="searchName"
                                    type="text"
                                    className="form-control"
                                    placeholder="Rechercher nom ou prénom"
                                    value={filters.nom_prenom || ""}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setFilters((prev) => ({ ...prev, nom_prenom: value }));
                                    }}
                                />
                            </div>
                            <div className="col-md-3">
                                <label htmlFor="searchEmail" className="form-label">
                                    E-mail
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="E-mail"
                                    value={filters.email || ""}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setFilters((prev) => ({ ...prev, email: value }));
                                    }}
                                />
                            </div>
                            <div className="col-md-3">
                                <label htmlFor="searchFacebook" className="form-label">
                                    Facebook
                                </label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Facebook"
                                    value={filters.facebook || ""}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        setFilters((prev) => ({ ...prev, facebook: value }));
                                    }}
                                />
                            </div>
                            <div className="col-md-3">
                                <button
                                    type="button"
                                    className="btn btn-secondary "
                                    onClick={() => {
                                        setFilters({
                                            nom_prenom: "",
                                            email: "",
                                            facebook: "",
                                        });
                                        setPaymentStatusFilter("");
                                    }}
                                    disabled={!filters.nom_prenom && !filters.email && !filters.facebook}
                                >
                                    Effacer les filtres
                                </button>
                            </div>
                            <div className="mt-2 col-md-3">
                                <label htmlFor="paymentStatus" className="form-label">
                                    Statut de paiement
                                </label>
                                <Select
                                    inputId="paymentStatus"
                                    classNamePrefix="select"
                                    isClearable={false}
                                    isSearchable={false}
                                    options={PAYMENT_STATUS_OPTIONS}
                                    value={PAYMENT_STATUS_OPTIONS.find((o) => o.value === paymentStatusFilter)}
                                    onChange={(option) => setPaymentStatusFilter(option?.value || "")}
                                />
                            </div>
                        </div>
                    </form>

                    <p className="date_rentre">
                        <b>Date de rentrée: </b>
                        <span className="border-bottom border-primary">
                            {promotion.rentree ? new Date(promotion.rentree).toLocaleDateString() : "Non renseignée"}
                        </span>
                    </p>
                    <Table bordered striped className="training-list__table table-responsive">
                        <thead>
                            <tr>
                                <th className="col-md-2">Nom & Prénom</th>
                                <th className="col-md-1">Année de naissance</th>
                                <th className="col-md-1">Téléphone</th>
                                <th className="col-md-3">E-mail</th>
                                <th className="col-md-2">Facebook (nom + lien)</th>
                                <th className="col-md-1">Montant payé (Ar)</th>
                                <th className="col-md-1">Paiement</th>
                                <th className="col-md-1">Dernier paiement</th>
                                <th className="col-md-1">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pageData.length === 0 ? (
                                <tr>
                                    <td colSpan={TABLE_COLS_APPRENANT} className="text-center text-muted">
                                        Aucun apprenant lié.
                                    </td>
                                </tr>
                            ) : (
                                pageData.map((s) => {
                                    const paymentStatus = getPaymentStatus(s);
                                    return (
                                        <tr key={s.id}>
                                            <td className="td-break-word">
                                                {s.last_name} {s.first_name}
                                            </td>
                                            <td>{new Date(s.birth_date).getFullYear()}</td>
                                            <td>{s.phone}</td>
                                            <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
                                            <td className="td-break-word">{renderFacebookCell(s)}</td>

                                            <td>
                                                <strong>{formatCurrency(s.total_paid_amount)}</strong>
                                            </td>
                                            <td className={`font-weight-bold ${paymentStatus.color}`}>
                                                {paymentStatus.icon && (
                                                    <i className={`bi ${paymentStatus.icon} me-2`}></i>
                                                )}
                                                {paymentStatus.label}
                                            </td>
                                            <td>
                                                {s.last_payment_date ? (
                                                    formatDate(s.last_payment_date)
                                                ) : (
                                                    <span className="text-muted">Aucun paiement</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center justify-content-center gap-2">
                                                    <PaymentHistoryModal
                                                        studentId={s.id}
                                                        trainingId={trainingId}
                                                        promotionId={promotionId}
                                                        projectId={projectId}
                                                    />
                                                    <DeleteStudentFromPromotionModal
                                                        studentId={s.id}
                                                        studentFullname={s.last_name + " " + s.first_name}
                                                        trainingId={trainingId}
                                                        promotionId={promotionId}
                                                        promotion={promotion}
                                                        projectId={projectId}
                                                        onDone={() => removeStudentFromState(s.id)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </Table>
                    <div className="d-flex justify-content-end">
                        <AsakoPagination
                            page={currentPage}
                            setPage={handleSetPage}
                            pagination={{
                                total,
                                perPage: PAGE_SIZE_LIST,
                                current_page: currentPage,
                                last_page: lastPage,
                                totalPages: lastPage,
                            }}
                        />
                    </div>
                </Card.Body>
            </Card>

            {showBulk && (
                <BulkAttachStudentsModal
                    show={showBulk}
                    onClose={() => setShowBulk(false)}
                    trainingId={trainingId}
                    projectId={projectId}
                    promotionId={promotionId}
                    onDone={loadPromotion}
                />
            )}

            {showPaymentModal && (
                <TrainingPaymentModal
                    show={showPaymentModal}
                    onClose={() => setShowPaymentModal(false)}
                    trainingId={trainingId}
                    projectId={projectId}
                    promotionId={promotionId}
                    selectedStudent={null}
                    onUpdateStudentPayment={updateStudentPayment}
                />
            )}
        </div>
    );
};

export default PromotionDetailsPage;
