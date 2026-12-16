import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import "../../../assets/css/projects/cashing/parametreRemuneration.scss";
import dashboardService from "services/dashboardService";
import cashingService from "services/cashingService";
import { Card, Tabs, Tab } from "react-bootstrap";
import { formatMGA } from "utils/NumberFormatter";
import DeleteProjectById from "components/projects/projectbyId/DeleteProject";
import AddProjectId from "components/projects/projectbyId/AddProjectId";
import CatalogueForm from "components/projects/Catalogue";
import ModifyProjectModal from "components/admin/ModifyProjectModal";
import ProjectLoader from "components/admin/ProjectLoader";
import CashMovementParameterPage from "../cashing/CashMovementParameterPage";

const ParametreRemuneration = () => {
    const { projectId } = useParams();
    const [projectName, setProjectName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [remunerationTypeId, setRemunerationTypeId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [filteredProject, setFilteredProject] = useState({});
    const [thisproject, setthisproject] = useState({});
    const [projectInformation, setProjectInformation] = useState({
        membersnumber: 0,
        ordersnumber: 0,
        totalcaissing: 0,
    });

    useEffect(() => {
        if (projectId) {
            setLoading(true);
            setError("");
            Promise.all([
                projectService.getProjectById(projectId),
                projectService.getRemunerationType(projectId),
                dashboardService.getNbOrderInProject(projectId),
                dashboardService.getNbMemberInProject(projectId),
                cashingService.getProjectFlow(projectId),
                projectService.getClientConnectedProject(),
            ])
                .then(([project, remunerationType, ordersResult, membersResult, cashingResult, result]) => {
                    setProjectName(project.name);

                    setRemunerationTypeId(
                        remunerationType && remunerationType.remuneration_type_id !== undefined
                            ? Number(remunerationType.remuneration_type_id)
                            : null,
                    );

                    setProjectInformation({
                        membersnumber: membersResult,
                        ordersnumber: ordersResult,
                        totalcaissing: cashingResult?.total_profit ?? 0,
                    });

                    const projectFromList = result.projects.find((p) => p.id === Number(projectId)) || {};
                    const completeProjectData = {
                        ...projectFromList,
                        ...project,
                    };

                    setFilteredProject(completeProjectData);
                    setthisproject(completeProjectData);
                })
                .catch((e) => {
                    console.error(e);
                    setError("Erreur lors de la récupération du projet ou du type de rémunération.");
                })
                .finally(() => setLoading(false));
        } else {
            setError("Aucun projet sélectionné.");
            setLoading(false);
        }
    }, [projectId]);

    const handleChange = async (typeId) => {
        if (Number(remunerationTypeId) === Number(typeId)) return;
        setSaving(true);
        setError("");
        try {
            await projectService.updateRemunerationType(projectId, typeId);
            setRemunerationTypeId(Number(typeId));
            notifyService.success("Type de rémunération mis à jour avec succès");
        } catch (e) {
            setError("Erreur lors de la modification du type de rémunération.");
        }
        setSaving(false);
    };

    const updateProject = (updatedProject) => {
        setthisproject((prev) => ({ ...prev, ...updatedProject }));
        setFilteredProject((prev) => ({ ...prev, ...updatedProject }));
    };

    // --- RENDU DES INFORMATIONS CLÉS DU PROJET ---
    const renderProjectStats = () => (
        <div className="rounded p-0 mb-3">
            <div className="row text-right">
                <div className="col-md-4 mb-4 mb-md-0">
                    <div className="bg-white p-3 border rounded shadow-sm">
                        <h5 className="mb-2">Nombre de personnes dans l'équipe</h5>
                        <p className="fw-bold mb-0 text-end text-purple">{projectInformation.membersnumber}</p>
                    </div>
                </div>

                <div className="col-md-4 mb-4 mb-md-0">
                    <div className="bg-white p-3 border rounded shadow-sm">
                        <h5 className="mb-2">Nombre de commandes</h5>
                        <p className="fw-bold mb-0 text-end text-purple">{projectInformation.ordersnumber}</p>
                    </div>
                </div>

                <div className="col-md-4 mb-4 mb-md-0">
                    <div className="bg-white p-3 border rounded shadow-sm">
                        <h5 className="mb-2">Caisse total (en Ar)</h5>
                        <p className="fw-bold mb-0 text-end text-purple">
                            {formatMGA(projectInformation.totalcaissing)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );

    // --- RENDU DU CONTENU DE L'ONGLET PROJET ---
    const renderProjectTab = () => (
        <>
            <div className="bg-white rounded shadow-sm p-4 mb-3">
                {loading ? (
                    <ProjectLoader />
                ) : (
                    <div className="project">
                        <Card.Header>
                            <div className="d-flex justify-content-between align-items-center">
                                <h4 className="mb-0 text-truncate style={{flexGrow: 1, minWidth">
                                    <span>Nom :</span>{" "}
                                    <span className="text-purple-valeur">{filteredProject.name}</span>
                                </h4>
                                {Object.keys(thisproject).length > 0 && (
                                    <ModifyProjectModal data={thisproject} update={updateProject} />
                                )}
                            </div>
                        </Card.Header>
                        <Card.Body>
                            <h6>
                                Type de projet :{" "}
                                <span className="text-purple-valeur">
                                    {filteredProject.project_type || "Non renseigné"}
                                </span>
                            </h6>
                            <h6 className="mt-3">
                                NIF :{" "}
                                <span className="text-purple-normal">{filteredProject.nif || "Non renseigné"}</span>
                            </h6>
                            <h6>
                                STAT :{" "}
                                <span className="text-purple-normal">{filteredProject.stat || "Non renseigné"}</span>
                            </h6>
                            <h6>
                                RCS :{" "}
                                <span className="text-purple-normal">{filteredProject.rcs || "Non renseigné"}</span>
                            </h6>
                            <h6>
                                Adresse :{" "}
                                <span className="text-purple-normal">{filteredProject.adress || "Non renseigné"}</span>
                            </h6>
                            <h6>
                                Numéro de Téléphone:{" "}
                                <span className="text-purple-normal">
                                    {filteredProject.phone_number || "Non renseigné"}
                                </span>
                            </h6>
                            <h6>
                                Email:{" "}
                                <span className="text-purple-normal">{filteredProject.email || "Non renseigné"}</span>
                            </h6>
                            <h6 className="mt-3">
                                <span>Description du projet:</span>
                            </h6>
                            <div className="ml-2" dangerouslySetInnerHTML={{ __html: filteredProject.description }} />
                        </Card.Body>
                    </div>
                )}
            </div>
            <div className="bg-white rounded shadow-sm p-4 mt-3">
                <div className="h4 mb-3">Gestion de projet</div>
                <div className="row">
                    <AddProjectId />
                    <DeleteProjectById data={thisproject} />
                </div>
            </div>
        </>
    );

    // --- RENDU DU CONTENU DE L'ONGLET RÉMUNÉRATION ---
    const renderRemunerationTab = () => (
        <div className="bg-white rounded shadow-sm p-4">
            <div className="h4 mb-3">Type de rémunération</div>
            <hr className="my-2" />
            {loading ? (
                <div className="text-center py-2">
                    <div className="spinner-border text-primary" role="status"></div>
                </div>
            ) : error ? (
                <p className="text-danger">{error}</p>
            ) : (
                <>
                    <div className="mb-4">
                        Comment <span className="fw-bold">{projectName}</span> rémunèrera-t-il ses employés&nbsp;?
                    </div>
                    <div className="d-flex flex-column mt-3 gap-2">
                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="remuneration"
                                id="remu-fixe"
                                value={1}
                                checked={Number(remunerationTypeId) === 1}
                                onChange={() => handleChange(1)}
                                disabled={saving}
                                style={{ cursor: "pointer" }}
                            />
                            <label className="form-check-label" htmlFor="remu-fixe" style={{ cursor: "pointer" }}>
                                Par un salaire fixe
                            </label>
                        </div>

                        <div className="form-check">
                            <input
                                className="form-check-input"
                                type="radio"
                                name="remuneration"
                                id="remu-variable"
                                value={2}
                                checked={Number(remunerationTypeId) === 2}
                                onChange={() => handleChange(2)}
                                disabled={saving}
                                style={{ cursor: "pointer" }}
                            />
                            <label className="form-check-label" htmlFor="remu-variable" style={{ cursor: "pointer" }}>
                                Par point (variable)
                            </label>
                        </div>
                    </div>

                    {saving && (
                        <div className="text-muted mt-3 d-flex align-items-center gap-2">
                            <span className="spinner-border spinner-border-sm"></span>
                            Modification en cours…
                        </div>
                    )}
                </>
            )}
        </div>
    );

    // --- RENDU DU CONTENU DE L'ONGLET CATALOGUE ---
    const renderCatalogueTab = () => (
        <div className="bg-white rounded shadow-sm p-4">
            <CatalogueForm />
        </div>
    );

    // --- RENDU DU CONTENU DE L'ONGLET CAISSE ---
    const renderCashTab = () => (
        <div className="bg-white rounded shadow-sm p-4">
            <CashMovementParameterPage />
        </div>
    );

    const tabsConfig = [
        {
            eventKey: "registers",
            label: "Caisse",
            icon: "bi-cash-stack",
            content: renderCashTab(),
        },
        {
            eventKey: "project",
            label: "Projet",
            icon: "bi-folder-fill",
            content: renderProjectTab(),
        },
        {
            eventKey: "catalogue",
            label: "Catalogue",
            icon: "bi-grid-fill",
            content: renderCatalogueTab(),
        },
        {
            eventKey: "remuneration",
            label: "Rémunération",
            icon: "bi-cash-stack",
            content: renderRemunerationTab(),
        },
    ];
    const sortedTabs = [...tabsConfig].sort((a, b) => a.label.localeCompare(b.label, "fr"));
    return (
        <div className="row">
            <div className="col-12">
                {renderProjectStats()}

                <Card className="shadow-lg border-0 rounded-4">
                    <Card.Body>
                        <Tabs defaultActiveKey={sortedTabs[0]?.eventKey} className="mb-3" justify>
                            {sortedTabs.map((tab) => (
                                <Tab
                                    key={tab.eventKey}
                                    eventKey={tab.eventKey}
                                    title={
                                        <>
                                            <i className={`bi ${tab.icon} me-2`}></i> {tab.label}
                                        </>
                                    }
                                >
                                    {tab.content}
                                </Tab>
                            ))}
                        </Tabs>
                    </Card.Body>
                </Card>
            </div>
        </div>
    );
};

export default ParametreRemuneration;
