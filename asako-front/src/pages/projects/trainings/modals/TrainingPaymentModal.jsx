import React, { useEffect, useState, useCallback, useMemo } from "react";
import Select from "react-select";
import { Modal, Spinner, Table } from "react-bootstrap";
import promotionService from "services/promotionService";
import paymentService from "services/paymentService";
import { toast } from "react-toastify";
import { formatDate, formatTime, formatCurrency } from "utils/pipes/formatter";

const PAYMENT_METHODS = [
    { value: "", label: "--- Choisir le mode ---" },
    { value: "espèces", label: "Espèces" },
    { value: "virement", label: "Virement Bancaire" },
    { value: "chèque", label: "Chèque" },
    { value: "mobile", label: "Paiement Mobile" },
    { value: "autre", label: "Autre" },
];

const PAYMENT_METHOD_ICONS = {
    espèces: "bi-cash-coin",
    virement: "bi-bank",
    chèque: "bi-wallet2",
    mobile: "bi-phone",
    autre: "bi-three-dots",
};

const INITIAL_FINANCIAL_STATE = {
    trainingCost: 0,
    totalPaid: 0,
    reste: 0,
};

const getCurrentDateLocal = () => {
    return new Date().toISOString();
};

const INITIAL_PAYMENT_FIELDS = {
    amount: "",
    method: "",
    note: "",
    date: getCurrentDateLocal(),
};

