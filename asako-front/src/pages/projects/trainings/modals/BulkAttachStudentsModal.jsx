import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Modal, Table, Spinner } from "react-bootstrap";
import teamService from "services/teamService";
import promotionService from "services/promotionService";
import AsakoPagination from "components/AsakoPagination";
import { toast } from "react-toastify";
import { renderFacebookCell } from "../helpers/renderFacebookCell";
import {
    LINKED_FETCH_LIMIT,
    PAGE_SIZE_MODAL,
    INITIAL_PAGE,
    MODAL_PAGING_DELAY_MS,
    TABLE_COLS,
    UI_GAP_PX,
} from "../helpers/constants";

const BulkAttachStudentsModal = ({ show, onClose, trainingId, projectId, promotionId, onDone }) => {
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [modalPaging, setModalPaging] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchEmail, setSearchEmail] = useState("");
    const [searchFacebook, setSearchFacebook] = useState("");
    const [page, setPage] = useState(INITIAL_PAGE);
    const [serverAllOptions, setServerAllOptions] = useState([]);
    const [linkedIds, setLinkedIds] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);

    useEffect(() => {
        let mounted = true;
        const loadLinked = async () => {
            if (!show) return;
            try {
                const resLinked = await promotionService.getPromotion(promotionId, projectId);
                const linked = Array.isArray(resLinked?.students) ? resLinked.students : [];
                const ids = linked.map((s) => s.id);
                if (mounted) {
                    setLinkedIds(ids);
                }
            } catch {
                if (mounted) {
                    setLinkedIds([]);
                    toast.error("Échec du chargement des apprenants liés.");
                }
            }
        };
        loadLinked();
        return () => {
            mounted = false;
        };
    }, [show, promotionId, projectId]);

    const loadOptions = useCallback(async () => {
        if (!show) return;
        setLoading(true);
        let mounted = true;
        try {
            const res = await teamService.getStudentsPaginated(projectId, 1, LINKED_FETCH_LIMIT, {
                nom_prenom: searchName,
                email: searchEmail,
                facebook: searchFacebook,
            });
            const list = Array.isArray(res?.data) ? res.data : [];
            if (mounted) setServerAllOptions(list);
        } catch {
            if (mounted) {
                setServerAllOptions([]);
                toast.error("Échec du chargement des apprenants.");
            }
        } finally {
            if (mounted) setLoading(false);
        }
        return () => {
            mounted = false;
        };
    }, [show, projectId, searchName, searchEmail, searchFacebook]);

    useEffect(() => {
        loadOptions();
    }, [loadOptions]);

    useEffect(() => {
        if (!show) return;
        setSelectedIds([]);
        setPage(INITIAL_PAGE);
        setSearchName("");
        setSearchEmail("");
        setSearchFacebook("");
    }, [show]);

    const nonLinkedSorted = useMemo(() => {
        const linkedSet = new Set(linkedIds);
        return serverAllOptions
            .filter((s) => !linkedSet.has(s.id))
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
    }, [serverAllOptions, linkedIds]);

    const nonLinkedTotal = nonLinkedSorted.length;
    const lastPageClient = Math.max(1, Math.ceil(nonLinkedTotal / PAGE_SIZE_MODAL));
    const pageSafe = Math.min(page, lastPageClient);
    const pageSlice = nonLinkedSorted.slice((pageSafe - 1) * PAGE_SIZE_MODAL, pageSafe * PAGE_SIZE_MODAL);

    const toggle = (id, checked) => {
        setSelectedIds((prev) => (checked ? [...new Set([...prev, id])] : prev.filter((x) => x !== id)));
    };

    const submit = async () => {
        const linkedSet = new Set(linkedIds);
        const toSend = selectedIds.filter((id) => !linkedSet.has(id));

        if (!promotionId || toSend.length === 0) {
            onClose();
            return;
        }

        try {
            setSubmitting(true);

            for (const studentId of toSend) {
                await promotionService.addStudentToPromotion(promotionId, studentId, projectId);
            }

            toast.success("Apprenant(s) ajouté(s) à la promotion.");
            onDone && onDone();
            onClose();
        } catch {
            toast.error("Échec de l’ajout des apprenants.");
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
                    <td colSpan={TABLE_COLS} className="text-center py-3">
                        <Spinner animation="border" size="sm" className="me-2" />
                        {loading ? "Chargement des apprenants..." : "Changement de page..."}
                    </td>
                </tr>
            );
        }
        if (nonLinkedTotal === 0) {
            return (
                <tr>
                    <td colSpan={TABLE_COLS} className="text-center text-muted py-3">
                        Aucun apprenant à afficher avec ces filtres.
                    </td>
                </tr>
            );
        }
        return pageSlice.map((s) => (
            <tr key={s.id}>
                <td>
                    <label className="d-flex align-items-center" style={{ gap: UI_GAP_PX, margin: 0 }}>
                        <input
                            type="checkbox"
                            checked={selectedIds.includes(s.id)}
                            onChange={(e) => toggle(s.id, e.currentTarget.checked)}
                        />
                        <span>
                            {s.last_name} {s.first_name}
                        </span>
                    </label>
                </td>
                <td>{s.email || <span className="text-muted">Non renseigné</span>}</td>
                <td>{renderFacebookCell(s)}</td>
            </tr>
        ));
    };

    return (
        <Modal show={show} onHide={onClose} centered dialogClassName="asako__modal new-member__modal" size="xl">
            <Modal.Header className="header">
                <div className="training-header-title">
                    <strong>Ajouter des apprenants</strong>
                    <span className="formations-total ">
                        <small>
                            <strong>{nonLinkedTotal}</strong> apprenant(s) non lié(s)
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
                        <div className="col-md-6">
                            <label htmlFor="searchName" className="form-label">
                                Nom & Prénom
                            </label>
                            <input
                                id="searchName"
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
                        <div className="col-md-6">
                            <label htmlFor="searchEmail" className="form-label">
                                E-mail
                            </label>
                            <input
                                id="searchEmail"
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
                        <div className="col-md-8">
                            <label htmlFor="searchFacebook" className="form-label">
                                Facebook
                            </label>
                            <input
                                id="searchFacebook"
                                type="text"
                                className="form-control"
                                placeholder="Nom ou lien Facebook"
                                value={searchFacebook}
                                onChange={(e) => {
                                    setSearchFacebook(e.currentTarget.value);
                                    handleModalSetPage(INITIAL_PAGE);
                                }}
                            />
                        </div>

                        <div className="col-md-4 d-flex align-items-end">
                            <button
                                type="button"
                                className="btn btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => {
                                    setSearchName("");
                                    setSearchEmail("");
                                    setSearchFacebook("");
                                    handleModalSetPage(INITIAL_PAGE);
                                }}
                                disabled={!searchName && !searchFacebook}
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
                            <th>Facebook (nom + lien)</th>
                        </tr>
                    </thead>
                </Table>

                <Table bordered striped className="training-list__table mb-2">
                    <tbody>{renderRows()}</tbody>
                </Table>

                <div className="d-flex justify-content-end">
                    <AsakoPagination
                        key={`modal-client-${lastPageClient}-${nonLinkedTotal}-${searchName}-${searchEmail}-${searchFacebook}`}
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

export default BulkAttachStudentsModal;
