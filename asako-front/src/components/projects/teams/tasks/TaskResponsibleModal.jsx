import React, { useEffect, useState, useCallback } from "react";
import { Modal, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useParams } from "react-router-dom";
import taskService from "services/taskService";
import teamService from "services/teamService";
import FormText from "components/FormText.jsx";
import FormSelectMultiple from "components/FormSelectMultiple";
import { showError } from "utils/error";
import notifyService from "services/notifyService";
import "assets/css/projects/teams/taskResponsibleModal.scss";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const TaskResponsibleModal = ({
    show,
    onClose,
    taskCardId,
    taskColumnId,
    loadData,
    currentUser,
    columnName,
    admin,
}) => {
    const isAdmin = admin;
    const { projectId } = useParams();

    const [formData, setFormData] = useState({
        user_ids: [],
        task_card_id: "",
        task_column_id: "",
        point: "1",
        created_at: new Date().toISOString().split("T")[0],
    });

    const [errors, setErrors] = useState({});
    const [optionsMembers, setOptionsMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Synchroniser taskCardId et taskColumnId dans formData quand les props changent
    useEffect(() => {
        if (taskCardId && taskColumnId) {
            setFormData((prev) => ({
                ...prev,
                task_card_id: taskCardId,
                task_column_id: taskColumnId,
            }));
        }
    }, [taskCardId, taskColumnId]);

    // Synchroniser le point à 1 quand le modal s'ouvre
    useEffect(() => {
        if (show) {
            setFormData((prev) => ({
                ...prev,
                point: "1",
            }));
        }
    }, [show]);

    // Initialiser les options des membres
    useEffect(() => {
        if (show && optionsMembers.length && currentUser?.id) {
            const isInList = optionsMembers.some((m) => m.value === currentUser.id);
            if (isInList) {
                setFormData((prev) => ({
                    ...prev,
                    user_id: currentUser.id,
                }));
            } else {
                setFormData((prev) => ({
                    ...prev,
                    user_id: optionsMembers[0]?.value || "",
                }));
            }
        }
    }, [show, optionsMembers, currentUser]);

    // Charger les membres du projet
    const loadMembers = useCallback(async () => {
        if (!show) return;
        setIsLoading(true);
        try {
            const result = await teamService.getMembersByProjectId(projectId);
            const assigned = await taskService.getResponsibleMembers(projectId, taskColumnId, taskCardId);
            const assignedInColumnIds = assigned
                .filter((r) => Number(r.task_column_id) === Number(taskColumnId))
                .map((r) => r.user_id);

            setOptionsMembers(
                result.map((member) => ({
                    label: `${member.first_name} ${member.last_name}`,
                    value: member.id,
                    disabled: assignedInColumnIds.includes(member.id),
                })),
            );
        } catch (err) {
            setErrors({ general: "Erreur lors du chargement des membres" });
        } finally {
            setIsLoading(false);
        }
    }, [projectId, show, taskCardId, taskColumnId]);

    useEffect(() => {
        if (show) {
            loadMembers();
        }
    }, [show, loadMembers]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "point" ? Math.max(1, parseInt(value) || 1).toString() : value,
        }));
    };

    const handleAdd = async () => {
        if (!formData.user_ids) {
            setErrors({ user_ids: "Veuillez sélectionner au moins un membre" });
            return;
        }

        if (!formData.task_card_id || !formData.task_column_id) {
            setErrors({ general: "ID de la carte ou de la colonne manquant ou invalide" });
            return;
        }

        setErrors({});
        setSubmitting(true);
        try {
            const currentDate = new Date().toISOString().split("T")[0];
            for (const userId of formData.user_ids) {
                await taskService.addResponsible({
                    task_card_id: formData.task_card_id,
                    user_id: userId,
                    task_column_id: formData.task_column_id,
                    point: parseInt(formData.point),
                    created_at: formData.created_at,
                    updated_at: currentDate,
                });
            }

            await loadData();
            notifyService.success(
                <div>
                    <strong>
                        {formData.user_ids.length > 1
                            ? `${formData.user_ids.length} responsables ont été assignés à la carte.`
                            : "Le responsable a été bien assigné à la carte."}
                    </strong>
                </div>,
            );

            setFormData((prev) => ({
                ...prev,
                user_ids: [],
            }));

            onClose();
        } catch (err) {
            setErrors({ generao: "Une erreur est survenu lors d'ajout des responsables" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal show={show} onHide={onClose} centered>
            <Modal.Header className="modal_header fs-6 fw-bold">
                <Modal.Title>
                    <i className="bi bi-person-check me-2"></i>
                    {"  "}
                    Assigner un ou plusieurs responsables
                </Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-3">
                {columnName && (
                    <div className="text-muted small mt-1">
                        <h5 style={{ position: "relative", top: "-6px" }}>
                            <i className="bi bi-layout-sidebar-inset-reverse me-2 mt-n1"></i> {columnName}
                        </h5>
                    </div>
                )}
                {isLoading ? (
                    <Spinner animation="border" size="sm" />
                ) : errors.general ? (
                    <div className="text-danger">{errors.general}</div>
                ) : (
                    <>
                        <div className="mb-4">
                            <FormSelectMultiple
                                name="user_ids"
                                label="Responsables"
                                placeholder="Sélectionner un ou plusieurs membres"
                                options={optionsMembers}
                                value={formData.user_ids || []}
                                handleChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        [e.target.name]: e.target.value,
                                    }))
                                }
                                error={showError(errors, "user_ids")}
                            />
                        </div>
                        <div className="mb-4">
                            <label htmlFor="task-created-at" className="form-label fw-semibold mb-1">
                                Date d'exécution de la tâche
                            </label>
                            <input
                                type="date"
                                name="created_at"
                                className="form-control"
                                value={formData.created_at}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="mb-4">
                            <label htmlFor="task-point-input" className="form-label fw-semibold mb-1">
                                Point
                            </label>
                            <OverlayTrigger
                                placement="top"
                                overlay={
                                    !isAdmin ? (
                                        <Tooltip id="point-tooltip">Ce champ est réservé aux administrateurs.</Tooltip>
                                    ) : (
                                        <></>
                                    )
                                }
                            >
                                <span style={{ display: "block" }}>
                                    <FormText
                                        formClass={`input form-control${!isAdmin ? " bg-light text-muted" : ""}`}
                                        type="number"
                                        name="point"
                                        value={formData.point}
                                        placeholder="Points attribués"
                                        error={showError(errors, "point")}
                                        min="1"
                                        disabled={!isAdmin}
                                        readOnly={!isAdmin}
                                        {...(isAdmin ? { handleChange } : {})}
                                    />
                                </span>
                            </OverlayTrigger>
                        </div>
                        <div className="d-flex justify-content-end border-top pt-3">
                            <button className="btn btn-secondary" onClick={onClose} disabled={submitting}>
                                Annuler
                            </button>
                            <div className="mx-2"></div>
                            <button className="btn btn-primary" onClick={handleAdd} disabled={submitting}>
                                {submitting ? <Spinner animation="border" size="sm" /> : "Confirmer"}
                            </button>
                        </div>
                    </>
                )}
            </Modal.Body>
        </Modal>
    );
};

export default TaskResponsibleModal;
