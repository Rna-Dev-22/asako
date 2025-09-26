import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import "../../../assets/css/projects/cashing/parametreRemuneration.scss";
import dashboardService from "services/dashboardService";
import cashingService from "services/cashingService";
import { Card } from "react-bootstrap";
import { formatMGA } from "utils/NumberFormatter";
import DeleteProjectById from "components/projects/projectbyId/DeleteProject";
import ModifyProjectById from "components/projects/projectbyId/UpdateProject";
import AddProjectId from "components/projects/projectbyId/AddProjectId";
import { Link } from "react-router-dom/cjs/react-router-dom.min";

const ParametreRemuneration = () => {
  const { projectId } = useParams();
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remunerationTypeId, setRemunerationTypeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [filteredProject, setFilteredProject] = useState({});
  const [thisproject, setthisproject] = useState({});
  const [projectInformation, setProjectInformation] = useState({
    membersnumber: 0,
    ordersnumber: 0,
    totalcaissing: 0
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
        projectService.getClientConnectedProject()
      ])
        .then(([project, remunerationType, ordersResult, membersResult, cashingResult, result]) => {
          setProjectName(project.name);

          setRemunerationTypeId(
            remunerationType && remunerationType.remuneration_type_id !== undefined
              ? Number(remunerationType.remuneration_type_id)
              : null
          );

          setProjectInformation({
            membersnumber: membersResult,
            ordersnumber: ordersResult,
            totalcaissing: cashingResult?.total_profit ?? 0,
          });
          const filtered = result.projects.find(p => p.id === Number(projectId)) || {};
          setFilteredProject(filtered);
          setthisproject(filtered);
        })
        .catch(() => {
          setError("Erreur lors de la récupération du projet ou du type de rémunération.");
        })
        .finally(() => setLoading(false));
    } else {
      setError("Aucun projet sélectionné.");
      setLoading(false);
    }
  }, [projectId]);

  const [isCatalogueActive, setIsCatalogueActive] = useState(
    () => localStorage.getItem("catalogueActive") === "true"
  );
  const [catalogueName, setCatalogueName] = useState(
    () => localStorage.getItem("catalogueName") || ""
  );
  const [errorname, setErrorname] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const handleInputChange = (e) => {
    setCatalogueName(e.target.value);
  };

  const handleValidate = () => {
    if (!catalogueName.trim()) {
      setErrorname("Le nom du catalogue est obligatoire");
      return;
    }
    setErrorname("");

    localStorage.setItem("catalogueName", catalogueName);
    setShowPopup(false);
  };

  const handleCatalogueToggle = () => {
    const newState = !isCatalogueActive;
    setIsCatalogueActive(newState);
    localStorage.setItem("catalogueActive", newState);

    if (newState) {
      setShowPopup(true);
    } else {
      localStorage.removeItem("catalogueName");
      setCatalogueName("");
    }
  };

  const handleChange = async (typeId) => {
    if (Number(remunerationTypeId) === Number(typeId)) return;
    setSaving(true);
    setSuccess(false);
    setError("");
    try {
      await projectService.updateRemunerationType(projectId, typeId);
      setRemunerationTypeId(Number(typeId));
      setSuccess(true);
      notifyService.success("Type de rémunération mis à jour avec succès");
    } catch (e) {
      setError("Erreur lors de la modification du type de rémunération.");
    }
    setSaving(false);
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className=" rounded p-0 mb-3">
          <div className="row text-right">
            <div className="col-md-4 mb-3 mb-md-0">
              <div className="bg-white p-3 border rounded shadow-sm">
                <h5 className="mb-2">Nombre</h5>
                <p className="fw-bold mb-0 text-end text-purple">
                  {projectInformation.membersnumber}
                </p>
              </div>
            </div>

            <div className="col-md-4 mb-3 mb-md-0">
              <div className="bg-white p-3 border rounded shadow-sm">
                <h5 className="mb-2">Nombres de commandes</h5>
                <p className="fw-bold mb-0 text-end text-purple">
                  {projectInformation.ordersnumber}
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="bg-white p-3 border rounded shadow-sm">
                <h5 className="mb-2">Caisse total (en Ar)</h5>
                <p className="fw-bold mb-0 text-end text-purple">
                  {formatMGA(projectInformation.totalcaissing)}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded shadow-sm p-4 mb-3">
          <Card className="project">
            <Card.Header>
              <div className="d-flex justify-content-between align-items-center">
                <h4 className="mb-0">
                  <span>Nom :</span>{" "}
                  <span className="text-purple-valeur">{filteredProject.name}</span>
                </h4>
                <ModifyProjectById data={thisproject}/>
              </div>
            </Card.Header>
            <Card.Body>
              <h6>
                Type de projet : <span className="text-purple-valeur">{filteredProject.project_type}</span>
              </h6>
              <h6>
                <span >Description :</span>
              </h6>
              <div dangerouslySetInnerHTML={{ __html: filteredProject.description }} />
            </Card.Body>
          </Card>
        </div>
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
              <div className="mb-3">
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
        <div className="bg-white rounded shadow-sm p-4 mt-3">
          <div className="h4 mb-3">Gestion de projet</div>
          <div className="row">
            <AddProjectId />
            <DeleteProjectById data={thisproject} />
          </div>
        </div>
        <div className="bg-white rounded shadow-sm p-4 mt-3 d-flex justify-content-between align-items-center">
          <div>
            <div className="h4 mb-1">Catalogue pour le client</div>
            <p className="mb-0">
              Activez cette fonctionnalité afin que l’application génère automatiquement une
              interface dédiée, permettant à vos clients de consulter vos produits et de passer
              commande
            </p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={isCatalogueActive}
              onChange={handleCatalogueToggle}
            />
            <span className="slider round"></span>
          </label>
        </div>
        {showPopup && (
          <div className="bg-light p-4 rounded shadow-sm mt-3">
            <div className="h4 mb-1">Créer votre identifiant unique pour le catalogue</div>
            <p>
              Cet identifiant servira à générer un lien comme :
              /catalogue/votre-identifiant
              pour avoir accès à votre catalogue.
            </p>
            <input
              type="text"
              className="form-control"
              placeholder="Nom unique du catalogue"
              value={catalogueName}
              onChange={handleInputChange}
            />
            {errorname && (
              <div className="invalid-feedback d-block">
                {errorname}
              </div>
            )}
            <button className="asako-btn asako-btn-primary w-100" onClick={handleValidate}>
              Enregistrer
            </button>
          </div>
        )}
        {isCatalogueActive && catalogueName && !showPopup && (
          <div className="bg-white rounded shadow-sm p-2 mt-3">
            <div className="h4 mb-0">
              Lien de votre catalogue :{" "}
              <Link to={`/catalogue/${catalogueName}`} target="_blank">
                {catalogueName}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParametreRemuneration;

