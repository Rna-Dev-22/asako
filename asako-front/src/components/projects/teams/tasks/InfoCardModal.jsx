import React, { useEffect, useState, useCallback } from "react";
import { Col, Form, Modal, Row, Badge } from "react-bootstrap";
import ReactQuill from "react-quill";
import TaskMemberModal from "./TaskMemberModal";
import TaskDateModal from "./TaskDateModal";
import TaskMoveModal from "./TaskMoveModal";
import taskService from "services/taskService";
import orderService from "services/orderService";
import OrderEditModal from "components/projects/clients/OrderEditModal.jsx";
import { useParams } from "react-router-dom";
import TaskCommentWrapper from "./TaskCommentWrapper";
import AddTaskComment from "./AddTaskComment";
import TaskAttachmentModal from "./TaskAttachmentModal";
import "moment/locale/fr";
import TaskAttachmentWrapper from "./TaskAttachmentWrapper";
import FormText from "components/FormText.jsx";
import DeleteTaskCardModal from "./DeleteTaskCardModal";
import TaskResponsibleModal from "./TaskResponsibleModal";
import AsakoPagination from "components/AsakoPagination.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import notifyService from "services/notifyService";
import "assets/css/projects/teams/infoCardModal.scss";
import "react-quill/dist/quill.snow.css";
import { getDueDateStatus } from "utils/dateStatus";
import TaskFilterPanel from "./TaskFilterPanel";

