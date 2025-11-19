import React, { useEffect, useState, useCallback } from "react";
import TaskColumn from "components/projects/teams/tasks/TaskColumn";
import { Form } from "react-bootstrap";
import taskService from "services/taskService";
import teamService from "services/teamService"; 
import { useParams, useLocation, useHistory } from "react-router-dom";
import { useTask } from "contexts/TaskContext.jsx";
import TaskColumnLoader from "components/projects/teams/tasks/TaskColumnLoader";
import InfoCardModal from "components/projects/teams/tasks/InfoCardModal";
import "../../../assets/css/projects/teams/task-page.scss";

const initialFilterCriteria = {
    keyword: "",
    members: [],
    cardStatus: {
        markedAsComplete: false,
        notMarkedAsComplete: false,
    },
    responsibleIds: [],
    dueDate: null,
    labels: [],
};

const TaskPage = () => {
    const { projectId } = useParams();
    const location = useLocation();
    const history = useHistory();
    const { setColumns } = useTask();
    const [tasks, setTasks] = useState([]);
    const [showInput, setShowInput] = useState(false);
    const [titleForm, setTitleForm] = useState("");
   const [onInitLoad, setOnInitLoad] = useState(true);
    const [cardToOpen, setCardToOpen] = useState(null);
    const [showInfoModal, setShowInfoModal] = useState(false);
    const [search, setSearch] = useState("");
    const [columns, setLocalColumns] = useState([]);
    const [responsibles, setResponsibles] = useState([]);
    const [filterCriteria, setFilterCriteria] = useState(initialFilterCriteria);
    const [showFilterSidebar, setShowFilterSidebar] = useState(false); 


    const handleToggleInputList = () => setShowInput(!showInput);
    const handleUpdateFilter = (key, value) => {
        setFilterCriteria(prev => ({ ...prev, [key]: value }));
    };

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
            .then(result => {
                if (result.length > 0 && (result[0].cards || result[0].taskCards) && (result[0].cards || result[0].taskCards).length > 0) {
                    const card = (result[0].cards || result[0].taskCards)[0];
                }            
                setTasks(result);
            })
            .catch(error => console.error(error))
            .finally(() => setOnInitLoad(false));
    }, [projectId]);

    useEffect(() => {
        const fetchColumns = async () => {
            try {
                const rawCols = await taskService.getTaskColumnByProject(projectId);

                if (rawCols.length > 0) {
                    const firstColumn = rawCols[0];
                    const cards = firstColumn.task_cards || firstColumn.taskCards;
                }
                const cols = rawCols.map(col => ({
                    ...col,
                    taskCards: col.task_cards || col.taskCards || [],
                }));
                setLocalColumns(cols);
                setColumns(cols);
            } catch (error) {
                console.error("Erreur récupération colonnes :", error);
            }
        };
        fetchColumns();
    }, [projectId, setColumns]);

    useEffect(() => {
        const fetchResponsibles = async () => {
            try {
                const members = await teamService.getMembersByProjectId(projectId);
                setResponsibles(members);
            } catch (error) {
                console.error("Erreur chargement responsables :", error);
            }
        };
        fetchResponsibles();
    }, [projectId]);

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

    const filterCards = useCallback((cards) => {
        const { keyword, cardStatus, labels, responsibleIds } = filterCriteria;
        const isResponsibleFilterActive = responsibleIds.length > 0;

        const filtered = cards.filter(card => {

            const cardResponsibles = Array.isArray(card.responsibles) ? card.responsibles : []; 
            const cardResponsiblesIds = cardResponsibles.map(r => r.id);

            if (keyword && !card.name.toLowerCase().includes(keyword.toLowerCase())) {
                return false;
            }

            if (isResponsibleFilterActive) {

                const matchesResponsible = cardResponsibles.some(r => responsibleIds.includes(r.id));

                if (!matchesResponsible) {
                    console.log(`❌ Carte: ${card.id} (${card.name}) | Responsables de la carte: ${cardResponsiblesIds} | Rejetée par filtre Responsable.`);
                    return false;
                } else {
                    console.log(`✅ Carte: ${card.id} (${card.name}) | Responsables de la carte: ${cardResponsiblesIds} | Acceptée par filtre Responsable.`);
                }
            }

            if (cardStatus.markedAsComplete && !cardStatus.notMarkedAsComplete && card.done !== 1) return false;
            if (cardStatus.notMarkedAsComplete && !cardStatus.markedAsComplete && card.done !== 0) return false;

            if (labels.length > 0) {
                const cardLabels = Array.isArray(card.labels) ? card.labels : [];
                if (!cardLabels.some(labelId => labels.includes(labelId))) return false;
            }

            return true;
        });
        return filtered;

    }, [filterCriteria]);

    return (
        <div className="task-page-wrapper">
            <div className={`filter-sidebar ${showFilterSidebar ? 'open' : ''}`}>
                <div className="filter-sidebar-header">
                    <h3>Filtrer par...</h3>
                    <button
                        className="btn-close-filter"
                        onClick={() => setShowFilterSidebar(false)}
                    >
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
                <hr />
                <div className="filter-group">
                    <h5>Responsables :</h5>
                    <select
                        multiple
                        className="form-select form-select-sm"
                        value={filterCriteria.responsibleIds}
                        onChange={(e) => {
                            const selected = Array.from(e.target.selectedOptions, opt => Number(opt.value));                          
                            handleUpdateFilter("responsibleIds", selected);
                        }}
                    >
                        {responsibles.map(r => (
                            <option key={r.id} value={r.id}>
                                {r.first_name} {r.last_name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="filter-group">
                    <h5>Statut :</h5>
                    <Form.Check
                        type="checkbox"
                        label="Terminée"
                        checked={filterCriteria.cardStatus.markedAsComplete}
                        onChange={(e) =>
                            handleUpdateFilter("cardStatus", {
                                ...filterCriteria.cardStatus,
                                markedAsComplete: e.target.checked
                            })
                        }
                    />
                    <Form.Check
                        type="checkbox"
                        label="Non terminée"
                        checked={filterCriteria.cardStatus.notMarkedAsComplete}
                        onChange={(e) =>
                            handleUpdateFilter("cardStatus", {
                                ...filterCriteria.cardStatus,
                                notMarkedAsComplete: e.target.checked
                            })
                        }
                    />
                </div>
                <hr />
                <button
                    className="btn btn-sm btn-link text-danger"
                    onClick={() => setFilterCriteria(initialFilterCriteria)}
                >
                    Effacer les filtres
                </button>
            </div>

            <div className={`task-main-content ${showFilterSidebar ? 'shifted' : ''}`}>
                <div className="row page-title-header">
                    <div className="col-12 d-flex justify-content-between align-items-center">
                        <div className="page-header">
                            <h1>Tâches</h1>
                            <div className="search-and-filter-wrapper d-flex align-items-center">
                                <div className="search-wrapper me-2">
                                    <i className="bi bi-search search-icon"></i>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Rechercher une tâche"
                                        value={filterCriteria.keyword}
                                        onChange={(e) => handleUpdateFilter("keyword", e.target.value)}
                                    />
                                    {filterCriteria.keyword && (
                                        <button
                                            className="clear-btn"
                                            onClick={() => handleUpdateFilter("keyword", "")}
                                        >
                                            <i className="bi bi-x" />
                                        </button>
                                    )}
                                </div>
                                <button
                                    className="btn btn-outline-secondary"
                                    onClick={() => setShowFilterSidebar(true)}
                                >
                                    <i className="bi bi-funnel"></i> Filter
                                </button>
                            </div>

                            <div className="d-flex buttons-space">
                                <button
                                    className="asako-btn-primary-reverse"
                                    onClick={() => history.push(`/projects/${projectId}/teams/members`)}
                                >
                                    Voir membres
                                </button>

                                <button
                                    className="asako-btn asako-btn-primary"
                                    onClick={() => history.push(`/projects/${projectId}/orders`)}
                                >
                                    <i className="bi bi-box-seam-fill btn-icon-spacer"></i> Voir commandes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="task-container">
                    {onInitLoad ? (
                        <>
                            <TaskColumnLoader cardNumber={3} />
                            <TaskColumnLoader cardNumber={5} />
                            <TaskColumnLoader cardNumber={2} />
                        </>
                    ) : (
                        tasks.map((column, index) => {
                            const filteredCards = filterCards(column.taskCards || column.cards || []);
                            return (
                                <TaskColumn
                                    key={column.id}
                                    columnIndex={index}
                                    column={{ ...column, cards: filteredCards }} 
                                />
                            );
                        })
                    )}

                    {showInput ? (
                        <div className="add-column-task-input task-column">
                            <div className="header">
                                <Form onSubmit={handleSubmit}>
                                    <Form.Control
                                        placeholder="Titre de la colonne"
                                        value={titleForm}
                                        onChange={(e) => setTitleForm(e.target.value)}
                                    />
                                    <button className="asako-btn asako-btn-primary">Ajouter</button>
                                    <button
                                        type="button"
                                        className="asako-btn-icon asako-btn-secondary"
                                        onClick={handleToggleInputList}
                                    >
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                </Form>
                            </div>
                        </div>
                    ) : (
                        <div className="add-column-task" onClick={handleToggleInputList}>
                            <span className="icon"><i className="bi bi-plus-lg"></i></span>
                            <span> Ajouter une liste</span>
                        </div>
                    )}
                </div>
            </div>

            {cardToOpen && showInfoModal && (
                <InfoCardModal
                    card={cardToOpen}
                    showInfo={showInfoModal}
                    close={handleCloseModal}
                    update={(updated) => setCardToOpen(updated)}
                    fromOrderList
                />
            )}
        </div>
    );
};

export default TaskPage;