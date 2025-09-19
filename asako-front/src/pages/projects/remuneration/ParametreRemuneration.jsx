import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import "../../../assets/css/projects/cashing/parametreRemuneration.scss";
import dashboardService from "services/dashboardService";
import cashingService from "services/cashingService";
import { Card } from "react-bootstrap";

const ParametreRemuneration = () => {
  const { projectId } = useParams();
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remunerationTypeId, setRemunerationTypeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [filteredProject, setFilteredProject] = useState({});
  const [projectInformation, setProjectInformation] = useState({
    membersnumber: 0,
    ordersnumber: 0,
    totalcaissing: 0
  })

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

  function formatNumber(num) {
    return new Intl.NumberFormat("fr-FR").format(num);
  }

  // Handler pour changer le type de rémunération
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
          <div className="row text-left">
            <div className=" col-md-4 mb-3 mb-md-0">
              <div className="bg-white p-3 border rounded shadow-sm">
                <strong>
                  <h5 className="mb-2">Nombres d'équipes</h5>
                  <p className="fw-bold mb-0">{projectInformation.membersnumber}</p>
                </strong>
              </div>
            </div>
            <div className="col-md-4 mb-3 mb-md-0">
              <div className="bg-white p-3 border rounded shadow-sm">
                <strong>
                  <h5 className="mb-2">Nombres de commandes</h5>
                  <p className="fw-bold mb-0">{projectInformation.ordersnumber}</p>
                </strong>
              </div>
            </div>
            <div className="col-md-4">
              <div className="bg-white p-3 border rounded shadow-sm">
                <strong>
                  <h5 className="mb-2">Caisse total</h5>
                  <p className="fw-bold mb-0">{formatNumber(projectInformation.totalcaissing)} Ar</p>
                </strong>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded shadow-sm p-4 mb-3">
          <Card className="project">
            <Card.Header>
              <h5>Nom:{filteredProject.name} ({filteredProject.project_type})</h5>
            </Card.Header>
            <Card.Body>
              <h5>Description:</h5><div dangerouslySetInnerHTML={{ __html: filteredProject.description }} />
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
      </div>
    </div>
  );

};

export default ParametreRemuneration;