const InfoCardModal = ({
    card,
    showInfo,
    close,
    update,
    cardIndex,
    moveCard,
    columnIndex,
    remove,
    fromOrderList = false,
}) => {
    const { projectId } = useParams();
    const { isAdmin, userInfo } = useProfil();

    const taskColumnId = Number(card?.task_column_id);
    const taskCardId = Number(card?.id);
    const timeStart = 11;
    const timeEnd = 16;

    const [cardCompleteInfo, setCardCompleteInfo] = useState({
        name: "",
        column_title: "",
        description: "",
        comments: [],
        attachments: [],
        isLinkedToOrder: false,
    });

    const { badgeColor } = React.useMemo(() => {
        return getDueDateStatus(cardCompleteInfo.due_datetime, cardCompleteInfo.done);
    }, [cardCompleteInfo.due_datetime, cardCompleteInfo.done]);

    const [showNameInput, setShowNameInput] = useState(false);
    const [showDescriptionInput, setShowDescriptionInput] = useState(false);
    const [formData, setFormData] = useState({ description: "", name: "" });
    const [showOption, setShowOption] = useState("");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showCommentInput, setShowCommentInput] = useState(false);
    const [memberNotInCard, setMemberNotInCard] = useState([]);
    const [linkToOrderMenu, setLinkToOrderMenu] = useState(false);
    const [done, setDone] = useState(cardCompleteInfo.done || 0);
    const [showOrderEditModal, setShowOrderEditModal] = useState(false);
    const [taskCardOrder, setTaskCardOrder] = useState(null);
    const [loadingOrder, setLoadingOrder] = useState(false);

    // Etat responsables (section droite)
    const [admin, setAdmin] = useState(false);
    const [responsibleMembers, setResponsibleMembers] = useState([]);
    const [responsiblesTotal, setResponsiblesTotal] = useState([]);
    const [loadingResponsibles, setLoadingResponsibles] = useState(false);
    const [editingResponsible, setEditingResponsible] = useState(null);
    const [showEditPointModal, setShowEditPointModal] = useState(false);
    const [newPoint, setNewPoint] = useState(0);
    const [showResponsibleModal, setShowResponsibleModal] = useState(false);
    const [showDeleteResponsibleConfirm, setShowDeleteResponsibleConfirm] = useState(false);
    const [responsibleToDelete, setResponsibleToDelete] = useState(null);
    const [newDate, setNewDate] = useState("");

    // Pagination & recherche responsables
    const [searchValue, setSearchValue] = useState("");
    const [page, setPage] = useState(1);
    const [perPage] = useState(5);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 5,
        total: 0,
    });

    const loadTaskCardOrder = useCallback(
        async (cardId) => {
            setLoadingOrder(true);
            try {
                const result = await orderService.getTaskCardOrderByTaskCardId(projectId, cardId);
                setTaskCardOrder(result.data || null);
            } catch (error) {
                console.error("Erreur lors du chargement des détails de commande:", error);
                setTaskCardOrder(null);
            } finally {
                setLoadingOrder(false);
            }
        },
        [projectId],
    );

    const [showFilterPanel, setShowFilterPanel] = useState(false);
    const [filterResponsibleId, setFilterResponsibleId] = useState("");
    const [filterColumnId, setFilterColumnId] = useState("");
    const [filterMinPoints, setFilterMinPoints] = useState("");

    // Récupération responsable (paginated)
    const loadResponsibleMembers = useCallback(
        (newPage, newSearch) => {
            if (!projectId || taskColumnId <= 0 || taskCardId <= 0) return;
            setLoadingResponsibles(true);

            const filters = {
                search: newSearch,
                page: newPage,
                perPage,
                responsible_id: filterResponsibleId,
                column_id: filterColumnId,
                min_points: filterMinPoints,
            };

            taskService
                .getResponsibleMembersPaginated(projectId, taskColumnId, taskCardId, filters)
                .then((res) => {
                    setResponsibleMembers(res.data);
                    setPagination({
                        current_page: res.current_page,
                        last_page: res.last_page,
                        per_page: res.per_page,
                        total: res.total,
                    });
                })
                .catch((err) => console.error("Erreur récupération responsables :", err))
                .finally(() => setLoadingResponsibles(false));
        },
        [filterColumnId, filterMinPoints, filterResponsibleId, perPage, projectId, taskCardId, taskColumnId],
    );

    // Récupération du total des points par responsable
    const loadResponsiblesTotal = useCallback(() => {
        // Utilisation des IDs castés
        if (!projectId || taskColumnId <= 0 || taskCardId <= 0) return;

        taskService
            .getPointsByResponsible(projectId, taskColumnId, taskCardId)
            .then(setResponsiblesTotal)
            .catch(console.error);
    }, [projectId, taskCardId, taskColumnId]);

    // Un changement de filtre ramène à la première page
    useEffect(() => {
        setPage(1);
    }, [filterResponsibleId, filterColumnId, filterMinPoints]);

    // Pagination, recherche et filtres responsables (loadResponsibleMembers change avec les filtres)
    useEffect(() => {
        if (!showInfo) return;
        loadResponsibleMembers(page, searchValue);
    }, [page, searchValue, showInfo, loadResponsibleMembers]);

    useEffect(() => {
        isAdmin(projectId)
            .then((result) => setAdmin(result))
            .catch((error) => console.log(error));
    }, [isAdmin, projectId]);

    const loadMembersNotInCard = useCallback(() => {
        taskService
            .getMemberInAndNotInCardByName("", projectId, taskColumnId, taskCardId)
            .then((result) => setMemberNotInCard(result.user_not_in_card))
            .catch(console.error);
    }, [projectId, taskCardId, taskColumnId]);

    // Pièces Jointes
    const loadAttachments = useCallback(() => {
        taskService
            .getAttachmentsByCard(projectId, taskColumnId, taskCardId)
            .then((result) => {
                const filteredAttachments = result.filter((a) => a.deleted_at === null);
                setCardCompleteInfo((prev) => {
                    const updated = { ...prev, attachments: filteredAttachments };
                    return updated;
                });
            })
            .catch(console.error);
    }, [projectId, taskCardId, taskColumnId]);

    // Commentaires
    const loadComments = useCallback(() => {
        taskService
            .getCommentsByCard(projectId, taskColumnId, taskCardId)
            .then((result) => setCardCompleteInfo((prev) => ({ ...prev, comments: result })))
            .catch(console.error);
    }, [projectId, taskCardId, taskColumnId]);

    useEffect(() => {
        if (!showInfo || !projectId || taskColumnId <= 0 || taskCardId <= 0) return;

        taskService
            .getCardById(projectId, taskColumnId, taskCardId)
            .then((result) => {
                setCardCompleteInfo((prev) => ({
                    ...prev,
                    ...result,
                    column_title: result.task_column?.title || "",
                }));
                setFormData({ description: result.description, name: result.name });
                setLinkToOrderMenu(result.is_linked_to_order || false);
                setDone(result.done || 0);

                if (result.is_linked_to_order) {
                    loadTaskCardOrder(taskCardId).then(() => {
                        setLinkToOrderMenu(true);
                        setCardCompleteInfo((prev) => ({ ...prev, isLinkedToOrder: true }));
                    });
                } else {
                    setTaskCardOrder(null);
                    setLinkToOrderMenu(false);
                    setCardCompleteInfo((prev) => ({ ...prev, isLinkedToOrder: false }));
                }
            })
            .catch(console.error);

        loadMembersNotInCard();
        loadAttachments();
        loadComments();
        setPage(1);
        setSearchValue("");
        loadResponsiblesTotal();
    }, [
        showInfo,
        projectId,
        taskColumnId,
        taskCardId,
        loadMembersNotInCard,
        loadAttachments,
        loadComments,
        loadResponsiblesTotal,
        loadTaskCardOrder,
    ]);
    const handleToggleOption = (field) => setShowOption((prev) => (prev === field ? "" : field));
    const handleAddComment = (comment) => {
        setCardCompleteInfo((prev) => ({ ...prev, comments: [comment, ...prev.comments] }));
        update({ ...card, nb_comment: card.nb_comment + 1 }, cardIndex);
    };
    const handleRemoveComment = (index) => {
        setCardCompleteInfo((prev) => {
            const c = [...prev.comments];
            c.splice(index, 1);
            return { ...prev, comments: c };
        });
        update({ ...card, nb_comment: card.nb_comment - 1 }, cardIndex);
    };

    //  liaison au menu commande
    const handleLinkToOrderChange = async (checked) => {
        setLinkToOrderMenu(checked);
        if (checked) {
            if (taskCardOrder?.id) {
                notifyService.info("Cette carte est déjà liée à une commande.");
                return;
            }
            const payload = {
                task_card_id: taskCardId,
                client_name: "Non renseigné",
                contact_number: "Non renseigné",
                delivery_date: "Non renseigné",
                delivery_location: "Non renseigné",
                product_type: "Non renseigné",
                price: 0.0,
                is_paid: 0,
                task_column_id: taskColumnId,
                task_column_name: cardCompleteInfo.column_title,
            };

            try {
                const response = await orderService.createTaskCardOrder(projectId, payload);
                setCardCompleteInfo((prev) => ({ ...prev, isLinkedToOrder: true }));
                setTaskCardOrder(response.data.data);
                notifyService.success("La tâche a bien été reliée au menu commande");
            } catch (error) {
                console.error(error);
                setLinkToOrderMenu(false);
                notifyService.error("Erreur lors de la création de la commande.");
            }
        } else {
            try {
                await orderService.deleteTaskCardOrder(projectId, taskCardId);
                setCardCompleteInfo((prev) => ({ ...prev, isLinkedToOrder: false }));
                setTaskCardOrder(null);
                notifyService.success("La tâche n’est plus liée au menu commande");
                if (fromOrderList) close();
            } catch (error) {
                console.error(error);
                setLinkToOrderMenu(true);
                notifyService.error("Erreur lors de la suppression de la commande.");
            }
        }
    };

    const handleSubmitUpdateDescription = (e) => {
        e.preventDefault();
        taskService
            .updateCardDescription(formData.description, projectId, taskColumnId, taskCardId)
            .then(() => {
                setCardCompleteInfo((prev) => ({ ...prev, description: formData.description }));
                update({ ...card, description: formData.description }, cardIndex);
            })
            .finally(() => setShowDescriptionInput(false));
    };

    const handleSubmitUpdateName = (e) => {
        e.preventDefault();
        taskService.updateCardName(formData.name, projectId, taskColumnId, taskCardId).then(() => {
            setShowNameInput(false);
            setCardCompleteInfo((prev) => ({ ...prev, name: formData.name }));
        });
    };

    const handleRemove = () => remove(cardIndex);
    const toggleDeleteModal = () => setShowDeleteModal((prev) => !prev);
    const handleResponsibleAdded = () => {
        loadResponsibleMembers(page, searchValue);
        loadResponsiblesTotal();
    };
    const confirmDeleteResponsible = (userId, taskColumnId) => {
        setResponsibleToDelete({ userId, taskColumnId });
        setShowDeleteResponsibleConfirm(true);
    };

    const handleEditPointSubmit = async (e) => {
        e.preventDefault();
        if (
            !projectId ||
            !editingResponsible?.task_column_id ||
            !taskCardId ||
            !editingResponsible?.user_id ||
            newPoint == null
        ) {
            notifyService.error("Erreur : Paramètres manquants ou invalides");
            return;
        }
        try {
            await taskService.updateResponsiblePoint(
                projectId,
                editingResponsible.task_column_id,
                taskCardId,
                editingResponsible.user_id,
                newPoint,
                newDate,
            );
            loadResponsibleMembers(page, searchValue);
            loadResponsiblesTotal();
            notifyService.success(
                <div>
                    <strong>
                        Les points de {editingResponsible.first_name} {editingResponsible.last_name}
                    </strong>{" "}
                    ont bien été modifiés
                </div>,
            );
            setShowEditPointModal(false);
        } catch (error) {
            notifyService.error(
                <div>
                    <strong>Erreur lors de la modification des points</strong>
                </div>,
            );
        } finally {
        }
    };

    const handleDeleteResponsible = async () => {
        if (!responsibleToDelete) return;
        const { userId, taskColumnId } = responsibleToDelete;
        try {
            const deletedMember = responsibleMembers.find((member) => member.user_id === userId);
            if (!deletedMember) throw new Error("Membre non trouvé");
            await taskService.deleteResponsible(projectId, taskColumnId, taskCardId, userId);
            loadResponsibleMembers(page, searchValue);
            loadResponsiblesTotal();
            notifyService.success(
                <div>
                    <strong>
                        {deletedMember.first_name} {deletedMember.last_name}
                    </strong>{" "}
                    a bien été supprimé de la carte <strong>{cardCompleteInfo.name}</strong>
                </div>,
            );
        } catch (error) {
            console.error("Erreur lors de la suppression du responsable :", error);
            notifyService.error("Erreur lors de la suppression du responsable");
        } finally {
            setShowDeleteResponsibleConfirm(false);
            setResponsibleToDelete(null);
        }
    };

    const thStyle = {
        background: "var(--primary-color-light)",
        color: "var(--primary-color-darkGrey)",
        fontWeight: 700,
        fontSize: "1.08rem",
        borderBottom: "2px solid #eee",
        letterSpacing: "0.01em",
        padding: "14px 0 10px 0",
        textAlign: "center",
    };

    const handleCheck = async () => {
        try {
            if (done === 1) {
                await taskService.uncheckCard(projectId, taskColumnId, taskCardId);
                setDone(0);
                setCardCompleteInfo((prev) => ({ ...prev, done: 0 }));
                update({ ...card, done: 0 }, cardIndex);
            } else {
                await taskService.checkCard(projectId, taskColumnId, taskCardId);
                setDone(1);
                setCardCompleteInfo((prev) => ({ ...prev, done: 1 }));
                update({ ...card, done: 1 }, cardIndex);
            }
        } catch (error) {
            console.error("Erreur lors de la mise à jour du statut :", error);
        }
    };
    const openOrderModal = async () => {
        if (!taskCardOrder) {
            await loadTaskCardOrder(taskCardId);
        }
        setShowOrderEditModal(true);
    };

    return (
        <>
            <Modal show={showInfo} centered size="xl" dialogClassName="task-card__modal">
                <Modal.Body className="body">
                    <div
                        className="close-button"
                        onClick={() => {
                            close();
                            update &&
                                update(
                                    {
                                        ...card,
                                        ...cardCompleteInfo,
                                        nb_comment: cardCompleteInfo.comments.length,
                                        nb_attachment: cardCompleteInfo.attachments.length,
                                    },
                                    cardIndex,
                                );
                        }}
                    >
                        <i className="bi bi-x-lg" />
                    </div>
                    <Row>
                        {/* === SECTION GAUCHE : détails de la carte === */}
                        <Col md={5} className="info-card__details">
                            <p>
                                Dans la liste <u>{cardCompleteInfo.column_title}</u>{" "}
                            </p>
                            {showNameInput ? (
                                <Form onSubmit={handleSubmitUpdateName}>
                                    <FormText
                                        name="name"
                                        value={formData.name}
                                        handleChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </Form>
                            ) : (
                                <div>
                                    <h3 onClick={() => setShowNameInput(true)}>{cardCompleteInfo.name}</h3>
                                    {cardCompleteInfo.isLinkedToOrder && taskCardOrder?.id && (
                                        <p className="order-link-info">
                                            <i className="bi bi-cart-fill me-1"></i> Commande N°:
                                            <strong className="ms-1">{taskCardOrder.id}</strong>
                                            {taskCardOrder.client?.nom && (
                                                <span className="text-muted ms-2">({taskCardOrder.client.nom})</span>
                                            )}
                                        </p>
                                    )}
                                    <div className="task-actions-switches">
                                        <Form.Check
                                            type="checkbox"
                                            label="Relier au menu commande"
                                            checked={linkToOrderMenu}
                                            onChange={(e) => handleLinkToOrderChange(e.target.checked)}
                                        />
                                        <Form.Check
                                            type="checkbox"
                                            label="Marquer la carte comme terminée"
                                            checked={done === 1}
                                            onChange={handleCheck}
                                            style={{ marginTop: "5px" }}
                                        />
                                    </div>
                                </div>
                            )}

                            {cardCompleteInfo?.due_datetime && (
                                <Badge bg={badgeColor} className="card-date" onClick={() => handleToggleOption("date")}>
                                    <i className="bi bi-calendar lg"></i>
                                    <span>
                                        {new Date(cardCompleteInfo.due_datetime).toLocaleDateString("fr-FR", {
                                            weekday: "short",
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                        })}
                                    </span>
                                    {cardCompleteInfo.due_datetime.slice(timeStart, timeEnd) &&
                                        ` à ${cardCompleteInfo.due_datetime.slice(timeStart, timeEnd)}`}
                                </Badge>
                            )}

                            {/* Boutons d’action */}
                            <div className="horizontal-actions">
                                {cardCompleteInfo.isLinkedToOrder && (
                                    <button
                                        className="action-button action-button-order"
                                        onClick={openOrderModal}
                                        disabled={loadingOrder}
                                    >
                                        <i className="bi bi-journal-check" />
                                        {taskCardOrder?.id ? "Modifier Détails Commande" : "Ajouter Détails Commande"}
                                    </button>
                                )}
                                <button className="action-button" onClick={() => handleToggleOption("member")}>
                                    <i className="bi bi-person" /> Membre
                                </button>
                                <button className="action-button" onClick={() => handleToggleOption("date")}>
                                    <i className="bi bi-calendar-check" /> Dates
                                </button>
                                <button className="action-button" onClick={() => handleToggleOption("move")}>
                                    <i className="bi bi-arrow-right" /> Déplacer
                                </button>
                                <button className="action-button" onClick={() => setShowResponsibleModal(true)}>
                                    <i className="bi bi-person-check" /> Responsable
                                </button>
                                <button className="action-button" onClick={() => handleToggleOption("attachment")}>
                                    <i className="bi bi-paperclip" /> Pièces Jointes
                                </button>
                                <button className="action-button" onClick={toggleDeleteModal}>
                                    <i className="bi bi-archive" /> Archiver
                                </button>
                            </div>

                            {/* Sous-modals */}
                            {showOption === "member" && (
                                <TaskMemberModal
                                    close={handleToggleOption}
                                    card={card}
                                    refreshMembers={loadMembersNotInCard}
                                />
                            )}

                            {showOption === "date" && (
                                <TaskDateModal
                                    card={cardCompleteInfo}
                                    close={handleToggleOption}
                                    onSave={(updatedCard) => {
                                        setCardCompleteInfo((prev) => ({
                                            ...prev,
                                            ...updatedCard,
                                            due_datetime: updatedCard.due_datetime,
                                        }));
                                        update({ ...card, ...updatedCard }, cardIndex);
                                    }}
                                />
                            )}

                            {showOption === "move" && (
                                <TaskMoveModal
                                    move={moveCard}
                                    close={handleToggleOption}
                                    card={card}
                                    cardIndex={cardIndex}
                                    columnIndex={columnIndex}
                                />
                            )}
                            {showOption === "attachment" && (
                                <TaskAttachmentModal
                                    cardIndex={cardIndex}
                                    card={card}
                                    close={handleToggleOption}
                                    added={loadAttachments}
                                    update={update}
                                />
                            )}
                            {/* Pièces jointes */}
                            <div className="item attachment-container-info">
                                <div
                                    className="attachment-header"
                                    style={{ display: "flex", alignItems: "center", gap: "8px" }}
                                >
                                    <i className="bi bi-paperclip item-icon" style={{ marginLeft: "23px" }}></i>
                                    <h4 style={{ marginLeft: "20px" }}>Pièces Jointes</h4>
                                </div>
                                <div className="attachments">
                                    {cardCompleteInfo.attachments && cardCompleteInfo.attachments.length > 0 ? (
                                        cardCompleteInfo.attachments.map((attachment, index) => (
                                            <TaskAttachmentWrapper
                                                update={update}
                                                key={attachment.id || index}
                                                attachment={attachment}
                                                card={card}
                                                reload={loadAttachments}
                                            />
                                        ))
                                    ) : (
                                        <p>Aucune pièce jointe pour cette carte</p>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="item">
                                <div
                                    className="description-header"
                                    style={{ display: "flex", alignItems: "center", gap: "8px" }}
                                >
                                    <i className="bi bi-card-text description-icon"></i>
                                    <h4 style={{ margin: 0 }}>Description</h4>
                                </div>
                                {showDescriptionInput ? (
                                    <Form
                                        onSubmit={handleSubmitUpdateDescription}
                                        onReset={() => setShowDescriptionInput(false)}
                                    >
                                        <ReactQuill
                                            value={formData.description}
                                            onChange={(value) => setFormData({ ...formData, description: value })}
                                            autoFocus
                                        />
                                        <button type="submit" className="asako-btn asako-btn-primary">
                                            Sauvegarder
                                        </button>
                                        <button type="reset" className="asako-btn asako-btn-secondary">
                                            Annuler
                                        </button>
                                    </Form>
                                ) : (
                                    <div onClick={() => setShowDescriptionInput(true)} className="add-description">
                                        {cardCompleteInfo.description ? (
                                            <div dangerouslySetInnerHTML={{ __html: cardCompleteInfo.description }} />
                                        ) : (
                                            "Ajoutez une description..."
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Commentaires */}
                            <div className="item info-card__comment">
                                <div
                                    className="comment-header"
                                    style={{ display: "flex", alignItems: "center", gap: "8px" }}
                                >
                                    <i className="bi bi-chat-left-text comment-icon" aria-hidden="true"></i>
                                    <h4 style={{ margin: 0 }}>Commentaires</h4>
                                </div>
                                {/* Champ d'ajout de commentaire */}
                                <AddTaskComment
                                    card={card}
                                    showInput={showCommentInput}
                                    setShowInput={setShowCommentInput}
                                    commentAdded={handleAddComment}
                                    reload={loadComments}
                                />
                                {/* Liste des commentaires */}
                                {cardCompleteInfo.comments?.map((c, i) => (
                                    <TaskCommentWrapper
                                        key={c.id || i}
                                        comment={c}
                                        card={card}
                                        reload={loadComments}
                                        remove={handleRemoveComment}
                                        commentIndex={i}
                                    />
                                ))}
                            </div>
                        </Col>

                        {/* === SECTION DROITE : Responsables assignés === */}
                        <Col md={7} className="history-column right-section">
                            {responsiblesTotal.length > 0 && (
                                <div className="responsibles-total-container">
                                    <h4>Total des points par responsable</h4>
                                    <ul className="responsibles-total-list">
                                        {[...responsiblesTotal]
                                            .sort((a, b) => b.total_points - a.total_points)
                                            .map((r) => (
                                                <li key={r.user_id} className="responsibleMemberItem">
                                                    <span className="memberName">
                                                        {r.first_name} {r.last_name}
                                                    </span>
                                                    <span className="memberPoints">
                                                        {r.total_points} point{r.total_points > 1 ? "s" : ""}
                                                    </span>
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                            )}
                            <div className="d-flex align-items-center justify-content-between mb-4">
                                <h4 className="m-0">Responsables assignés</h4>
                                {responsiblesTotal.length > 0 && (
                                    <Form.Control
                                        type="text"
                                        placeholder="Rechercher par nom, prénom ou colonne"
                                        value={searchValue}
                                        className="search-input"
                                        onChange={(e) => {
                                            setSearchValue(e.target.value);
                                            setPage(1);
                                        }}
                                    />
                                )}
                                <button
                                    className="btn-filter ml-2 asako-btn asako-btn-primary"
                                    title="Filtres taches"
                                    onClick={() => setShowFilterPanel(!showFilterPanel)}
                                >
                                    <i className="bi bi-funnel-fill mr-2"></i>
                                </button>
                            </div>

                            <TaskFilterPanel
                                showFilterPanel={showFilterPanel}
                                responsiblesTotal={responsiblesTotal}
                                responsibleMembers={responsibleMembers}
                                filterResponsibleId={filterResponsibleId}
                                setFilterResponsibleId={setFilterResponsibleId}
                                filterColumnId={filterColumnId}
                                setFilterColumnId={setFilterColumnId}
                                filterMinPoints={filterMinPoints}
                                setFilterMinPoints={setFilterMinPoints}
                                setPage={setPage}
                            />

                            <div className="table-responsive">
                                <table className="table table-striped table-hover w-100 table-fixed">
                                    <thead>
                                        <tr>
                                            <th style={{ ...thStyle }}>Date & Heure</th>
                                            <th style={{ ...thStyle }}>Responsable</th>
                                            <th style={{ ...thStyle }}>Colonne</th>
                                            <th style={{ ...thStyle }}>Points</th>
                                            {admin && <th style={{ ...thStyle }}>Action</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loadingResponsibles ? (
                                            <tr>
                                                <td colSpan={admin ? 5 : 4} className="text-center py-4">
                                                    <div className="spinner-border text-primary" role="status">
                                                        <span className="visually-hidden"></span>
                                                    </div>
                                                    <p>chargement des responsables</p>
                                                </td>
                                            </tr>
                                        ) : responsibleMembers.length === 0 ? (
                                            <tr>
                                                <td colSpan={admin ? 5 : 4} className="text-center py-3">
                                                    Aucun responsable
                                                </td>
                                            </tr>
                                        ) : (
                                            responsibleMembers.map((m, idx) => (
                                                <tr key={idx} className="my-2 bg-white">
                                                    <td className="text-wrap p-3">
                                                        <div>
                                                            {m.created_at ? (
                                                                m.created_at.split(".")[0].replace("T", " ")
                                                            ) : (
                                                                <span className="text-muted">—</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="responsable-cell">
                                                        {m.first_name} {m.last_name}
                                                    </td>
                                                    <td className="responsable-cell">
                                                        {m.column_title ?? <span className="text-muted">—</span>}
                                                    </td>
                                                    <td className="responsable-point">
                                                        {m.point !== undefined && m.point !== null ? (
                                                            m.point
                                                        ) : (
                                                            <span className="text-danger">—</span>
                                                        )}
                                                    </td>

                                                    {admin && (
                                                        <td className="px-3 py-2">
                                                            <div className="d-flex gap-2">
                                                                <button
                                                                    className="asako-btn-icon btn-action-xs asako-btn asako-btn-primary"
                                                                    onClick={() => {
                                                                        setEditingResponsible(m);
                                                                        setNewPoint(m.point ?? 0);
                                                                        setNewDate(
                                                                            m.created_at
                                                                                ? m.created_at.slice(0, 16)
                                                                                : "",
                                                                        );
                                                                        setShowEditPointModal(true);
                                                                    }}
                                                                    title="Éditer"
                                                                >
                                                                    <i className="bi bi-pencil-fill" />
                                                                </button>
                                                                <button
                                                                    className="asako-btn-icon btn-action-xs asako-btn asako-btn-danger"
                                                                    onClick={() =>
                                                                        confirmDeleteResponsible(
                                                                            m.user_id,
                                                                            m.task_column_id,
                                                                        )
                                                                    }
                                                                    title="Supprimer"
                                                                >
                                                                    <i className="bi bi-trash-fill" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            <AsakoPagination page={pagination.current_page} setPage={setPage} pagination={pagination} />
                        </Col>
                    </Row>
                </Modal.Body>
            </Modal>

            {/* Modal suppression de carte */}
            <Modal show={showDeleteModal} onHide={toggleDeleteModal} centered className="asako__modal">
                <DeleteTaskCardModal card={card} remove={handleRemove} close={toggleDeleteModal} />
            </Modal>

            {/* Modal d’assignation de responsable */}
            <TaskResponsibleModal
                show={showResponsibleModal}
                onClose={() => setShowResponsibleModal(false)}
                taskCardId={taskCardId}
                taskColumnId={taskColumnId}
                loadData={handleResponsibleAdded}
                members={memberNotInCard}
                columnName={cardCompleteInfo.column_title}
                currentUser={userInfo}
                admin={admin}
            />

            {/* Modal de confirmation de suppression de responsable */}
            <Modal show={showDeleteResponsibleConfirm} onHide={() => setShowDeleteResponsibleConfirm(false)} centered>
                <Modal.Header className="modal_header">
                    <Modal.Title>
                        {" "}
                        <i className="bi bi-trash me-2"></i> Confirmation de suppression
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>Êtes-vous sûr de vouloir supprimer ce responsable ?</Modal.Body>
                <Modal.Footer>
                    <button className="btn btn-secondary" onClick={() => setShowDeleteResponsibleConfirm(false)}>
                        Annuler
                    </button>
                    <button className="btn btn-danger" onClick={handleDeleteResponsible}>
                        Supprimer
                    </button>
                </Modal.Footer>
            </Modal>
            <Modal
                show={showEditPointModal}
                onHide={() => setShowEditPointModal(false)}
                centered
                size="sm"
                dialogClassName="edit-point-modal"
            >
                <Modal.Header className="modal_header p-3">
                    <Modal.Title>
                        <i className="bi bi-pencil-square me-2"></i> Modifier le point
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="py-3">
                    <Form onSubmit={handleEditPointSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label className="small">Point pour {editingResponsible?.first_name}</Form.Label>
                            <Form.Control
                                type="number"
                                value={newPoint}
                                onChange={(e) => setNewPoint(Number(e.target.value))}
                                min={1}
                                className="py-1 mb-2"
                                style={{ fontSize: "1.2rem", fontWeight: 500, textAlign: "center" }}
                            />

                            <Form.Label className="small">Date de la tâche</Form.Label>
                            <Form.Control
                                type="datetime-local"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="py-1"
                                style={{ fontSize: "1rem", fontWeight: 500 }}
                            />
                        </Form.Group>
                        <Modal.Footer className="py-2" style={{ justifyContent: "flex-start", gap: 8 }}>
                            <button
                                type="button"
                                className="btn btn-sm btn-secondary py-1"
                                onClick={() => setShowEditPointModal(false)}
                            >
                                Annuler
                            </button>
                            <button type="submit" className="btn btn-sm btn-primary py-1" style={{ marginLeft: 6 }}>
                                Enregistrer
                            </button>
                        </Modal.Footer>
                    </Form>
                </Modal.Body>
            </Modal>
            {showOrderEditModal && (
                <OrderEditModal
                    show={showOrderEditModal}
                    handleClose={() => setShowOrderEditModal(false)}
                    orderData={
                        taskCardOrder || {
                            id: null,
                            task_card_id: taskCardId,
                            task_column_id: taskColumnId,
                            client_name: cardCompleteInfo.name,
                            price: 0,
                            is_paid: false,
                        }
                    }
                    projectId={projectId}
                    onOrderUpdated={() => loadTaskCardOrder(taskCardId)}
                />
            )}
        </>
    );
};

export default InfoCardModal;
