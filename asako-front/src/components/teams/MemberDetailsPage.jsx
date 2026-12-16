import React, { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import teamService from "services/teamService";
import taskService from "services/taskService";
import { Spinner, Alert, Card, Tabs, Tab, Badge, Image, Table, Pagination, Form } from "react-bootstrap";
import "../../assets/css/teams/members-list.scss";
import { useHistory } from "react-router-dom/cjs/react-router-dom.min";
import { formatDateTime, formatFrenchDate } from "utils/DateFormatter";
import { stripHtml } from "utils/stripHtml";

// ========================================
// FILTRES PAR DÉFAUT
// ========================================
const initialFilterCriteria = {
    keyword: "",
    year: "",
    month: "",
    status: {
        done: false,
        notDone: false,
    },
    dueDateFilter: {
        overdue: false,
        dueToday: false,
        dueThisWeek: false,
        noDueDate: false,
    },
};

// ========================================
// COMPOSANT ONGLET HISTORIQUE DES TÂCHES
// ========================================
// Construit les paramètres d'API à partir des filtres et de la page
const buildFilterParams = (criteria, page) => {
    const params = {
        page: page,
        per_page: 10,
    };

    if (criteria.year) params.year = criteria.year;
    if (criteria.month) params.month = criteria.month;

    if (criteria.status.done && !criteria.status.notDone) {
        params.status = "done";
    } else if (criteria.status.notDone && !criteria.status.done) {
        params.status = "not_done";
    }

    if (criteria.dueDateFilter.overdue) params.is_late = "true";
    if (criteria.dueDateFilter.dueToday) params.due_today = "true";
    if (criteria.dueDateFilter.dueThisWeek) params.due_this_week = "true";
    if (criteria.dueDateFilter.noDueDate) params.has_no_due_date = "true";

    return params;
};

const TaskHistoryTab = ({ projectId, memberId }) => {
    const [tasks, setTasks] = useState({
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        total_points_period: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [filterCriteria, setFilterCriteria] = useState(initialFilterCriteria);
    const [showFilterSidebar, setShowFilterSidebar] = useState(false);

    const isMountedRef = useRef(true);

    const fetchTaskHistory = useCallback(async () => {
        if (!isMountedRef.current) return;
        setLoading(true);
        setError("");

        try {
            const params = buildFilterParams(filterCriteria, page);

            const response = await taskService.getMemberTaskHistory(projectId, memberId, params);

            if (isMountedRef.current) {
                setTasks({
                    data: response.data || [],
                    current_page: response.current_page || 1,
                    last_page: response.last_page || 1,
                    total: response.total || 0,
                    total_points_period: response.total_points_period || 0,
                });
            }
        } catch (err) {
            console.error("Erreur API des tâches:", err);
            if (isMountedRef.current) {
                setError("Impossible de charger l'historique des tâches.");
            }
        } finally {
            if (isMountedRef.current) {
                setLoading(false);
            }
        }
    }, [filterCriteria, memberId, page, projectId]);

    useEffect(() => {
        isMountedRef.current = true;
        fetchTaskHistory();

        return () => {
            isMountedRef.current = false;
        };
    }, [fetchTaskHistory]);

    const handleUpdateFilter = (key, value) => {
        setFilterCriteria((prev) => ({ ...prev, [key]: value }));
        setPage(1);
    };

    const handleClearFilters = () => {
        setFilterCriteria(initialFilterCriteria);
        setPage(1);
    };

    const calculateActiveFilters = (criteria) => {
        let count = 0;
        if (criteria.year) count++;
        if (criteria.month) count++;
        if (criteria.status.done) count++;
        if (criteria.status.notDone) count++;
        if (criteria.dueDateFilter.overdue) count++;
        if (criteria.dueDateFilter.dueToday) count++;
        if (criteria.dueDateFilter.dueThisWeek) count++;
        if (criteria.dueDateFilter.noDueDate) count++;
        return count;
    };

    const activeFilterCount = useMemo(() => calculateActiveFilters(filterCriteria), [filterCriteria]);

    const filteredTasks = useMemo(() => {
        if (!filterCriteria.keyword) return tasks.data;

        return tasks.data.filter((task) => task.task_name.toLowerCase().includes(filterCriteria.keyword.toLowerCase()));
    }, [tasks.data, filterCriteria.keyword]);

    const renderPagination = () => {
        const totalPages = tasks.last_page || 1;
        const currentPage = tasks.current_page || 1;

        if (totalPages <= 1) return null;

        let items = [];
        for (let number = 1; number <= totalPages; number++) {
            items.push(
                <Pagination.Item key={number} active={number === currentPage} onClick={() => setPage(number)}>
                    {number}
                </Pagination.Item>,
            );
        }
        return <Pagination className="justify-content-center mt-3">{items}</Pagination>;
    };

    const getStatusBadge = (done) => {
        return done ? (
            <Badge bg="success">Terminée</Badge>
        ) : (
            <Badge bg="warning" text="dark">
                {" "}
                En cours{" "}
            </Badge>
        );
    };

    return (
        <div className="task-history-wrapper">
            <div className={`task-history-content ${showFilterSidebar ? "shifted" : ""}`}>
                {/* En-tête avec recherche et filtres */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div className="search-and-filter-wrapper d-flex align-items-center flex-grow-1">
                        <div className="search-wrapper me-2 mr-3 flex-grow-1">
                            <i className="bi bi-search search-icon"></i>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Rechercher une tâche"
                                value={filterCriteria.keyword}
                                onChange={(e) => handleUpdateFilter("keyword", e.target.value)}
                            />
                            {filterCriteria.keyword && (
                                <button className="clear-btn" onClick={() => handleUpdateFilter("keyword", "")}>
                                    <i className="bi bi-x" />
                                </button>
                            )}
                        </div>
                        <button
                            className="filter-btn asako-btn asako-btn-primary"
                            title="Filtres tâches"
                            onClick={() => setShowFilterSidebar((prev) => !prev)}
                        >
                            <i className="bi bi-funnel-fill"></i>
                            {activeFilterCount > 0 && (
                                <Badge pill bg="danger" className="ms-1">
                                    {activeFilterCount}
                                </Badge>
                            )}
                        </button>
                    </div>
                </div>

                {/* Résumé */}
                <div className="mb-3 d-flex justify-content-between align-items-center">
                    <div>
                        <strong>Total de tâches : </strong>
                        {tasks.total}
                    </div>
                    <div>
                        <strong> Total points : </strong>
                        {tasks.total_points_period || 0}
                    </div>
                </div>

                {/* Affichage des données */}
                {loading ? (
                    <div className="d-flex justify-content-center mt-3">
                        <Spinner animation="border" role="status" />
                    </div>
                ) : error ? (
                    <Alert variant="danger" className="mt-3">
                        {error}
                    </Alert>
                ) : filteredTasks.length > 0 ? (
                    <>
                        <Table striped bordered hover responsive size="sm">
                            <thead className="table-primary">
                                <tr>
                                    <th>Tâche</th>
                                    <th>Colonne</th>
                                    <th>Points</th>
                                    <th className="text-right">Date d'assignation</th>
                                    <th className="text-right">Échéance</th>
                                    <th className="text-center">Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTasks.map((task, index) => (
                                    <tr key={task.task_card_id + "-" + index}>
                                        <td>
                                            <strong>{task.task_name}</strong>
                                            {task.task_description && (
                                                <div className="text-muted small mt-1">
                                                    {stripHtml(task.task_description).substring(0, 100)}
                                                    {stripHtml(task.task_description).length > 100 ? "..." : ""}
                                                </div>
                                            )}
                                        </td>
                                        <td>{task.column_title}</td>
                                        <td>
                                            <Badge bg="secondary">{task.point || "0"}</Badge>
                                        </td>
                                        <td>
                                            {task.assigned_at
                                                ? formatDateTime(task.assigned_at)
                                                : "Pas de date d'assignation"}
                                        </td>
                                        <td>
                                            {task.due_datetime
                                                ? formatDateTime(task.due_datetime)
                                                : "Pas de date d'échéance"}
                                        </td>
                                        <td className="text-center">{getStatusBadge(task.done)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        {renderPagination()}
                    </>
                ) : (
                    <Alert variant="info" className="mt-3 text-center">
                        Aucune tâche trouvée pour cette période.
                    </Alert>
                )}
            </div>

            {/* Sidebar de filtrage */}
            <div className={`filter-sidebar ${showFilterSidebar ? "open" : ""}`}>
                <div className="filter-sidebar-header">
                    <h5>Filtrer par ...</h5>
                    <button className="btn-close-filter" onClick={() => setShowFilterSidebar(false)}>
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>

                {/* Filtres Période */}
                <div className="filter-group">
                    <h4>Période d'assignation:</h4>
                    <Form.Group className="mb-2">
                        <Form.Label className="small">Année</Form.Label>
                        <Form.Select
                            size="sm"
                            value={filterCriteria.year}
                            onChange={(e) => handleUpdateFilter("year", e.target.value)}
                        >
                            <option value="">Toutes</option>
                            {[...Array(5).keys()].map((i) => {
                                const year = new Date().getFullYear() - i;
                                return (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                );
                            })}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-2">
                        <Form.Label className="small">Mois</Form.Label>
                        <Form.Select
                            size="sm"
                            value={filterCriteria.month}
                            onChange={(e) => handleUpdateFilter("month", e.target.value)}
                        >
                            <option value="">Tous</option>
                            {Array.from({ length: 12 }, (_, i) => {
                                const month = (i + 1).toString().padStart(2, "0");
                                return (
                                    <option key={month} value={month}>
                                        {new Date(0, i).toLocaleString("fr-FR", { month: "long" })}
                                    </option>
                                );
                            })}
                        </Form.Select>
                    </Form.Group>
                </div>

                {/* Filtres Statut */}
                <div className="filter-group">
                    <h4>Statut :</h4>
                    <Form.Check
                        type="checkbox"
                        label="Terminée"
                        checked={filterCriteria.status.done}
                        onChange={(e) =>
                            handleUpdateFilter("status", {
                                ...filterCriteria.status,
                                done: e.target.checked,
                            })
                        }
                    />
                    <Form.Check
                        type="checkbox"
                        label="Non terminée"
                        checked={filterCriteria.status.notDone}
                        onChange={(e) =>
                            handleUpdateFilter("status", {
                                ...filterCriteria.status,
                                notDone: e.target.checked,
                            })
                        }
                    />
                </div>

                {/* Filtres Échéance */}
                <div className="filter-group">
                    <h4>Date d'Échéance :</h4>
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
                                noDueDate: e.target.checked,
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
                                overdue: e.target.checked,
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
                                dueToday: e.target.checked,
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
                                dueThisWeek: e.target.checked,
                            })
                        }
                    />
                </div>

                <hr />
                {activeFilterCount > 0 ? (
                    <button className="btn btn-sm btn-outline-danger w-100 mt-2" onClick={handleClearFilters}>
                        <i className="bi bi-trash me-2"></i> Effacer {activeFilterCount} filtre(s)
                    </button>
                ) : (
                    <p className="text-muted text-center small mt-2">Aucun filtre actif.</p>
                )}
            </div>
        </div>
    );
};

// ========================================
// COMPOSANT PRINCIPAL
// ========================================
const MemberProfilePage = () => {
    const { projectId, memberId } = useParams();
    const [member, setMember] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const history = useHistory();

    useEffect(() => {
        const fetchMember = async () => {
            try {
                const data = await teamService.getMemberById(projectId, memberId);
                if (!data) {
                    setError("Membre non trouvé.");
                } else {
                    setMember(Array.isArray(data) ? data[0] : data);
                }
            } catch (err) {
                console.error("Erreur API:", err);
                setError("Impossible de charger les informations.");
            } finally {
                setLoading(false);
            }
        };

        fetchMember();
    }, [projectId, memberId]);

    if (loading) {
        return (
            <div className="d-flex justify-content-center mt-5">
                <Spinner animation="border" role="status"></Spinner>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="danger" className="mt-4 text-center">
                {error}
            </Alert>
        );
    }

    if (!member) {
        return (
            <Alert variant="warning" className="mt-4 text-center">
                Aucun membre trouvé.
            </Alert>
        );
    }

    return (
        <div className="container-fluid">
            <div className="d-flex justify-content-end mb-3">
                <button
                    type="submit"
                    className="asako-btn-primary asako-btn"
                    onClick={() => history.push(`/projects/${projectId}/teams/members`)}
                >
                    <i className="bi bi-arrow-left"></i> Tous les membres
                </button>
            </div>
            <Card className="shadow-lg border-0 rounded-4">
                <Card.Header className="bg-primary text-white text-center p-4">
                    {member.avatar ? (
                        <Image src={member.avatar} roundedCircle className="member-avatar-img-lg" alt="Avatar" />
                    ) : (
                        <div className="member-avatar-fallback-lg">
                            {member.first_name ? member.first_name.charAt(0).toUpperCase() : "M"}
                        </div>
                    )}

                    <h3 className="mb-0">
                        {member.first_name} {member.last_name}
                    </h3>

                    {member.profil?.name && (
                        <Badge bg="dark" className="ms-2 mt-2">
                            {member.profil.name}
                        </Badge>
                    )}
                </Card.Header>

                <Card.Body>
                    <Tabs defaultActiveKey="infos" className="mb-3" justify>
                        <Tab eventKey="infos" title="Informations">
                            <ul className="list-group list-group-flush">
                                <li className="list-group-item">Email : {member.mail}</li>
                                <li className="list-group-item">Téléphone : {member.contact?.phone || "—"}</li>
                                <li className="list-group-item">
                                    {member?.start_date && (
                                        <p className="start-date">
                                            Date de début: {formatFrenchDate(member.start_date)}
                                        </p>
                                    )}
                                </li>
                            </ul>
                        </Tab>

                        <Tab eventKey="social" title="Réseaux">
                            <p>
                                <strong>Facebook :</strong> {member.contact?.facebook_username || "—"}
                            </p>
                            {member.contact?.facebook_link && (
                                <a href={member.contact.facebook_link} target="_blank" rel="noopener noreferrer">
                                    Voir le profil Facebook
                                </a>
                            )}
                        </Tab>

                        <Tab eventKey="roles" title="Rôles">
                            {member.roles?.length ? (
                                member.roles.map((r, i) => (
                                    <Badge bg="secondary" className="me-2" key={i}>
                                        {r}
                                    </Badge>
                                ))
                            ) : (
                                <p>Aucun rôle attribué.</p>
                            )}
                        </Tab>

                        {/* ONGLET HISTORIQUE DES TÂCHES */}
                        <Tab eventKey="tasks" title="Tâches">
                            <TaskHistoryTab projectId={projectId} memberId={memberId} />
                        </Tab>
                    </Tabs>
                </Card.Body>
            </Card>
        </div>
    );
};

export default MemberProfilePage;
