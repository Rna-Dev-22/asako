import React from "react";
import { Form } from "react-bootstrap";
import "assets/css/projects/teams/TaskFilter.scss";

const TaskFilterPanel = ({
    showFilterPanel,
    responsiblesTotal,
    responsibleMembers,
    filterResponsibleId,
    setFilterResponsibleId,
    filterColumnId,
    setFilterColumnId,
    setPage,
    setFilterEndDate,
    filterMinPoints,
    setFilterMinPoints,
}) => {
    const uniqueColumns = Array.from(new Set(responsibleMembers.map((m) => m.task_column_id)))
        .map((columnId) => responsibleMembers.find((m) => m.task_column_id === columnId))
        .filter((column) => column);

    if (!showFilterPanel) {
        return null;
    }

    const handleResetFilters = () => {
        setFilterResponsibleId("");
        setFilterColumnId("");
        setFilterMinPoints("");
        setPage(1);
    };

    return (
        <div className="filter-panel">
            <h5> Filtrer les Assignations </h5>
            <div className="row g-3">
                <div className="col-md-4">
                    <label htmlFor="filter-responsible" className="form-label">
                        <span role="img" aria-label="Responsable">
                            👤
                        </span>{" "}
                        Responsable
                    </label>
                    <Form.Select
                        id="filter-responsible"
                        value={filterResponsibleId}
                        onChange={(e) => {
                            setFilterResponsibleId(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Tous</option>
                        {responsiblesTotal.map((r) => (
                            <option key={r.user_id} value={r.user_id}>
                                {r.first_name}
                            </option>
                        ))}
                    </Form.Select>
                </div>

                <div className="col-md-4">
                    <label htmlFor="filter-column" className="form-label">
                        Colonne
                    </label>
                    <Form.Select
                        id="filter-column"
                        value={filterColumnId}
                        onChange={(e) => {
                            setFilterColumnId(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Toutes</option>
                        {uniqueColumns.map((column) => (
                            <option key={column.task_column_id} value={column.task_column_id}>
                                {column.column_title}
                            </option>
                        ))}
                    </Form.Select>
                </div>

                <div className="col-md-4">
                    <label htmlFor="filter-min-points" className="form-label">
                        <span role="img" aria-label="Trophée">
                            🏆
                        </span>{" "}
                        Points Min.
                    </label>
                    <Form.Control
                        id="filter-min-points"
                        type="number"
                        placeholder="Min."
                        min="0"
                        value={filterMinPoints}
                        onChange={(e) => {
                            setFilterMinPoints(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
            </div>

            <div className="filter-actions">
                <button className="asako-btn asako-btn-primary" onClick={handleResetFilters}>
                    Réinitialiser les Filtres
                </button>
            </div>
        </div>
    );
};

export default TaskFilterPanel;
