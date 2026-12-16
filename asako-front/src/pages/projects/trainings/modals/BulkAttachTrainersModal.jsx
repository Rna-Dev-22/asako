import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Modal, Table, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import AsakoPagination from "components/AsakoPagination";
import { toast } from "react-toastify";
import {
    LINKED_FETCH_LIMIT,
    PAGE_SIZE_MODAL,
    INITIAL_PAGE,
    MODAL_PAGING_DELAY_MS,
    TRAINER_ROLE_ID,
    UI_GAP_PX,
} from "../helpers/constants";

const BulkAttachTrainersModal = ({ show, onClose, trainingId, projectId, onDone }) => {
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [modalPaging, setModalPaging] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchEmail, setSearchEmail] = useState("");
    const [page, setPage] = useState(INITIAL_PAGE);

    const [serverAllMembers, setServerAllMembers] = useState([]);
    const [linkedTrainerIds, setLinkedTrainerIds] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        let mounted = true;
        const loadLinked = async () => {
            if (!show) return;
            try {
                const resLinked = await teamService.getTrainingWithTrainers(
                    trainingId,
                    INITIAL_PAGE,
                    LINKED_FETCH_LIMIT,
                    projectId,
                );
                const linked = Array.isArray(resLinked?.trainers?.data) ? resLinked.trainers.data : [];
                const ids = linked.map((u) => u.id);
                if (mounted) {
                    setLinkedTrainerIds(ids);
                }
            } catch {
                if (mounted) {
                    setLinkedTrainerIds([]);
                    toast.error("Échec du chargement des formateurs liés.");
                }
            }
        };
        loadLinked();
        return () => {
            mounted = false;
        };
    }, [show, trainingId, projectId]);

    const loadOptions = useCallback(async () => {
        if (!show || !projectId) return;
        setLoading(true);
        let mounted = true;
        try {
            const res = await teamService.getMembersPaginated(projectId, 1, LINKED_FETCH_LIMIT, {
                roles: [TRAINER_ROLE_ID],
            });
            const list = Array.isArray(res?.data) ? res.data : [];
            if (mounted) setServerAllMembers(list);
        } catch {
            if (mounted) {
                setServerAllMembers([]);
                toast.error("Échec du chargement des formateurs.");
            }
        } finally {
            if (mounted) setLoading(false);
        }
        return () => {
            mounted = false;
        };
    }, [show, projectId]);

    useEffect(() => {
        loadOptions();
    }, [loadOptions]);

    useEffect(() => {
        if (!show) return;
        setSelectedIds([]);
        setPage(INITIAL_PAGE);
        setSearchName("");
        setSearchEmail("");
    }, [show]);

    const nonLinkedSorted = useMemo(() => {
        const linkedSet = new Set(linkedTrainerIds);

        const uniqueMembers = Array.from(new Map(serverAllMembers.map((m) => [m.id, m])).values());

        return uniqueMembers
            .filter((m) => !linkedSet.has(m.id))
            .filter((m) => {
                const fullName = `${m.first_name || ""} ${m.last_name || ""}`.toLowerCase();
                const email = `${m.mail || ""}`.toLowerCase();
                const okName = searchName ? fullName.includes(searchName.trim().toLowerCase()) : true;
                const okEmail = searchEmail ? email.includes(searchEmail.trim().toLowerCase()) : true;
                return okName && okEmail;
            })
            .sort((a, b) => {
                const lnA = (a.last_name || "").toLowerCase();
                const lnB = (b.last_name || "").toLowerCase();
                if (lnA < lnB) return -1;
                if (lnA > lnB) return 1;
                const fnA = (a.first_name || "").toLowerCase();
                const fnB = (b.first_name || "").toLowerCase();
                if (fnA < fnB) return -1;
                if (fnA > fnB) return 1;
                return 0;
            });
    }, [serverAllMembers, linkedTrainerIds, searchName, searchEmail]);

    const nonLinkedTotal = nonLinkedSorted.length;
    const lastPageClient = Math.max(1, Math.ceil(nonLinkedTotal / PAGE_SIZE_MODAL));
    const pageSafe = Math.min(page, lastPageClient);
    const pageSlice = nonLinkedSorted.slice((pageSafe - 1) * PAGE_SIZE_MODAL, pageSafe * PAGE_SIZE_MODAL);

    const toggle = (id, checked) => {
        setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)));
    };

    const submit = async () => {
        const linkedSet = new Set(linkedTrainerIds);
        const toSend = selectedIds.filter((id) => !linkedSet.has(id));
        if (!trainingId || toSend.length === 0) {
            onClose();
            return;
        }
        try {
            setSubmitting(true);
            await teamService.bulkAttachTrainersToTraining(Number(trainingId), toSend, Number(projectId));
            toast.success("Formateur(s) ajouté(s) à la formation.");
            onDone && onDone();
            onClose();
        } catch {
            toast.error("Échec de l’ajout des formateurs.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleModalSetPage = (p) => {
        if (loading) return;
        setModalPaging(true);
        setPage(p);
        setTimeout(() => setModalPaging(false), MODAL_PAGING_DELAY_MS);
    };

    const renderRows = () => {
        if (loading || modalPaging) {
            return (
                <tr>
                    <td colSpan={2} className="text-center py-3">
                        <Spinner animation="border" size="sm" className="me-2" />
                        {loading ? "Chargement des formateurs..." : "Changement de page..."}
                    </td>
                </tr>
            );
        }
        if (nonLinkedTotal === 0) {
            return (
                <tr>
                    <td colSpan={2} className="text-center text-muted py-3">
                        Aucun formateur à afficher avec ces filtres.
                    </td>
                </tr>
            );
        }
        return pageSlice.map((u) => (
            <tr key={u.id}>
                <td>
                    <label className="d-flex align-items-center" style={{ gap: UI_GAP_PX, margin: 0 }}>
                        <input
                            type="checkbox"
                            checked={selectedIds.includes(u.id)}
                            onChange={(e) => toggle(u.id, e.currentTarget.checked)}
                        />
                        <span>
                            {u.last_name} {u.first_name}
                        </span>
                    </label>
                </td>
                <td>{u.mail || <span className="text-muted">Non renseigné</span>}</td>
            </tr>
        ));
    };

    return (
        <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal new-member__modal" size="lg">
            <Modal.Header className="header">
                <div className="training-header-title">
                    <strong>Ajouter des formateurs</strong>
                    <span className="formations-total ">
                        <small className="text-white">
                            <strong>{nonLinkedTotal}</strong> formateur(s) non lié(s)
                        </small>
                    </span>
                </div>
                <i className="bi bi-x-lg" onClick={onClose} style={{ cursor: "pointer" }} />
            </Modal.Header>

            <Modal.Body className="form">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleModalSetPage(INITIAL_PAGE);
                    }}
                    className="mb-3"
                >
                    <div className="row g-3 align-items-end">
                        <div className="col-md-5">
                            <label htmlFor="trainerSearchName" className="form-label">
                                Nom & Prénom
                            </label>
                            <input
                                id="trainerSearchName"
                                type="text"
                                className="form-control"
                                placeholder="Rechercher nom ou prénom"
                                value={searchName}
                                onChange={(e) => {
                                    setSearchName(e.currentTarget.value);
                                    handleModalSetPage(INITIAL_PAGE);
                                }}
                            />
                        </div>
                        <div className="col-md-4">
                            <label htmlFor="trainerSearchEmail" className="form-label">
                                E-mail
                            </label>
                            <input
                                id="trainerSearchEmail"
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par e-mail"
                                value={searchEmail}
                                onChange={(e) => {
                                    setSearchEmail(e.currentTarget.value);
                                    handleModalSetPage(INITIAL_PAGE);
                                }}
                            />
                        </div>
                        <div className="col-md-3 d-grid">
                            <button
                                type="button"
                                className="btn btn-secondary w-75 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => {
                                    setSearchName("");
                                    setSearchEmail("");
                                    handleModalSetPage(INITIAL_PAGE);
                                }}
                                disabled={!searchName && !searchEmail}
                            >
                                Effacer les filtres
                            </button>
                        </div>
                    </div>
                </form>

                <Table bordered striped className="training-list__table mb-2">
                    <thead>
                        <tr>
                            <th>Nom & Prénom</th>
                            <th>E-mail</th>
                        </tr>
                    </thead>
                    <tbody>{renderRows()}</tbody>
                </Table>

                <div className="d-flex justify-content-end">
                    <AsakoPagination
                        key={`modal-trainers-${lastPageClient}-${nonLinkedTotal}-${searchName}-${searchEmail}`}
                        page={pageSafe}
                        setPage={handleModalSetPage}
                        pagination={{
                            total: nonLinkedTotal,
                            perPage: PAGE_SIZE_MODAL,
                            current_page: pageSafe,
                            last_page: lastPageClient,
                            totalPages: lastPageClient,
                        }}
                    />
                </div>
            </Modal.Body>

            <Modal.Footer className="bg-white border-0 d-flex justify-content-center">
                <button
                    className="asako-btn asako-btn-primary w-50"
                    onClick={submit}
                    disabled={loading || submitting || selectedIds.length === 0 || nonLinkedTotal === 0}
                >
                    {submitting ? (
                        <>
                            Ajout en cours <Spinner size="sm" className="ms-2" />
                        </>
                    ) : (
                        "Ajouter"
                    )}
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default BulkAttachTrainersModal;
