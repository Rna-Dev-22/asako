import React, { useEffect, useRef, useState } from "react";
import OptionModal from "./OptionModal";
import { useTask } from "contexts/TaskContext.jsx";
import taskService from "services/taskService";
import { useParams } from "react-router-dom";
import { Form } from "react-bootstrap";
import SelectResponsibleModal from "./SelectResponsibleModal";
import teamService from "services/teamService";

const TaskMoveModal = ({ card, close, move, cardIndex, columnIndex }) => {
    const moveRef = useRef(null);
    const { columns } = useTask();
    const { projectId } = useParams();
    const [column, setColumn] = useState({ nb_card: 0 });
    const [errorMessage, setErrorMessage] = useState(null);

    const [formData, setFormData] = useState({
        column: card.task_column_id,
        position: card.position,
    });
    const [assignResponsible, setAssignResponsible] = useState(false);
    const [showSelectModal, setShowSelectModal] = useState(false);
    const [responsibleData, setResponsibleData] = useState(null);
    const [projectMembers, setProjectMembers] = useState([]);

    useEffect(() => {
        teamService
            .getMembersByProjectId(projectId)
            .then((result) => setProjectMembers(result))
            .catch((err) => console.error(err));
    }, [projectId]);

    useEffect(() => {
        taskService
            .getTaskColumnById(projectId, formData.column)
            .then((result) => {
                setColumn(result);
                moveRef.current.scrollIntoView({ behavior: "smooth" });
            })
            .catch((error) => console.error(error));
    }, [formData.column, card.task_column_id, projectId]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleChangeColumn = (event) => {
        setFormData({
            column: event.target.value,
            position: sameColumn(event.target.value) ? card.position : 1,
        });
    };

    const sameColumn = (columnId) => columnId === card.task_column_id;

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage(null);

        try {
            await move(columnIndex, cardIndex, formData.position, formData.column);
            const data = {
                column: formData.column,
                position: formData.position,
            };
            await taskService.moveCard(data, projectId, card.task_column_id, card.id);

            card.task_column_id = formData.column;

            if (responsibleData?.responsables?.length > 0) {
                for (const userId of responsibleData.responsables) {
                    const data = {
                        task_card_id: card.id,
                        task_column_id: card.task_column_id,
                        user_id: userId,
                        point: responsibleData.point,
                        created_at: responsibleData.created_at,
                        updated_at: new Date().toISOString().split("T")[0],
                    };
                    await taskService.addResponsible(data, projectId, card.task_column_id, card.id);
                }
            } else {
                close();
            }
        } catch (error) {
            setErrorMessage("Une erreur est survenue lors du déplacement de la carte.");
        }
    };

    return (
        <>
            <OptionModal close={close} title={"Déplacer"}>
                <Form onSubmit={handleSubmit}>
                    <div className="move-container">
                        <div className="form-group">
                            <label htmlFor="list-column">
                                <i className="bi bi-distribute-horizontal"></i> Colonnes
                            </label>
                            <select
                                onChange={handleChangeColumn}
                                value={formData.column}
                                name="column"
                                id="list-column"
                                placeholder="Colonnes"
                                className="list"
                            >
                                <option value="" disabled>
                                    Colonne
                                </option>
                                {columns.map((column) => (
                                    <option key={column.id} value={column.id}>
                                        {column.id === card.task_column_id ? `${column.title} (Actuel)` : column.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="list-column">
                                <i className="bi bi-distribute-vertical"></i> Position
                            </label>
                            <select
                                name="position"
                                value={formData.position}
                                onChange={handleChange}
                                id="list-position"
                                placeholder="Position"
                                className="position"
                            >
                                <option value="" disabled>
                                    Position
                                </option>
                                {Array.from(
                                    { length: sameColumn(formData.column) ? column.nb_card : column.nb_card + 1 },
                                    (_, cardPosition) => (
                                        <option key={cardPosition} value={cardPosition + 1}>
                                            {cardPosition + 1}{" "}
                                            {cardPosition + 1 === card.position &&
                                                card.task_column_id === formData.column &&
                                                "(actuel)"}
                                        </option>
                                    ),
                                )}
                            </select>
                        </div>

                        <div className="form-group checkbox-group">
                            <Form.Check
                                type="checkbox"
                                id="assign-responsible"
                                label="Assigner un ou plusieurs responsables"
                                checked={assignResponsible}
                                onChange={() => {
                                    const newValue = !assignResponsible;
                                    setAssignResponsible(newValue);
                                    if (newValue) {
                                        setShowSelectModal(true);
                                    }
                                }}
                            />
                        </div>
                        {responsibleData?.responsables?.length > 0 && (
                            <div className="selected-responsibles mt-2">
                                <strong>Responsables sélectionnés :</strong>
                                <ul>
                                    {responsibleData.responsables.map((id) => {
                                        const member = projectMembers.find((m) => m.id === id);
                                        return (
                                            <li key={id} className="d-flex align-items-center justify-content-between">
                                                <span>
                                                    {member
                                                        ? `${member.first_name} ${member.last_name}`
                                                        : `Membre #${id}`}
                                                </span>
                                                <i
                                                    className="bi bi-x-circle text-danger"
                                                    style={{ cursor: "pointer" }}
                                                    onClick={() => {
                                                        setResponsibleData((prev) => ({
                                                            ...prev,
                                                            responsables: prev.responsables.filter((rId) => rId !== id),
                                                        }));
                                                    }}
                                                ></i>
                                            </li>
                                        );
                                    })}
                                </ul>
                                <p className="mt-2 small text-muted">
                                    <i className="bi bi-calendar"></i> Date : {responsibleData.created_at}
                                    <br />
                                    <i className="bi bi-star"></i> Point : {responsibleData.point}
                                </p>
                            </div>
                        )}

                        {errorMessage && <div className="text-danger small mb-2">{errorMessage}</div>}

                        <button ref={moveRef} type="submit" className="asako-btn-primary asako-btn">
                            Déplacer
                        </button>
                    </div>
                </Form>

                <SelectResponsibleModal
                    show={showSelectModal}
                    onClose={() => {
                        setShowSelectModal(false);
                        setAssignResponsible(false);
                    }}
                    projectId={projectId}
                    onConfirm={(data) => {
                        setResponsibleData(data);
                        setAssignResponsible(true);
                        setShowSelectModal(false);
                    }}
                    taskCardId={card.id}
                    taskColumnId={formData.column}
                    currentUser={null}
                    loadData={() => {}}
                    columnName={columns.find((c) => c.id === formData.column)?.title}
                    admin={true}
                />
            </OptionModal>
        </>
    );
};

export default TaskMoveModal;
