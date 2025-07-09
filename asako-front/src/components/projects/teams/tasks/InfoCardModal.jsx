import React, { useEffect, useState } from "react";
import { Col, Form, Modal, Row } from "react-bootstrap";
import ReactQuill from 'react-quill';
import TaskMemberModal from "./TaskMemberModal";
import TaskDateModal from "./TaskDateModal";
import TaskMoveModal from "./TaskMoveModal";
import taskService from "services/taskService";
import { useParams } from "react-router-dom";
import TaskCommentWrapper from "./TaskCommentWrapper";
import AddTaskComment from "./AddTaskComment";
import TaskAttachmentModal from "./TaskAttachmentModal";
import 'moment/locale/fr';
import TaskAttachmentWrapper from "./TaskAttachmentWrapper";
import FormText from "components/FormText.jsx";
import DeleteTaskCardModal from "./DeleteTaskCardModal";
import TaskResponsibleModal from "./TaskResponsibleModal";
import "assets/css/projects/teams/infoCardModal.scss";
import { useProfil } from "contexts/ProfilContext.jsx";
import notifyService from "services/notifyService";
import 'react-quill/dist/quill.snow.css';

const InfoCardModal = ({
  card, showInfo, close, update, cardIndex, moveCard, columnIndex, remove
}) => {
  const { projectId } = useParams();
  const { isAdmin, userInfo } = useProfil();
  const [admin, setAdmin] = useState(false);
  const [showResponsibleModal, setShowResponsibleModal] = useState(false);
  const [responsibleMembers, setResponsibleMembers] = useState([]);
  const [memberNotInCard, setMemberNotInCard] = useState([]);
  const [cardCompleteInfo, setCardCompleteInfo] = useState({
    name: "",
    column_title: "",
    description: "",
    comments: [],
    attachments: []
  });
  const [showDescriptionInput, setShowDescriptionInput] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [showOption, setShowOption] = useState("");
  const [formData, setFormData] = useState({ description: "", name: "" });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteResponsibleConfirm, setShowDeleteResponsibleConfirm] = useState(false);
  const [responsibleToDelete, setResponsibleToDelete] = useState(null);
  const [editingResponsible, setEditingResponsible] = useState(null);
  const [showEditPointModal, setShowEditPointModal] = useState(false);
  const [newPoint, setNewPoint] = useState(0);
  const [loadingRowId, setLoadingRowId] = useState(null);
  const [loadingResponsibles, setLoadingResponsibles] = useState(false);

  useEffect(() => {
    isAdmin(projectId)
      .then(result => setAdmin(result))
      .catch(error => console.log(error));
  }, [isAdmin, projectId]);

  useEffect(() => {
    if (!showInfo) return;

    taskService.getCardById(projectId, card.task_column_id, card.id)
      .then(result => {
        setCardCompleteInfo(result);
        setFormData({ description: result.description, name: result.name });
      })
      .catch(console.error);

    loadMembersNotInCard();
    loadAttachments();
    loadComments();
    loadResponsibleMembers();
  }, [showInfo, projectId, card.task_column_id, card.id]);

  // Membres non assignés
  const loadMembersNotInCard = () => {
    taskService.getMemberInAndNotInCardByName("", projectId, card.task_column_id, card.id)
      .then(result => setMemberNotInCard(result.user_not_in_card))
      .catch(console.error);
  };

  // Pièces Jointes
  const loadAttachments = () => {
    taskService.getAttachmentsByCard(projectId, card.task_column_id, card.id)
      .then(result => setCardCompleteInfo(prev => ({ ...prev, attachments: result })))
      .catch(console.error);
  };

  // Commentaires
  const loadComments = () => {
    taskService.getCommentsByCard(projectId, card.task_column_id, card.id)
      .then(result => setCardCompleteInfo(prev => ({ ...prev, comments: result })))
      .catch(console.error);
  };

  // Responsables assignés
  const loadResponsibleMembers = () => {
    setLoadingResponsibles(true);
    return taskService.getResponsibleMembers(projectId, card.task_column_id, card.id)
      .then(setResponsibleMembers)
      .catch(err => console.error('Erreur récupération responsables :', err))
      .finally(() => setLoadingResponsibles(false));
  };

  const handleToggleOption = field => setShowOption(prev => (prev === field ? "" : field));
  const handleAddComment = comment => {
    setCardCompleteInfo(prev => ({ ...prev, comments: [comment, ...prev.comments] }));
    update({ ...card, nb_comment: card.nb_comment + 1 }, cardIndex);
  };
  const handleRemoveComment = index => {
    setCardCompleteInfo(prev => {
      const c = [...prev.comments];
      c.splice(index, 1);
      return { ...prev, comments: c };
    });
    update({ ...card, nb_comment: card.nb_comment - 1 }, cardIndex);
  };

  const handleSubmitUpdateDescription = e => {
    e.preventDefault();
    taskService.updateCardDescription(formData.description, projectId, card.task_column_id, card.id)
      .then(() => {
        setCardCompleteInfo(prev => ({ ...prev, description: formData.description }));
        update({ ...card, description: formData.description }, cardIndex);
      })  
      .finally(() => setShowDescriptionInput(false));
  };

  const handleSubmitUpdateName = e => {
    e.preventDefault();
    taskService.updateCardName(formData.name, projectId, card.task_column_id, card.id)
      .then(() => {
        setShowNameInput(false);
        setCardCompleteInfo(prev => ({ ...prev, name: formData.name }));
      });
  };

  const handleRemove = () => remove(cardIndex);
  const toggleDeleteModal = () => setShowDeleteModal(prev => !prev);
  const handleResponsibleAdded = () => loadResponsibleMembers();

  // Étape intermédiaire avant suppression
  const confirmDeleteResponsible = (userId, taskColumnId) => {
    setResponsibleToDelete({ userId, taskColumnId });
    setShowDeleteResponsibleConfirm(true);
  };

  const handleEditPointSubmit = async e => {
    e.preventDefault();
    if (!projectId || !editingResponsible?.task_column_id || !card?.id || !editingResponsible?.user_id || newPoint == null) {
      notifyService.error('Erreur : Paramètres manquants ou invalides');
      return;
    }
    try {
      setLoadingRowId(editingResponsible.id);
      await taskService.updateResponsiblePoint(
        projectId,
        editingResponsible.task_column_id,
        card.id,
        editingResponsible.user_id,
        newPoint
      );
      setResponsibleMembers(prev =>
        prev.map(m =>
          m.id === editingResponsible.id ? { ...m, point: newPoint } : m
        )
      );
      notifyService.success(
        <div>
          <strong>Les points de {editingResponsible.first_name} {editingResponsible.last_name}</strong> ont bien été modifiés
        </div>
      );
      setShowEditPointModal(false);
    } catch (error) {
      notifyService.error(<div>
        <strong>Erreur lors de la modification des points</strong>
      </div>);
    } finally {
      setLoadingRowId(null);
    }
  };

  const handleDeleteResponsible = async () => {
    if (!responsibleToDelete) return;
    const { userId, taskColumnId } = responsibleToDelete;
    try {
      const deletedMember = responsibleMembers.find(member => member.user_id === userId);
      if (!deletedMember) throw new Error("Membre non trouvé");
      await taskService.deleteResponsible(projectId, taskColumnId, card.id, userId);
      await loadResponsibleMembers();
      notifyService.success(
        <div>
          <strong>{deletedMember.first_name} {deletedMember.last_name}</strong> a bien été supprimé de la carte <strong>{cardCompleteInfo.name}</strong>
        </div>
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
    textAlign: "center"
  };

  return (
    <>
      <Modal show={showInfo} centered size="xl" dialogClassName="task-card__modal">
        <Modal.Body className="body">
          <div className="close-button" onClick={close}><i className="bi bi-x-lg"/></div>
          <Row>
            {/* === SECTION GAUCHE : détails de la carte === */}
            <Col md={5} className="info-card__details">
              <div className="item" style={{ marginRight: 20 }}>
                {showNameInput ? (
                  <Form onSubmit={handleSubmitUpdateName}>
                    <FormText
                      name="name"
                      value={formData.name}
                      handleChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </Form>
                ) : (
                  <div>
                    <h3 onClick={() => setShowNameInput(true)}>
                      {cardCompleteInfo.name}
                    </h3>
                    <p>Dans la liste <u>{cardCompleteInfo.column_title}</u> </p>
                  </div>
                )}
              </div>

              {/* Boutons d’action */}
              <div className="horizontal-actions">
                <button className="action-button" onClick={() => handleToggleOption("member")}><i className="bi bi-person"/> Membre</button>
                <button className="action-button" onClick={() => handleToggleOption("date")}><i className="bi bi-calendar-check"/> Dates</button>
                <button className="action-button" onClick={() => handleToggleOption("move")}><i className="bi bi-arrow-right"/> Déplacer</button>
                <button className="action-button" onClick={() => setShowResponsibleModal(true)}><i className="bi bi-person-check"/> Responsable</button>
                <button className="action-button" onClick={() => handleToggleOption("attachment")}><i className="bi bi-paperclip"/> Pièces Jointes</button>
                <button className="action-button" onClick={toggleDeleteModal}><i className="bi bi-archive"/> Archiver</button>
              </div>

              {/* Sous-modals */}
              {showOption === "member"     && <TaskMemberModal    close={handleToggleOption} card={card} refreshMembers={loadMembersNotInCard}/>}
              {showOption === "date"       && <TaskDateModal      update={update} card={card} close={handleToggleOption}/>}
              {showOption === "move"       && <TaskMoveModal      move={moveCard} close={handleToggleOption} card={card} cardIndex={cardIndex} columnIndex={columnIndex}/>}
              {showOption === "attachment" && <TaskAttachmentModal cardIndex={cardIndex} card={card} close={handleToggleOption} added={loadAttachments} update={update}/>}

              {/* Pièces jointes */}
              <div className="item attachment-container-info">
                <div className="attachment-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="bi bi-paperclip item-icon" style={{ marginLeft: '23px' }} ></i>
                  <h4 style={{ marginLeft: '20px' }}>Pièces Jointes</h4>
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
                <div className="description-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="bi bi-card-text description-icon"></i>
                  <h4 style={{ margin: 0 }}>Description</h4>
                </div>
                {showDescriptionInput ? (
                  <Form onSubmit={handleSubmitUpdateDescription} onReset={() => setShowDescriptionInput(false)}>
                    <ReactQuill
                      value={formData.description}
                      onChange={value => setFormData({ ...formData, description: value })}
                      autoFocus
                    />
                    <button type="submit" className="asako-btn asako-btn-primary">Sauvegarder</button>
                    <button type="reset" className="asako-btn asako-btn-secondary">Annuler</button>
                  </Form>
                ) : (
                  <div onClick={() => setShowDescriptionInput(true)} className="add-description">
                    {cardCompleteInfo.description
                      ? <div dangerouslySetInnerHTML={{ __html: cardCompleteInfo.description }} />
                      : 'Ajoutez une description...'}
                  </div>
                )}
              </div>

              {/* Commentaires */}
              <div className="item info-card__comment">
                <div className="comment-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="bi bi-chat-left-text comment-icon" aria-hidden="true" ></i>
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
              <h3 className="mb-3">Responsables assignés</h3>
              <div className="table-responsive">
                <table className="table table-striped table-hover w-100" style={{ tableLayout: "fixed" }}>
                  <thead>
                    <tr>
                      <th style={{ ...thStyle, width: admin ? "22%" : "25%" }}>Date & Heure</th>
                      <th style={{ ...thStyle, width: admin ? "22%" : "25%" }}>Responsable</th>
                      <th style={{ ...thStyle, width: admin ? "22%" : "30%" }}>Colonne</th>
                      <th style={{ ...thStyle, width: admin ? "14%" : "20%", textAlign: "center" }}>Points</th>
                      {admin && <th style={{ ...thStyle, width: "20%" }}>Action</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {loadingResponsibles ? (
                      <tr>
                        <td colSpan={admin ? 5 : 4} className="text-center py-4">
                          <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden"></span>
                          </div>
                          <p className="">chargement des responsables</p>
                        </td>
                      </tr>
                    ) : responsibleMembers.length === 0 ? (
                      <tr>
                        <td colSpan={admin ? 5 : 4} className="text-center py-3">Aucun responsable</td>
                      </tr>
                    ) : (
                      responsibleMembers.map(m => (
                        <tr key={m.id} style={{ backgroundColor: '#fff', marginBottom: '10px' }} className="my-2">
                          <td style={{ whiteSpace: 'normal', padding: '12px' }}>
                            <div>{m.created_at.split(' ')[0]}</div>
                            <div className="text-muted small">{m.created_at.split(' ')[1]}</div>
                          </td>
                          <td className="text-center" style={{ wordWrap: 'break-word', whiteSpace: 'normal', padding: '12px' }}>
                            {m.first_name} {m.last_name}
                          </td>
                          <td
                            className="text-center"
                            style={{
                              maxWidth: 130,
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                              color: "var(--font-color-dark)",
                              letterSpacing: "0.01em",
                              padding: '12px',
                            }}
                          >
                            {m.column_title}
                          </td>
                          <td className="text-center" style={{ padding: '19px' }}>
                            {loadingRowId === m.id ? (
                              <span className="spinner-border spinner-border-sm text-primary" />
                            ) : (
                              m.point
                            )}
                          </td>
                          {admin && (
                            <td style={{ padding: '12px' }}>
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-primary"
                                  style={{ marginRight: '8px' }}
                                  onClick={() => {
                                    setEditingResponsible(m);
                                    setNewPoint(m.point);
                                    setShowEditPointModal(true);
                                  }}
                                  title="Éditer"
                                >
                                  <i className="bi bi-pencil" />
                                </button>
                                <button
                                  className="btn btn-sm btn-danger"
                                  onClick={() => confirmDeleteResponsible(m.user_id, m.task_column_id)}
                                  title="Supprimer"
                                >
                                  <i className="bi bi-trash" />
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
        taskCardId={card.id}
        taskColumnId={card.task_column_id}
        loadData={handleResponsibleAdded}
        members={memberNotInCard}
        columnName={cardCompleteInfo.column_title}
        currentUser={userInfo}
        admin={admin}
      />

      {/* Modal de confirmation de suppression de responsable */}
      <Modal
        show={showDeleteResponsibleConfirm}
        onHide={() => setShowDeleteResponsibleConfirm(false)}
        centered
      >
        <Modal.Header className="modal_header">
          <Modal.Title> <i className="bi bi-trash me-2"></i>  Confirmation de suppression</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Êtes-vous sûr de vouloir supprimer ce responsable ?
        </Modal.Body>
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
                onChange={e => setNewPoint(Number(e.target.value))}
                min={1}
                className="py-1"
                style={{ fontSize: "1.2rem", fontWeight: 500, textAlign: "center" }}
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
              <button
                type="submit"
                className="btn btn-sm btn-primary py-1"
                style={{ marginLeft: 6 }}
              >
                Enregistrer
              </button>
            </Modal.Footer>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default InfoCardModal;