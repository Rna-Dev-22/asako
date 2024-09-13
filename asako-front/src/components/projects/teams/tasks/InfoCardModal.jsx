import React, { useEffect, useState } from "react"
import { Col, Form, Modal, Row } from "react-bootstrap";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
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
import FormText from "components/FormText";
import DeleteTaskCardModal from "./DeleteTaskCardModal";

const InfoCardModal = ({card, showInfo, close, update, cardIndex, moveCard, columnIndex, remove}) => {
    const { projectId } = useParams();
    const [cardCompleteInfo, setCardCompleteInfo] = useState({
        name: "",
        column: {},
        description: "",
        comments: [],
        members: [],
        attachments: []
    });
    const [showDescriptionInput, setShowDescriptionInput] = useState(false);
    const [showCommentInput, setShowCommentInput] = useState(false);
    const [showNameInput, setShowNameInput] = useState(false);
    const [showOption, setShowOption] = useState("");
    const [formData, setFormData] = useState({
        description: "",
        name: "",
    })

    const handleToggleOption = (field = "") =>  setShowOption(field !== showOption ? field : "");
    
    const handleAddComment = (comment) => {
        const tempComments = [comment, ...cardCompleteInfo.comments];
        setCardCompleteInfo({
            ...cardCompleteInfo,
            comments: tempComments
        });
        const tempCard = {...card, nb_comment: card.nb_comment + 1};
        update(tempCard, cardIndex);
    };

    const handleSubmitUpdateDescription = (event) => {
        event.preventDefault();
        taskService.updateCardDescription(formData.description, projectId, card.task_column_id, card.id)
        .then(() => {
            setCardCompleteInfo({
                ...cardCompleteInfo,
                description: formData.description
            });
            const tempCard = {...card, description: formData.description};
            update(tempCard, cardIndex);
        })
        .catch(error => console.error(error))
        .finally(() => setShowDescriptionInput(false));
    }

    const loadAttachments = () => {
        taskService.getAttachmentsByCard(projectId, card.task_column_id, card.id)
        .then(result => {
            setCardCompleteInfo({
                ...cardCompleteInfo,
                attachments: result
            });
        })
        .catch(error => console.error(error));
    }

    const handleRemoveComment = (index) => {
        const tempComments = [...cardCompleteInfo.comments];
        tempComments.splice(index, 1);
        setCardCompleteInfo({
            ...cardCompleteInfo,
            comments: tempComments
        })
        const tempCard = {...card, nb_comment: card.nb_comment - 1};
        update(tempCard, cardIndex);
    }

    const handleUpdatePeriode = (newPeriode) => {
        const tempCard = {
            ...card, 
            start_date: newPeriode.start_date,
            due_datetime: newPeriode.due_datetime
        };
        update(tempCard, cardIndex);
    }

    const loadComments = () => {
        taskService.getCommentsByCard(projectId, card.task_column_id, card.id)
        .then(result => {
            setCardCompleteInfo({
                ...cardCompleteInfo,
                comments: result
            })
        })
        .catch(error => console.error(error));
    }



    const handleResetUpdateDescription = () => {
        handleChangeFormDataDefined('description', card.description);
        setShowDescriptionInput(false);
    }

    useEffect(() => {

        taskService.getCardById(projectId, card.task_column_id, card.id)
            .then(result => {
                setCardCompleteInfo(result);
                setFormData({
                    description: result.description,
                    name: result.name
                });
            })
            .catch(error => {
                console.error(error);
            });

    }, [projectId, card.task_column_id, card.id]);

    const handleChangeFormData = (event) => {
        const {name, value} = event.target;
        handleChangeFormDataDefined(name, value);
    }

    const handleChangeFormDataDefined = (name, value) => {
        setFormData({
            ...formData,
            [name]: value
        });
    } 

    const handleSubmitUpdateName = (event) => {
        event.preventDefault();
        taskService.updateCardName(formData.name, projectId, card.task_column_id, card.id)
            .then(() => {
                setShowNameInput(false);
                setCardCompleteInfo({
                    ...cardCompleteInfo,
                    name: formData.name
                });
            })
            .catch(error => console.error(error));
    }


    const [showDeleteModal ,setShowDeleteModal] = useState(false);

    const toggleDeleteModal = () => {
        setShowDeleteModal(!showDeleteModal);
    }

    const handleRemove = () => {
        remove(cardIndex);
    }


    return (
        <>
            <Modal 
            show={showInfo} 
            centered size={"xl"} 
            dialogClassName="task-card__modal"
            style={showDeleteModal ? { 
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                filter: "brightness(0.5)", 
                pointerEvents: "none" 
            } : {}}
            >
                <Modal.Body className="body">
                    <div className="close-button" onClick={close}>
                        <i className="bi bi-x-lg"></i>
                    </div>
                    <Row>
                        <Col md={9}>
                            <div className="item">
                                <i className="bi bi-card-heading item-icon"></i>
                                {showNameInput ? 
                                <Form onSubmit={handleSubmitUpdateName}>
                                    <FormText 
                                        name="name"
                                        placeholder="Écrivez le nom de la carte"
                                        value={formData.name}
                                        handleChange={handleChangeFormData}
                                    />
                                </Form>
                                :
                                <h3 onClick={() => setShowNameInput(true)}> {cardCompleteInfo.name}</h3>
                                }
                                <p>Dans la liste <u>{cardCompleteInfo.column_title}</u> </p>
                            </div>

                            <div className="item">
                                <i className="bi bi-justify-left item-icon"></i>
                                <i className="bi bi-pencil edit-icon"></i>
                                <h3> Description</h3>
                                {!showDescriptionInput ? 
                                <div className="add-description" onClick={()=>setShowDescriptionInput(true)}>
                                    {!!cardCompleteInfo.description ? <div dangerouslySetInnerHTML={{ __html: cardCompleteInfo.description }} /> : 'Ajoutez une description détaillée de la carte ...'}
                                </div>
                                :
                                <Form onSubmit={handleSubmitUpdateDescription} onReset={handleResetUpdateDescription}>
                                    <ReactQuill 
                                    value={formData.description} 
                                    onChange={(value) => handleChangeFormDataDefined('description', value)} 
                                    className="add-description-editor"
                                    placeholder="Écrivez une description ..."
                                    autoFocus
                                    />
                                    <button type="submit" className="asako-btn asako-btn-primary">Sauvegarder</button>
                                    <button type="reset" className="asako-btn asako-btn-secondary">Annuler</button>
                                </Form>
                                }
                            </div>
                            
                            <div className="item attachment-container-info">
                                <i className="bi bi-paperclip item-icon"></i>
                                <h3>Pièces Jointes</h3>
                                <div className="attachments">

                                    {cardCompleteInfo.attachments.map((attachment, index) => 
                                    <TaskAttachmentWrapper update={update} key={attachment.id} attachment={attachment} card={card} reload={loadAttachments}/>
                                    )}
                                    {cardCompleteInfo.attachments.length === 0 && <p>Aucune pièce jointe pour cette carte</p>}
                                </div>
                            </div>

                            <div className="item info-card__comment">
                                <i className="bi bi-chat-dots item-icon"></i>
                                <h3> Commentaires </h3>
                                <AddTaskComment card={card} showInput={showCommentInput} setShowInput={setShowCommentInput} commentAdded={handleAddComment} reload={loadComments}/>
                                {cardCompleteInfo.comments.map((comment, index) => 
                                <div key={index}>
                                    <TaskCommentWrapper key={comment.id} comment={comment} card={card} reload={loadComments} remove={handleRemoveComment} commentIndex={index}/>
                                </div>
                                )}
                            </div>
                        </Col>
                        <Col md={3} className="options">
                            <div className="group-action">
                                <h5>Ajouter à la carte</h5>
                                <div className="action">
                                    <button className="button-action" onClick={()=>handleToggleOption("member")}>
                                        <i className="bi bi-person"></i> Membre
                                    </button>
                                    {showOption === "member" && <TaskMemberModal close={handleToggleOption} card={card}/>}
                                </div>
                                <div className="action">
                                    <button className="button-action" onClick={() => handleToggleOption("date")}>
                                        <i className="bi bi-calendar-check"></i> Dates
                                    </button>
                                    {showOption === "date" && <TaskDateModal update={handleUpdatePeriode} card={card} close={handleToggleOption} />}
                                </div>
                                <div className="action">
                                    <button className="button-action" onClick={() => handleToggleOption("attachment")}>
                                        <i className="bi bi-paperclip"></i> Pièces Jointes
                                    </button>
                                    {showOption === "attachment" && <TaskAttachmentModal cardIndex={cardIndex} card={card} close={handleToggleOption} added={loadAttachments} update={update}/>}
                                </div>
                            </div>
                            <div className="group-action">
                                <h5>Action sur la carte</h5>
                                <div className="action">
                                    <button className="button-action" onClick={()=>handleToggleOption("move")}>
                                        <i className="bi bi-arrow-right"></i> Déplacer
                                    </button>
                                    {showOption === "move" && <TaskMoveModal move={moveCard} close={handleToggleOption} card={card} cardIndex={cardIndex} columnIndex={columnIndex}/>}
                                </div>
                                
                                <div className="action">
                                    <button className="button-action" onClick={toggleDeleteModal}>
                                        <i className="bi bi-archive"></i> Archiver
                                    </button>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </Modal.Body>
            </Modal>
            <Modal show={showDeleteModal} onHide={toggleDeleteModal} centered className="asako__modal">
                <DeleteTaskCardModal card={card} remove={handleRemove} close={toggleDeleteModal}/>
            </Modal>
        </>
    );
}

export default InfoCardModal;
