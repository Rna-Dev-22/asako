import React, { useEffect, useState, useCallback, useMemo,} from "react";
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
    dueDateFilter: { 
        overdue: false,     
        dueToday: false,    
        dueThisWeek: false,  
        noDueDate: false   
    },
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

    const normalize = (d) => {
        const nd = new Date(d);
        nd.setHours(0, 0, 0, 0);
        return nd;
    };

    const filterCards = useCallback((cards) => {
        const { keyword, cardStatus, labels, responsibleIds, dueDateFilter} = filterCriteria;
        const isResponsibleFilterActive = responsibleIds.length > 0;
        const isDueDateFilterActive = Object.values(dueDateFilter).some(v => v);
        const today = normalize(new Date());
        today.setHours(0, 0, 0, 0);
        const oneWeekFromToday = normalize(new Date(today));
        oneWeekFromToday.setDate(today.getDate() + 7);

        const filtered = cards.filter(card => {

            const cardResponsibles = Array.isArray(card.responsibles) ? card.responsibles : []; 

            if (keyword && !card.name.toLowerCase().includes(keyword.toLowerCase())) {
                return false;
            }

            if (isResponsibleFilterActive) {

                const matchesResponsible = cardResponsibles.some(r => responsibleIds.includes(r.id));

                if (!matchesResponsible) {
                    return false;
                } 
            }

            if (cardStatus.markedAsComplete && !cardStatus.notMarkedAsComplete && card.done !== 1) return false;
            if (cardStatus.notMarkedAsComplete && !cardStatus.markedAsComplete && card.done !== 0) return false;
            
            if (isDueDateFilterActive) {

                if (card.done === 1) {
                    return false;
                }

                let cardDueDate = null;
               
                if (card.due_datetime) { 
                    let dateString = card.due_datetime.split("T")[0].split(" ")[0];
                    const potentialDate = new Date(dateString);

                    if (!isNaN(potentialDate.getTime())) {
                        cardDueDate = normalize(potentialDate);
                    }
                }
                
                let matchesDueDateFilter = false;

                if (dueDateFilter.noDueDate && !cardDueDate) {
                    matchesDueDateFilter = true;
                }

                if (cardDueDate) {

                    if (dueDateFilter.dueToday && cardDueDate.getTime() === today.getTime()) {
                        matchesDueDateFilter = true;
                    }

                    if (dueDateFilter.dueThisWeek && cardDueDate >= today && cardDueDate < oneWeekFromToday) {
                        matchesDueDateFilter = true;
                    }

                    if (dueDateFilter.overdue && cardDueDate < today) {
                        matchesDueDateFilter = true;
                    }
                }

                if (!matchesDueDateFilter) {
                    return false;
                }           
            }

            if (labels.length > 0) {
                const cardLabels = Array.isArray(card.labels) ? card.labels : [];
                if (!cardLabels.some(labelId => labels.includes(labelId))) return false;
            }
            return true;
        });
        return filtered;

    }, [filterCriteria]);

    const calculateActiveFilters = (criteria) => {
        let count = 0;

        if (criteria.responsibleIds && criteria.responsibleIds.length > 0) {
            count += criteria.responsibleIds.length;
        }

        if (criteria.cardStatus.markedAsComplete) count++;
        if (criteria.cardStatus.notMarkedAsComplete) count++;
        if (criteria.dueDateFilter.overdue) count++;
        if (criteria.dueDateFilter.dueToday) count++;
        if (criteria.dueDateFilter.dueThisWeek) count++;
        if (criteria.dueDateFilter.noDueDate) count++;

        return count;
    };

    const activeFilterCount = useMemo(() => calculateActiveFilters(filterCriteria), [filterCriteria]);

    return (
        <div className="task-page-wrapper">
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
                                    className="filter-btn ml-2 asako-btn asako-btn-primary"
                                    title="Filtres taches"
                                    onClick={() => setShowFilterSidebar(prev => !prev)}                              
                                >
                                    <i className="bi bi-funnel-fill mr-2"></i>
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

            <div className={`filter-sidebar ${showFilterSidebar ? 'open' : ''}`}>
                <div className="filter-sidebar-header">
                    <h5>Filtrer par ...</h5>
                    <button
                        className="btn-close-filter"
                        onClick={() => setShowFilterSidebar(false)}
                    >
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>
                <div className="filter-group">
                    <h4>
                        <i className="bi bi-people-fill me-2"></i>
                        Responsables :
                    </h4>
                    <div className="responsible-list-scroll"> 
                        {responsibles.map(r => (
                            <Form.Check
                                key={r.id}
                                type="checkbox"
                                className="mb-1"
                                label={`${r.first_name} ${r.last_name}`}
                                checked={filterCriteria.responsibleIds.includes(r.id)}
                                onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    let newResponsibleIds;

                                    if (isChecked) {
                                        newResponsibleIds = [...filterCriteria.responsibleIds, r.id];
                                    } else {
                                        newResponsibleIds = filterCriteria.responsibleIds.filter(
                                            (id) => id !== r.id
                                        );
                                    }
                                    
                                    handleUpdateFilter("responsibleIds", newResponsibleIds);
                                }}
                            />
                        ))}
                    </div>
                </div>
                
                <div className="filter-group">
                    <h4>Statut :</h4>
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

                <div className="filter-group">
                    <h4> Date d'Échéance : </h4>
                    <Form.Check
                        type="checkbox"
                        label={
                            <>
                                <i className="bi bi-calendar me-1"></i> Pas de date
                            </>
                        }
                        checked={filterCriteria.dueDateFilter.noDueDate}
                        onChange={(e) =>
                            handleUpdateFilter("dueDateFilter", {
                                ...filterCriteria.dueDateFilter,
                                noDueDate: e.target.checked
                            })
                        }
                    />
                    <Form.Check
                        type="checkbox"
                        label={
                            <>
                                <i className="bi bi-clock-history me-1 text-danger"></i> En retard
                            </>
                        }
                        checked={filterCriteria.dueDateFilter.overdue}
                        onChange={(e) =>
                            handleUpdateFilter("dueDateFilter", {
                                ...filterCriteria.dueDateFilter,
                                overdue: e.target.checked
                            })
                        }
                    />
                    <Form.Check
                        type="checkbox"
                        label={
                            <>
                                <i className="bi bi-clock me-1 text-warning"></i> Échéance aujourd'hui
                            </>
                        }
                        checked={filterCriteria.dueDateFilter.dueToday}
                        onChange={(e) =>
                            handleUpdateFilter("dueDateFilter", {
                                ...filterCriteria.dueDateFilter,
                                dueToday: e.target.checked
                            })
                        }
                    />
                    <Form.Check
                        type="checkbox"
                        label={
                            <>
                                <i className="bi bi-clock me-1 text-success"></i> Échéance cette semaine
                            </>
                        }
                        checked={filterCriteria.dueDateFilter.dueThisWeek}
                        onChange={(e) =>
                            handleUpdateFilter("dueDateFilter", {
                                ...filterCriteria.dueDateFilter,
                                dueThisWeek: e.target.checked
                            })
                        }
                    />

                </div>
                <hr />
                {activeFilterCount > 0 ? (
                    <button
                        className="btn btn-sm btn-outline-danger w-100 mt-2"
                        onClick={() => setFilterCriteria(initialFilterCriteria)}
                    >
                        <i className="bi bi-trash me-2"></i> Effacer {activeFilterCount} filtre(s)
                    </button>
                ) : (
                    <p className="text-muted text-center small mt-2">Aucun filtre actif.</p>
                )}
            </div>

            {cardToOpen && showInfoModal && (
                <InfoCardModal
                    card={cardToOpen}
                    showInfo={showInfoModal}
                    close={handleCloseModal}
                    update={handleUpdateCardFromModal}
                    fromOrderList={true}
                />
            )}
        </div>
    );
};

export default TaskPage;