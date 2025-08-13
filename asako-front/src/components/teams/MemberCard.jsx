import React, { useEffect, useState } from "react";
import { Badge, Card, Col, Row } from "react-bootstrap";
import ModifyMemberModal from "./ModifyMemberModal.jsx";
import ModifyFormateurModal from "./ModifyFormateurModal.jsx";
import RemoveMemberModal from "./RemoveMemberModal.jsx";
import RemoveFormateurModal from "./RemoveFormateurModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import { useParams } from "react-router-dom";
import getAxiosInstance from "config/axiosConfig";
import projectService from "services/projectService";

const MemberCard = ({member= {}, loadData, optionData, isTrainersRoute}) => {
  const { isAdminOrManagerOrCaissier, userInfo } = useProfil();
  const { projectId } = useParams();

  // ---- Permissions
  const [canModify, setCanModify] = useState(false);     // affiche boutons (modifier/supprimer)
  const [canSeeAllSalaries, setCanSeeAllSalaries] = useState(false); // peut voir tous les salaires
  const isMe = String(member?.id ?? "") === String(
    userInfo?.id ?? userInfo?.user_id ?? userInfo?.user?.id ?? ""
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (!projectId) return;
        const allowed = await isAdminOrManagerOrCaissier(projectId);
        if (!mounted) return;
        setCanModify(!!allowed);
        setCanSeeAllSalaries(!!allowed);
      } catch (e) {
        if (!mounted) return;
        setCanModify(false);
        setCanSeeAllSalaries(false);
      }
    })();
    return () => { mounted = false; };
  }, [projectId, isAdminOrManagerOrCaissier]);

  const [remunerationTypeId, setRemunerationTypeId] = useState(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [salaire, setSalaire] = useState(null);
  const [salaireChargement, setSalaireChargement] = useState(false);

  const formatAr = (val) => {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    if (!Number.isFinite(n)) return String(val);
    return `${new Intl.NumberFormat("fr-FR").format(n)} Ar`;
  };


  useEffect(() => {
    let isMounted = true;
    setProjectLoading(true);
    setRemunerationTypeId(null);

    if (!projectId) {
      setProjectLoading(false);
      return;
    }

    projectService
      .getProjectById(projectId)
      .then((res) => {
        if (!isMounted) return;
        const p = res?.data ?? res;
        const typeId =
          p?.remuneration_type_id ??
          p?.project?.remuneration_type_id ??
          p?.data?.remuneration_type_id ??
          p?.data?.project?.remuneration_type_id ??
          null;
        setRemunerationTypeId(typeId !== null ? Number(typeId) : null);
      })
      .catch(() => {
        if (!isMounted) return;
        setRemunerationTypeId(null);
      })
      .finally(() => isMounted && setProjectLoading(false));

    return () => { isMounted = false; };
  }, [projectId]);

  // Peut-on voir le salaire de CETTE carte ?
  const canSeeThisSalary = remunerationTypeId === 1 && (canSeeAllSalaries || isMe);

  // Charger le salaire fixe UNIQUEMENT si on a le droit de le voir
  useEffect(() => {
    let isMounted = true;
    setSalaire(null);
    setSalaireChargement(false);

    if (member?.id && projectId && canSeeThisSalary) {
      setSalaireChargement(true);
      getAxiosInstance()
        .get(`/v1/projects/${projectId}/members/${member.id}/remuneration-fixe`)
        .then((res) => {
          let valeur = res?.data;
          if (valeur && typeof valeur === "object" && "salaire" in valeur) {
            valeur = valeur.salaire;
          }
          if (isMounted) setSalaire(valeur);
        })
        .catch((err) => {
          if (err?.response?.status === 404 && isMounted) setSalaire(null);
        })
        .finally(() => { if (isMounted) setSalaireChargement(false); });
    }

    return () => { isMounted = false; };
  }, [projectId, member?.id, canSeeThisSalary]);

  const ModifyModalComponent = isTrainersRoute ? ModifyFormateurModal : ModifyMemberModal;
  const RemoveModalComponent = isTrainersRoute ? RemoveFormateurModal : RemoveMemberModal;

  const renderSalaire = () => {
    if (projectLoading) {
      return <p className="salary" style={{ marginBottom: 0 }}>Chargement…</p>;
    }

    // Salaire fixe visible uniquement si autorisé pour cette carte
    if (canSeeThisSalary) {
      return (
        <p className="salary" style={{ fontWeight: "bold", color: "var(--primary-color)", marginBottom: 0 }}>
          {salaireChargement
            ? "Chargement..."
            : formatAr(salaire) ?? "Salaire non renseigné"}
        </p>
      );
    }

    // Sinon (rémunération variable OU pas autorisé à voir) -> rien
    return null;
  };

  const roles = Array.isArray(member?.roles) ? member.roles : [];

  return (
    <Card className="member-card mb-4">
      <Card.Body className="body">
        <div>
          <Row className="member-information mb-3">
            <Col md={3}>
              <div className="member-image">
                <i className="bi bi-person" />
              </div>
            </Col>
            <Col md={9}>
              <div className="member-name-phone">
                <h4>{`${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()}</h4>
                <p className="phone">{member?.profil ?? "-"}</p>
                {renderSalaire()}
              </div>
            </Col>
          </Row>
          <hr />
          <div className="other">
            <div className="roles">
              <p>
                {roles.length
                  ? roles.map((role) => (
                      <Badge bg="secondary" key={role?.id ?? role?.name} pill className="m-1 role-badge">
                        {role?.name ?? "-"}
                      </Badge>
                    ))
                  : <span className="text-muted">Aucun rôle</span>
                }
              </p>
              <p className="mail-container">
                <i className="bi bi-envelope-fill" />{" "}
                {member?.mail || "Non renseigné"}
              </p>
              <p>
                {member?.contact?.facebook_username ? (
                  <>
                    <i className="bi bi-facebook ms-2" style={{ marginRight: 5 }} />
                    <a
                      className="ms-2"
                      href={member?.contact?.facebook_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {member?.contact?.facebook_username}
                    </a>
                  </>
                ) : (
                  <>
                    <i className="bi bi-facebook" />{" "}
                    {member?.contact?.facebook_username || "Non renseigné"}
                  </>
                )}
              </p>
              <p>
                <i className="bi bi-phone-fill" /> {member?.contact?.phone || "Non renseigné"}
              </p>
            </div>
          </div>
        </div>
      </Card.Body>

      {canModify && (
        <Card.Footer className="footer">
          <ModifyModalComponent
            member={member}
            loadData={loadData}
            optionData={optionData}
            salaire={salaire}
          />
          <RemoveModalComponent member={member} loadData={loadData} />
        </Card.Footer>
      )}
    </Card>
  );
};

export default MemberCard;
