import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import notifyService from "services/notifyService";
import "../../../assets/css/projects/cashing/parametreRemuneration.scss";
import dashboardService from "services/dashboardService";
import cashingService from "services/cashingService";

const ParametreRemuneration = () => {
  const { projectId } = useParams();
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [remunerationTypeId, setRemunerationTypeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const [projectInformation, setProjectInformation] = useState({
      membersnumber: 0,
      ordersnumber: 0,
      totalcaissing:0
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

        cashingService.getProjectFlow(projectId)
      ])
      .then(([project, remunerationType,ordersResult, membersResult, cashingResult]) => {
        setProjectName(project.name);

        setRemunerationTypeId(
          remunerationType && remunerationType.remuneration_type_id !== undefined
            ? Number(remunerationType.remuneration_type_id)
            : null
        );

        setProjectInformation({
          membersnumber: membersResult ,
          ordersnumber: ordersResult ,
          totalcaissing: cashingResult?.total_profit ?? 0, 
        });
        console.log(projectInformation);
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
      <div className="param-remu-container wide">
        <div className="param-remu-block p-4 p-md-5">
          
          <div className="param-remu-header h4 mb-3 d-flex justify-content-between align-items-center">
            <span>Type de rémunération</span>
            <i 
              className="bi bi-pencil-square text-primary" 
              style={{ cursor: "pointer", fontSize: "1.2rem" }}
              title="Modifier"
            ></i>
          </div>
          <hr className="param-remu-separator my-2" />

          {loading ? (
            <div className="text-center py-2">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : error ? (
            <p className="param-remu-error text-danger">{error}</p>
          ) : (
            <>
              <div className="param-remu-question mb-3">
                Comment <span className="param-remu-projectname fw-bold">{projectName}</span> rémunèrera-t-il ses employés&nbsp;?
              </div>

              <div className="param-remu-radio-group d-flex gap-4 align-items-center flex-wrap">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="remuneration"
                    id="remu-fixe"
                    style={{ cursor: "pointer" }}
                    value={1}
                    checked={Number(remunerationTypeId) === 1}
                    onChange={() => handleChange(1)}
                    disabled={saving}
                  />
                  <label
                    className="form-check-label"
                    style={{ cursor: "pointer" }}
                    htmlFor="remu-fixe"
                  >
                    Par un salaire fixe
                  </label>
                </div>

                <div className="form-check gap-3 formCheck">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="remuneration"
                    id="remu-variable"
                    style={{ cursor: "pointer" }}
                    value={2}
                    checked={Number(remunerationTypeId) === 2}
                    onChange={() => handleChange(2)}
                    disabled={saving}
                  />
                  <label
                    className="form-check-label gap-3"
                    style={{ cursor: "pointer" }}
                    htmlFor="remu-variable"
                  >
                    Par point (variable)
                  </label>
                </div>
              </div>

              <div className="table-responsive mt-4">
                <table className="table table-bordered text-center align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Membres</th>
                      <th>Commandes</th>
                      <th>Caisse total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{projectInformation.membersnumber}</td>
                      <td>{projectInformation.ordersnumber}</td>
                      <td>
                        {projectInformation.totalcaissing}
                      </td>
                    </tr>
                  </tbody>
                </table>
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
  </div>
);

};

export default ParametreRemuneration;
