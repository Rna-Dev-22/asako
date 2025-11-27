import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import projectService from "services/projectService";
import RemunerationTable from "./RemunerationTable";
import RemunerationFixe from "./RemunerationFixe";

const RemunerationIndex = () => {
  const { projectId } = useParams();
  const [remunerationTypeId, setRemunerationTypeId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    projectService.getProjectById(projectId)
      .then((project) => {
        setRemunerationTypeId(project.remuneration_type_id);
        setLoading(false);
      })
      .catch(() => {
        setError("Erreur lors de la récupération du projet.");
        setLoading(false);
      });
  }, [projectId]);

  if (loading) return <div>Chargement…</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  if (!remunerationTypeId) {
    return <div>
      Veuillez sélectionner le type de rémunération dans le menu Paramètress du projet.
    </div>
  }

  if (remunerationTypeId === 1) {
    return <RemunerationFixe />;
  }
  if (remunerationTypeId === 2) {
    return <RemunerationTable />;
  }

  return <div>Type de rémunération non reconnu.</div>;
};

export default RemunerationIndex;
