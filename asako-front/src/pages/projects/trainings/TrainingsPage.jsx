import React, { useEffect, useState, useCallback } from "react";
import { Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useHistory, useParams } from "react-router-dom";
import CreateTrainingModal from "components/trainings/CreateTrainingModal";
import TrainingsListPage from "pages/projects/trainings/TrainingsListPage";
import ModifyTrainingModal from "components/trainings/ModifyTrainingModal";
import teamService from "services/teamService";
import { toast } from "react-toastify";
import FormSelect from "components/FormSelect";
import CreateTypeModal from "components/trainings/CreateTypeModal";
import RemoveTypeModal from "components/trainings/RemoveTypeModal";
import "../../../assets/css/projects/trainings/training-list-page.scss";

const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const DEFAULT_LAST_PAGE = 1;

const TrainingsPage = () => {
    const [trainings, setTrainings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingTypes, setIsLoadingTypes] = useState(true);

    const [editModal, setEditModal] = useState({ show: false, training: null });
    const [trainingTypes, setTrainingTypes] = useState([]);
    const [showCreateTraining, setShowCreateTraining] = useState(false);
    const [editingTypeId, setEditingTypeId] = useState(null);
    const [editingTypeValue, setEditingTypeValue] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [typeToDelete, setTypeToDelete] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const { projectId } = useParams();
    const history = useHistory();

    const [page, setPage] = useState(DEFAULT_PAGE);
    const [pagination, setPagination] = useState({
        total: 0,
        per_page: DEFAULT_PER_PAGE,
        current_page: DEFAULT_PAGE,
        last_page: DEFAULT_LAST_PAGE,
    });

    const [filters, setFilters] = useState({
        nom: "",
        start_date: "",
        end_date: "",
        training_type_id: "",
        project_id: "",
    });

    const loadTypes = () => {
        setIsLoadingTypes(true);
        teamService
            .getAllTrainingTypes()
            .then((res) => setTrainingTypes(res.data || []))
            .finally(() => setIsLoadingTypes(false));
    };

    useEffect(() => {
        loadTypes();
    }, []);

    useEffect(() => {
        setFilters((prev) => ({ ...prev, project_id: projectId ?? "" }));
    }, [projectId]);

    const handleAddType = async (nom_type) => {
        await teamService.createTrainingType({ nom_type });
        toast.success("Type ajouté !");
        loadTypes();
    };

    const handleUpdateType = async (id) => {
        try {
            await teamService.updateTrainingType(id, { nom_type: editingTypeValue });
            toast.success("Type modifié !");
            setEditingTypeId(null);
            loadTypes();
            loadTrainings(page);
        } catch (e) {
            toast.error("Erreur lors de la modification du type.");
        }
    };

    const handleDeleteType = async (id) => {
        try {
            await teamService.deleteTrainingType(id);
            toast.success("Type supprimé !");
            loadTypes();
        } catch (error) {
            if (error.response?.status === 409) {
                toast.error(error.response.data.error);
            } else {
                toast.error("Erreur serveur lors de la suppression du type.");
            }
        }
    };

    const handleChangeFilter = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    useEffect(() => {
        teamService.getTrainingTypes().then((res) => setTrainingTypes(res.data || []));
    }, []);

    const loadTrainings = useCallback(
        (pageToLoad = DEFAULT_PAGE) => {
            setIsLoading(true);
            const finalFilters = { ...filters, project_id: projectId ?? "" };
            teamService
                .getTrainingsFiltered(finalFilters, pageToLoad, DEFAULT_PER_PAGE, projectId)
                .then((response) => {
                    setTrainings(response.data || []);
                    setPagination(
                        response.pagination || {
                            total: 0,
                            per_page: DEFAULT_PER_PAGE,
                            current_page: pageToLoad,
                            last_page: DEFAULT_LAST_PAGE,
                        },
                    );
                    setIsLoading(false);
                })
                .catch((err) => {
                    console.error("Erreur lors du chargement des formations:", err);
                })
                .finally(() => setIsLoading(false));
        },
        [filters, projectId],
    );

    const handleCreate = async (formData) => {
        const pid = parseInt(projectId, 10);
        if (!projectId || Number.isNaN(pid)) {
            toast.error("Projet invalide : impossible de créer la formation (project_id manquant).");
            return;
        }
        try {
            await teamService.createTraining({ ...formData, project_id: pid }, projectId);
            toast.success("Formation créée avec succès!");
            setPage(DEFAULT_PAGE);
            history.push(`/projects/${projectId}/trainings`);
            loadTrainings(DEFAULT_PAGE);
        } catch (error) {
            toast.error("Erreur lors de la création de la formation.");
        }
    };

    const handleDelete = async (training) => {
        try {
            await teamService.deleteTraining(training.id, projectId);
            toast.success("Formation supprimée avec succès !");
            loadTrainings(page);
        } catch {
            toast.error("Erreur lors de la suppression de la formation.");
        }
    };

    const handleUpdate = async (formData) => {
        const pid = parseInt(projectId, 10);
        try {
            await teamService.updateTraining(
                formData.id,
                { ...formData, project_id: !Number.isNaN(pid) ? pid : undefined },
                projectId,
            );
            toast.success("Formation modifiée avec succès !");
            setEditModal({ show: false, training: null });
            loadTrainings(page);
        } catch {
            toast.error("Erreur lors de la modification.");
        }
    };

    const resetFilters = () => {
        setFilters({
            nom: "",
            start_date: "",
            end_date: "",
            training_type_id: "",
            project_id: projectId ?? "",
        });
        setPage(DEFAULT_PAGE);
    };

    useEffect(() => {
        loadTrainings(page);
    }, [page, loadTrainings]);

    return (
        <>
            <>
                <div className="row page-title-header">
                    <div className="col-12">
                        <div className="page-header d-flex justify-content-between align-items-center">
                            <h1>Formation(s)</h1>
                            <i className="formation-count">Nombre de formation(s): {trainings.length}</i>
                        </div>
                    </div>
                </div>

                <div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <strong>Types de formation</strong>
                        <button className="btn-formation" onClick={() => setShowCreateModal(true)}>
                            + Ajouter un type
                        </button>
                    </div>
                    <div className="card-body">
                        <ul className="list-group">
                            {isLoadingTypes ? (
                                <li className="list-group-item text-center">
                                    <Spinner animation="border" size="sm" className="me-2" />
                                    Chargement des types de formation...
                                </li>
                            ) : trainingTypes.length === 0 ? (
                                <li className="list-group-item text-center text-muted">
                                    Aucun type de formation disponible.
                                </li>
                            ) : (
                                trainingTypes.map((type) => (
                                    <li key={type.id} className="list-group-item">
                                        <div className="d-flex justify-content-between align-items-center">
                                            {editingTypeId === type.id ? (
                                                <>
                                                    <input
                                                        type="text"
                                                        className="form-control me-3 type-edit-input"
                                                        value={editingTypeValue}
                                                        onChange={(e) => setEditingTypeValue(e.target.value)}
                                                    />
                                                    <div className="d-flex gap-2">
                                                        <OverlayTrigger
                                                            placement="top"
                                                            overlay={<Tooltip id="tooltip-confirm">Valider</Tooltip>}
                                                        >
                                                            <button
                                                                className="asako-btn-icon asako-btn-primary"
                                                                onClick={() => handleUpdateType(type.id)}
                                                            >
                                                                <i className="bi bi-check2-all"></i>
                                                            </button>
                                                        </OverlayTrigger>
                                                        <OverlayTrigger
                                                            placement="top"
                                                            overlay={<Tooltip id="tooltip-cancel">Annuler</Tooltip>}
                                                        >
                                                            <button
                                                                className="asako-btn-icon asako-btn-secondary"
                                                                onClick={() => setEditingTypeId(null)}
                                                            >
                                                                <i className="bi bi-x-lg"></i>
                                                            </button>
                                                        </OverlayTrigger>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <span>{type.nom_type}</span>
                                                    <div className="d-flex gap-2">
                                                        <OverlayTrigger
                                                            placement="top"
                                                            overlay={
                                                                <Tooltip id={`tooltip-edit-${type.id}`}>
                                                                    Modifier
                                                                </Tooltip>
                                                            }
                                                        >
                                                            <button
                                                                className="asako-btn-icon asako-btn-primary"
                                                                onClick={() => {
                                                                    setEditingTypeId(type.id);
                                                                    setEditingTypeValue(type.nom_type);
                                                                }}
                                                            >
                                                                <i className="bi bi-pencil-fill"></i>
                                                            </button>
                                                        </OverlayTrigger>
                                                        <OverlayTrigger
                                                            placement="top"
                                                            overlay={
                                                                <Tooltip id={`tooltip-delete-${type.id}`}>
                                                                    Supprimer
                                                                </Tooltip>
                                                            }
                                                        >
                                                            <button
                                                                className="asako-btn-icon asako-btn-danger"
                                                                onClick={() => {
                                                                    setTypeToDelete(type);
                                                                    setShowDeleteModal(true);
                                                                }}
                                                            >
                                                                <i className="bi bi-trash-fill"></i>
                                                            </button>
                                                        </OverlayTrigger>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                </div>

                <div className="card mb-4">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <strong>Filtrer les formations</strong>
                    </div>

                    <div className="card-body">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setPage(DEFAULT_PAGE);
                            }}
                        >
                            <div className="row g-3 align-items-end">
                                <div className="col-md-5">
                                    <label htmlFor="nom" className="form-label">
                                        Nom ou Description
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Rechercher par nom ou description"
                                        className="form-control"
                                        id="nom"
                                        name="nom"
                                        value={filters.nom}
                                        onChange={handleChangeFilter}
                                    />
                                </div>

                                <div className="col-md-5">
                                    <label htmlFor="training_type_id" className="form-label">
                                        Type
                                    </label>
                                    <FormSelect
                                        name="training_type_id"
                                        id="training_type_id"
                                        placeholder="Sélectionner un type"
                                        value={filters.training_type_id}
                                        error={null}
                                        options={trainingTypes.map((type) => ({
                                            label: type.nom_type,
                                            value: type.id,
                                        }))}
                                        handleChange={({ target: { name, value } }) =>
                                            setFilters((prev) => ({ ...prev, [name]: value }))
                                        }
                                    />
                                </div>

                                <div className="col-md-2">
                                    <button type="button" className="btn btn-secondary w-100" onClick={resetFilters}>
                                        Effacer les filtres
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                <TrainingsListPage
                    trainings={trainings}
                    onNewTraining={() => setShowCreateTraining(true)}
                    page={page}
                    setPage={setPage}
                    pagination={pagination}
                    onEdit={(training) => {
                        setEditModal({ show: true, training });
                    }}
                    onDelete={handleDelete}
                    isLoading={isLoading}
                />
            </>

            <CreateTrainingModal
                show={showCreateTraining}
                onClose={() => setShowCreateTraining(false)}
                onSave={handleCreate}
            />

            <ModifyTrainingModal
                show={editModal.show}
                onClose={() => setEditModal({ show: false, training: null })}
                onSave={handleUpdate}
                training={editModal.training || {}}
                trainingTypes={trainingTypes}
            />

            <CreateTypeModal show={showCreateModal} setShow={setShowCreateModal} onSave={handleAddType} />
            <RemoveTypeModal
                show={showDeleteModal}
                setShow={setShowDeleteModal}
                type={typeToDelete}
                onDelete={handleDeleteType}
            />
        </>
    );
};

export default TrainingsPage;