const TrainingPaymentModal = ({ show, onClose, trainingId, projectId, promotionId, onUpdateStudentPayment }) => {
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentsList, setStudentsList] = useState([]);
    const [paymentHistory, setPaymentHistory] = useState([]);

    const [paymentFields, setPaymentFields] = useState(INITIAL_PAYMENT_FIELDS);
    const [financialStatus, setFinancialStatus] = useState(INITIAL_FINANCIAL_STATE);

    const { trainingCost, totalPaid, reste } = financialStatus;
    const { amount: paymentAmount, method: paymentMethod, note: paymentNote } = paymentFields;

    const handleClose = useCallback(() => {
        setSelectedStudent(null);
        setPaymentFields(INITIAL_PAYMENT_FIELDS);
        setFinancialStatus(INITIAL_FINANCIAL_STATE);
        setPaymentHistory([]);
        onClose();
    }, [onClose]);

    const loadPaymentData = useCallback(
        async (studentId, trainingId) => {
            try {
                const res = await paymentService.getPaymentHistory(studentId, trainingId, promotionId, projectId);
                setPaymentHistory(res.payments || []);
                setFinancialStatus({
                    trainingCost: res.training_cost || 0,
                    totalPaid: res.total_paid || 0,
                    reste: res.reste || 0,
                });
            } catch (error) {
                console.error("Erreur de rechargement historique:", error);
                toast.error("Erreur lors du rechargement de l'historique des paiements.");
            }
        },
        [promotionId, projectId],
    );

    useEffect(() => {
        if (!show) return;
        setPaymentFields((prev) => ({ ...INITIAL_PAYMENT_FIELDS, date: getCurrentDateLocal() }));
        setSelectedStudent(null);
        setFinancialStatus(INITIAL_FINANCIAL_STATE);
        setPaymentHistory([]);

        const loadStudents = async () => {
            setLoading(true);
            try {
                const promotionData = await promotionService.getPromotion(promotionId, projectId);
                const linkedStudents = Array.isArray(promotionData?.students) ? promotionData.students : [];
                setStudentsList(linkedStudents);
            } catch (error) {
                setStudentsList([]);
                console.error("Erreur de chargement des étudiants:", error);
                toast.error("Erreur lors du chargement des apprenants.");
            } finally {
                setLoading(false);
            }
        };
        loadStudents();
    }, [show, trainingId, projectId, promotionId]);

    useEffect(() => {
        if (selectedStudent) {
            loadPaymentData(selectedStudent.id, trainingId, promotionId);
        } else {
            setFinancialStatus(INITIAL_FINANCIAL_STATE);
            setPaymentHistory([]);
        }
    }, [selectedStudent, trainingId, promotionId, loadPaymentData]);

    const handlePaymentFieldChange = useCallback((field, value) => {
        setPaymentFields((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleStudentSelect = useCallback((student) => {
        setSelectedStudent(student);
        setPaymentFields((prev) => ({ ...INITIAL_PAYMENT_FIELDS, date: getCurrentDateLocal() }));
    }, []);

    const isFormValid = useMemo(() => {
        const amount = parseFloat(paymentAmount);
        return selectedStudent && !submitting && amount > 0 && amount <= reste && paymentMethod;
    }, [selectedStudent, submitting, paymentAmount, reste, paymentMethod]);

    const submitPayment = async () => {
        const amount = parseFloat(paymentAmount);

        if (!selectedStudent || !isFormValid) {
            toast.error("Vérifiez le formulaire.");
            return;
        }

        try {
            setSubmitting(true);
            await paymentService.recordTrainingPayment(
                trainingId,
                amount,
                [selectedStudent.id],
                projectId,
                paymentMethod,
                paymentNote,
                promotionId,
            );

            const res = await paymentService.getPaymentHistory(selectedStudent.id, trainingId, promotionId, projectId);
            setPaymentHistory(res.payments || []);
            setFinancialStatus({
                trainingCost: res.training_cost || 0,
                totalPaid: res.total_paid || 0,
                reste: res.reste || 0,
            });
            setPaymentFields((prev) => ({ ...INITIAL_PAYMENT_FIELDS, date: getCurrentDateLocal() }));

            const lastDate =
                res.payments?.length > 0
                    ? res.payments[res.payments.length - 1].payment_date
                    : new Date().toISOString();

            if (onUpdateStudentPayment) {
                const newTotalPaid = totalPaid + amount;
                onUpdateStudentPayment(selectedStudent.id, newTotalPaid, lastDate);
            }
            toast.success("Paiement enregistré avec succès.");
        } catch (e) {
            console.error("Erreur paiement:", e);
            const errorMessage = e?.response?.data?.message || "Erreur lors de l’enregistrement du paiement.";
            toast.error(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const sortedPaymentHistory = useMemo(() => {
        return [...paymentHistory].sort((a, b) => {
            return new Date(b.payment_date) - new Date(a.payment_date);
        });
    }, [paymentHistory]);

    const studentName = selectedStudent ? `${selectedStudent.last_name} ${selectedStudent.first_name}` : "";

    return (
        <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal new-member__modal">
            <Modal.Header className="header">
                <div className="training-header-title">
                    <strong>Enregistrer un paiement de formation</strong>
                </div>
                <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: "pointer" }} />
            </Modal.Header>

            <Modal.Body>
                {loading && (
                    <div className="text-center py-5">
                        <Spinner animation="border" role="status" />
                        <p className="mt-2 text-muted">Chargement des données...</p>
                    </div>
                )}

                {!loading && (
                    <>
                        <div className="mb-4">
                            <label htmlFor="student-select" className="form-label fw-bold">
                                <i className="bi bi-person-fill me-1"></i> Sélectionner un apprenant :
                            </label>
                            <Select
                                inputId="student-select"
                                classNamePrefix="select"
                                placeholder="Rechercher un apprenant..."
                                isClearable
                                menuPlacement="auto"
                                menuPortalTarget={document.body}
                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 1060 }) }}
                                isDisabled={studentsList.length === 0}
                                options={studentsList.map((s) => ({
                                    value: s.id,
                                    label: `${s.last_name} ${s.first_name}`,
                                }))}
                                value={
                                    selectedStudent
                                        ? {
                                              value: selectedStudent.id,
                                              label: `${selectedStudent.last_name} ${selectedStudent.first_name}`,
                                          }
                                        : null
                                }
                                onChange={(option) => {
                                    const student = option ? studentsList.find((s) => s.id === option.value) : null;
                                    handleStudentSelect(student);
                                }}
                                noOptionsMessage={() => "Aucun apprenant trouvé"}
                            />
                            {studentsList.length === 0 && (
                                <p className="mt-1 text-danger">Aucun apprenant trouvé pour cette formation.</p>
                            )}
                        </div>

                        {selectedStudent && (
                            <>
                                <div className="p-3 mb-4 rounded-3 border shadow-sm bg-white">
                                    <h5 className="mb-2 pb-1 border-bottom text-primary d-flex align-items-center">
                                        <i className="bi bi-bar-chart-fill me-2">&nbsp;</i>
                                        Statut Financier de : &nbsp;
                                        <strong className="text-dark ms-1">{studentName}</strong>
                                    </h5>

                                    <div className="d-flex justify-content-between flex-wrap pt-2 gap-4">
                                        <div className="text-start">
                                            <small className="text-muted d-block">Coût total</small>
                                            <span className="fw-bold fs-5 text-dark">
                                                {formatCurrency(trainingCost)} Ar
                                            </span>
                                        </div>
                                        <div className="text-start">
                                            <small className="text-muted d-block">Total payé</small>
                                            <span className="fw-bold fs-5 text-success">
                                                {" "}
                                                {formatCurrency(totalPaid)} Ar
                                            </span>
                                        </div>
                                        <div className="text-end">
                                            <small className="text-muted d-block">
                                                {" "}
                                                {reste > 0 ? "Reste à payer" : "Statut du solde"}{" "}
                                            </small>
                                            <span
                                                className={`fw-bolder fs-4 ${reste > 0 ? "text-danger" : "text-success"}`}
                                            >
                                                {reste > 0 ? (
                                                    `${formatCurrency(reste)} Ar`
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle-fill me-1"></i> Payé
                                                    </>
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 border rounded shadow-sm bg-light">
                                    <h3 className="mb-4 text-primary d-flex align-items-center">
                                        {" "}
                                        Enregistrer un nouveau paiement{" "}
                                    </h3>

                                    <div className="row g-4">
                                        <div className="col-md-4">
                                            <label htmlFor="payment-amount" className="form-label fw-bold">
                                                {" "}
                                                Montant à payer (Ar){" "}
                                            </label>
                                            <input
                                                id="payment-amount"
                                                type="number"
                                                className={`form-control ${parseFloat(paymentAmount) > reste ? "is-invalid" : ""}`}
                                                value={paymentAmount}
                                                onChange={(e) => handlePaymentFieldChange("amount", e.target.value)}
                                                min="0.01"
                                                step="0.01"
                                                placeholder={
                                                    reste > 0
                                                        ? `Max: ${reste.toLocaleString("fr-FR")} Ar`
                                                        : "Solde payé"
                                                }
                                                disabled={reste <= 0}
                                            />
                                            {parseFloat(paymentAmount) > reste ? (
                                                <div className="invalid-feedback">
                                                    Le montant saisi ne peut pas dépasser le solde restant.
                                                </div>
                                            ) : (
                                                <div className="form-text">
                                                    Montant restant à payer :{" "}
                                                    <span className="fw-bold text-success">
                                                        {reste.toLocaleString("fr-FR")} Ar
                                                    </span>
                                                    .
                                                </div>
                                            )}
                                        </div>

                                        <div className="col-md-4">
                                            <label htmlFor="payment-note" className="form-label fw-bold">
                                                Note / Référence <span className="text-muted">(Facultatif)</span>
                                            </label>
                                            <input
                                                id="payment-note"
                                                type="text"
                                                className="form-control"
                                                value={paymentNote}
                                                onChange={(e) => handlePaymentFieldChange("note", e.target.value)}
                                                placeholder="Réf. virement, N° chèque, etc."
                                            />
                                        </div>

                                        <div className="col-md-4">
                                            <label
                                                htmlFor="payment-method"
                                                className="form-label fw-semibold text-dark d-block"
                                            >
                                                Mode de paiement <span className="text-danger">*</span>
                                            </label>
                                            <Select
                                                inputId="payment-method"
                                                classNamePrefix="select"
                                                placeholder="Choisir un mode"
                                                isClearable={false}
                                                options={PAYMENT_METHODS.filter((m) => m.value !== "")}
                                                value={PAYMENT_METHODS.find((m) => m.value === paymentMethod) || null}
                                                onChange={(option) =>
                                                    handlePaymentFieldChange("method", option?.value || "")
                                                }
                                                formatOptionLabel={(option) => (
                                                    <span className="d-flex align-items-center">
                                                        <i
                                                            className={`bi ${PAYMENT_METHOD_ICONS[option.value] || "bi-cash"} mr-2`}
                                                        ></i>
                                                        {option.label}
                                                    </span>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    <div className="row mt-4">
                                        <div className="col-12 text-center">
                                            <button
                                                className="asako-btn asako-btn-primary"
                                                disabled={!isFormValid || submitting || reste <= 0}
                                                onClick={submitPayment}
                                            >
                                                {submitting ? (
                                                    <>
                                                        <i className="bi bi-arrow-clockwise me-2 spin-animation"></i>
                                                        Enregistrement du paiement...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle me-2"></i> Valider
                                                        l'enregistrement
                                                    </>
                                                )}
                                            </button>
                                            {reste <= 0 && (
                                                <div className="mt-3 text-success fw-bold">
                                                    <i className="bi bi-info-circle me-2"></i> Le solde est déjà payé.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <h3 className="mb-4 text-primary d-flex align-items-center mt-3">
                                        <i className="bi bi-clock-history me-1">&nbsp;</i>
                                        Historique des paiements :
                                    </h3>
                                    <Table bordered striped responsive size="sm" className="text-center">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Heure</th>
                                                <th>Montant (Ar)</th>
                                                <th>Mode</th>
                                                <th>Note</th>
                                                <th>Enregistré par</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sortedPaymentHistory.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="text-center text-muted">
                                                        <i className="bi bi-info-circle me-1"></i> Aucun paiement
                                                        enregistré pour cet apprenant.
                                                    </td>
                                                </tr>
                                            ) : (
                                                sortedPaymentHistory.map((p) => (
                                                    <tr key={p.id}>
                                                        <td>{formatDate(p.payment_date)}</td>
                                                        <td>{formatTime(p.payment_date)}</td>
                                                        <td>
                                                            <strong>{formatCurrency(p.amount)}</strong>
                                                        </td>
                                                        <td>
                                                            {p.payment_method
                                                                ? p.payment_method.charAt(0).toUpperCase() +
                                                                  p.payment_method.slice(1)
                                                                : "-"}
                                                        </td>
                                                        <td>{p.payment_note || "-"}</td>
                                                        <td>{p.recorded_by_name || "-"}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </>
                        )}
                    </>
                )}
            </Modal.Body>
            <Modal.Footer className="d-flex justify-content-center">
                <button className="asako-btn asako-btn-secondary" onClick={handleClose} type="button">
                    Fermer
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default TrainingPaymentModal;
