import React, { useEffect, useRef, useState } from "react";
import OptionModal from "./OptionModal";
import { useTask } from "contexts/TaskContext.jsx";
import taskService from "services/taskService";
import { useParams } from "react-router-dom";
import { Form } from "react-bootstrap";
import TaskResponsibleModal from "./TaskResponsibleModal";

const TaskMoveModal = ({ card, close, move, cardIndex, columnIndex}) => {
    const moveRef = useRef(null);
    const { columns } = useTask();
    const { projectId } = useParams();
    const [column, setColumn] = useState({
        nb_card: 0,
    });
    const [formData, setFormData] = useState({
        column: card.task_column_id,
        position: card.position
    });
    const [assignResponsible, setAssignResponsible] = useState(false);
    const [showResponsibleModal, setShowResponsibleModal] = useState(false);

    useEffect(() => {
        taskService.getTaskColumnById(projectId, formData.column)
        .then(result => {
            setColumn(result)
            moveRef.current.scrollIntoView({ behavior: "smooth"});
        })
        .catch(error => console.error(error));
    }, [formData.column, card.task_column_id, projectId]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    const handleChangeColumn = (event) => {
        setFormData({
            column: event.target.value,
            position: sameColumn(event.target.value) ? card.position : 1
        });
    }

    const sameColumn = (columnId) => columnId === card.task_column_id;

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            await  move(columnIndex, cardIndex, formData.position, formData.column);
            const data = {
                column: formData.column,
                position: formData.position    
            };
        await taskService.moveCard(data, projectId, card.task_column_id, card.id);

        if(assignResponsible){
            close();
            setShowResponsibleModal(true);
        }else{
            close();
        }
        
        }catch (error){
            console.error(error);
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
                            className="list">
                                <option value="" disabled>Colonne</option>
                                {columns.map(column => <option key={column.id} value={column.id}>{column.id === card.task_column_id ? `${column.title} (Actuel)` : column.title}</option>)}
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
                            className="position">
                                <option value="" disabled>Position</option>
                                {Array.from({ length: sameColumn(formData.column) ? column.nb_card : column.nb_card + 1 }, (_, cardPosition) => (
                                <option key={cardPosition} value={cardPosition + 1}>{cardPosition + 1} {(cardPosition + 1 === card.position && card.task_column_id === formData.column) && '(actuel)'}</option>
                                ))}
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
                                    setShowResponsibleModal(true); 
                                }
                                }}
                            />
                        </div>
                        <button ref={moveRef} type="submit" className="asako-btn-primary asako-btn">Déplacer</button>
                    </div>
                </Form>

                <TaskResponsibleModal
                    show={showResponsibleModal}
                    onClose={() => {
                        setShowResponsibleModal(false);
                        setAssignResponsible(false);
                    }}
                    taskCardId={card.id}
                    taskColumnId={formData.column}
                    currentUser={null}      
                    loadData={() => {}}         
                    columnName={columns.find(c => c.id === formData.column)?.title}
                    admin={true}              
                />
            </OptionModal>
        </>      
    )
}

export default TaskMoveModal;