import React, { useEffect, useState, useCallback } from "react";
import TaskColumn from "components/projects/teams/tasks/TaskColumn";
import { Form } from "react-bootstrap";
import taskService from "services/taskService";
import { useParams, useLocation, useHistory } from "react-router-dom";
import { useTask } from "contexts/TaskContext.jsx";
import TaskColumnLoader from "components/projects/teams/tasks/TaskColumnLoader";
import InfoCardModal from "components/projects/teams/tasks/InfoCardModal";
import "../../../assets/css/projects/teams/task-page.scss";

const TaskPage = () => {
    const { projectId } = useParams();
    const location = useLocation();
    const history = useHistory();
    const { setColumns } = useTask();
    const [tasks, setTasks] = useState([]);
    const [showInput, setShowInput] = useState(false);
    const [titleForm, setTitleForm] = useState("");
    const [onInitLoad, setonInitLoad] = useState(true);
    const [cardToOpen, setCardToOpen] = useState(null);
    const [showInfoModal, setShowInfoModal] = useState(false);
    const [search, setSearch] = useState("");

    const handleToggleInputList = () => setShowInput(!showInput);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (titleForm.trim() === "") return;
        const newColumn = { title: titleForm, cards: [] };
        setTasks([...tasks, newColumn]);
        taskService.addColumn({ title: titleForm }, projectId)
            .then(result => {
                setTasks([...tasks, result]);
                setTitleForm('');
            })
            .catch(error => console.error(error));
    };

    const findCardInTasks = useCallback((id, tasksData) => {
        const cardIdNumber = Number(id);
        for (const column of tasksData) {
            const card = column.cards.find(c => c.id === cardIdNumber);
            if (card) {
                return { ...card, task_column_id: column.id };
            }
        }
        return null;
    }, []);

    // Chargement des tâches et colonnes
    useEffect(() => {
        taskService.getTasks(projectId)
            .then(result => setTasks(result))
            .catch(error => console.error(error));
    }, [projectId]);

    useEffect(() => {
        taskService.getTaskColumnByProject(projectId)
            .then(result => setColumns(result))
            .catch(error => console.error(error))
            .finally(() => setonInitLoad(false));
    }, [projectId, tasks, setColumns]);

    // Détection du hash pour ouvrir InfoCardModal
    useEffect(() => {
        const hash = location.hash;

        if (hash.startsWith("#card-")) {
            const cardId = hash.replace("#card-", "");
            if (tasks.length > 0) {
                const foundCard = findCardInTasks(cardId, tasks);

                if (foundCard) {
                    setCardToOpen(foundCard);
                    setShowInfoModal(true);
                    window.history.replaceState(null, "", location.pathname);
                } else if (!onInitLoad) {
                    window.history.replaceState(null, "", location.pathname);
                }
            }
        }
    }, [location.hash, tasks.length, findCardInTasks, onInitLoad]);

    const handleCloseModal = () => {
        setShowInfoModal(false);
        setCardToOpen(null);
        window.history.replaceState(null, "", location.pathname);
    };

    // Gestion des colonnes et cartes
    const handleMoveCard = (columnIndex, cardIndex, targetPosition, targetColumnId) => {
        const tempTasks = [...tasks];
        const currentColumn = tempTasks[columnIndex];
        const movedCard = currentColumn.cards.splice(cardIndex, 1)[0];
        const oldPosition = movedCard.position;
        movedCard.task_column_id = targetColumnId;

        if (targetColumnId === currentColumn.id) {
            movedCard.position = targetPosition;
            const movement = oldPosition < targetPosition ? 1 : -1;
            currentColumn.cards.forEach((card) => {
                if (between(card.position, oldPosition, targetPosition, movement)) card.position += movement;
            });
            currentColumn.cards.splice(targetPosition - 1, 0, movedCard);
        } else {
            const targetColumn = tempTasks.find((column) => Number(column.id) === Number(targetColumnId));
            currentColumn.cards.forEach((card) => {
                if (Number(card.position) > oldPosition) card.position -= 1;
            });
            movedCard.position = targetPosition;
            targetColumn.cards.forEach((card) => {
                if (Number(card.position) >= targetPosition) card.position += 1;
            });
            targetColumn.cards.splice(targetPosition - 1, 0, movedCard);
        }

        setTasks(tempTasks);
    };

    function between(value, a, b, rule = 0) {
        switch (rule) {
            case 0: return value >= Math.min(a, b) && value <= Math.max(a, b);
            case 1: return value > Math.min(a, b) && value <= Math.max(a, b);
            case -1: return value >= Math.min(a, b) && value < Math.max(a, b);
            default: return value >= Math.min(a, b) && value <= Math.max(a, b);
        }
    }

    const handleMoveColumn = (actualPosition, targetPosition) => {
        const tempTasks = [...tasks];
        const movedColumn = tempTasks.splice(actualPosition - 1, 1)[0];
        tempTasks.splice(targetPosition - 1, 0, movedColumn);
        tempTasks.forEach((task, index) => task.position = index + 1);
        setTasks(tempTasks);
    };

    const handleRemoveColumn = (columnIndex) => {
        const tempColumns = [...tasks];
        tempColumns.splice(columnIndex, 1);
        setTasks(tempColumns);
    };

    const handleAddCard = (columnIndex, newCard) => {
        const tempColumns = [...tasks];
        tempColumns[columnIndex].cards.push(newCard);
        setTasks(tempColumns);
    };

    const handleRemoveCard = (columnIndex, cardIndex) => {
        const tempTasks = [...tasks];
        tempTasks[columnIndex].cards.splice(cardIndex, 1);
        setTasks(tempTasks);
    };

    const handleUpdateColumnTitle = (columnIndex, newTitle) => {
        const tempColumns = [...tasks];
        tempColumns[columnIndex].title = newTitle;
        setTasks(tempColumns);
    };

    const handleUpdateCard = (columnIndex, cardIndex, newCard) => {
        const tempColumns = [...tasks];
        tempColumns[columnIndex].cards.splice(cardIndex, 1, newCard);
        setTasks(tempColumns);
    };

    const handleCheckCard = (columnIndex, cardIndex) => {
        const tempColumns = [...tasks];
        const tempCards = { ...tempColumns[columnIndex].cards[cardIndex] };
        tempCards.done = tempCards.done === 1 ? 0 : 1;
        tempColumns[columnIndex].cards.splice(cardIndex, 1, tempCards);
        setTasks(tempColumns);
    };

    const handleUpdateCardFromModal = useCallback((updatedCard) => {
        setTasks(prevTasks =>
            prevTasks.map(column => {
                if (Number(column.id) === Number(updatedCard.task_column_id)) {
                    return {
                        ...column,
                        cards: column.cards.map(card =>
                            Number(card.id) === Number(updatedCard.id)
                                ? updatedCard
                                : card
                        )
                    };
                }
                return column;
            })
        );
        setCardToOpen(updatedCard);
    }, []);

    const redirectToCashParameters = () => {
        history.push(`/projects/${projectId}/teams/members`);
    };

    // Render
    return (
        <>
            <div className="row page-title-header">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <div className="page-header">
                        <h1>Tâches</h1>

                        <div className="search-wrapper">
                            <i className="bi bi-search search-icon"></i>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher par nom de tache"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button
                                className="clear-btn"
                                onClick={() => setSearch("")}
                                type="button"
                                >
                                <i className="bi bi-x clear-icon" />
                                </button>
                            )}
                        </div>   

                        <div className="d-flex buttons-space">
                            <button
                                className="asako-btn-primary-reverse"
                                onClick={() => history.push(`/projects/${projectId}/teams/members`)}
                            >
                                Voir membre
                            </button>
                            <button
                                className="asako-btn asako-btn-primary"
                                onClick={() => history.push(`/projects/${projectId}/orders`)}
                            >
                                <i className="bi bi-box-seam-fill btn-icon-spacer"></i> Voir les commandes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="task-container">
                {onInitLoad &&
                    <>
                        <TaskColumnLoader cardNumber={3} />
                        <TaskColumnLoader cardNumber={7} />
                        <TaskColumnLoader cardNumber={2} />
                        <TaskColumnLoader cardNumber={5} />
                    </>
                }

            {tasks.map((task, index) => {
                const lowerCaseSearch = search.trim().toLowerCase();
                const searchIsActive = lowerCaseSearch !== "";
                let filteredCards = task.cards; 
                
                if (searchIsActive) {                   
                    filteredCards = task.cards.filter(card =>
                        card.name && String(card.name).toLowerCase().includes(lowerCaseSearch)
                    );
                }

                if (searchIsActive && filteredCards.length === 0) {
                    return null; 
                }

                const filteredTask = {
                    ...task,
                    cards: filteredCards
                };
 
                return (
                    <TaskColumn
                        key={task.id}
                        columnIndex={index}
                        column={filteredTask}
                        checkCard={handleCheckCard}
                        moveCard={handleMoveCard}
                        moveColumn={handleMoveColumn}
                        updateColumnTitle={handleUpdateColumnTitle}
                        addNewCard={handleAddCard}
                        removeCard={handleRemoveCard}
                        updateCard={handleUpdateCard}
                        removed={handleRemoveColumn}
                    />
                );
            })
            .filter(Boolean)
            }              

                {showInput ?
                    <div className="add-column-task-input task-column">
                        <div className="header">
                            <Form onSubmit={handleSubmit}>
                                <Form.Control
                                    placeholder="Saisissez le titre de la colonne"
                                    value={titleForm}
                                    onChange={(event) => setTitleForm(event.target.value)}
                                />
                                <button className="asako-btn asako-btn-primary">Ajouter une liste</button>
                                <button type="button" className="asako-btn-icon asako-btn-secondary" onClick={handleToggleInputList}>
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            </Form>
                        </div>
                    </div>
                    :
                    <div className="add-column-task" onClick={handleToggleInputList}>
                        <span className="icon"><i className="bi bi-plus-lg"></i></span>
                        <span> Ajouter une liste</span>
                    </div>
                }
            </div>

            {/* InfoCardModal */}
            {cardToOpen && showInfoModal && (
                <InfoCardModal
                    card={cardToOpen}
                    showInfo={showInfoModal}
                    close={handleCloseModal}
                    update={handleUpdateCardFromModal}
                    fromOrderList={true}
                />
            )}
        </>
    );
};

export default TaskPage;