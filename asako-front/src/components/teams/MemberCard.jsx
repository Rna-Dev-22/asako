import React, { useMemo } from "react";
import { Badge, Card, Col, Row } from "react-bootstrap";
import ModifyMemberModal from "./ModifyMemberModal.jsx";
import ModifyFormateurModal from "./ModifyFormateurModal.jsx";
import RemoveMemberModal from "./RemoveMemberModal.jsx";
import RenvoyerMail from "./RenvoyerMail.jsx";
import RemoveFormateurModal from "./RemoveFormateurModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import teamService from "services/teamService";
import { Link } from "react-router-dom"; // <-- ajoute ceci tout en haut

const MemberCard = ({
  member = {},
  loadData,
  optionData,
  isTrainersRoute,
  remunerationTypeId,  
  canSeeAllSalaries,
  canModify,
}) => {
  const { userInfo } = useProfil();

  const isMe =
    String(member?.id ?? "") ===
    String(userInfo?.id ?? userInfo?.user_id ?? userInfo?.user?.id ?? "");

  const canSeeThisSalary = remunerationTypeId === 1 && (canSeeAllSalaries || isMe);
  
  const formatAr = (val) => {
    if (val === null || val === undefined || val === "") return null;
    const n = Number(val);
    if (!Number.isFinite(n)) return String(val);
    return `${new Intl.NumberFormat("fr-FR").format(n)} Ar`;
  };

  const renderSalaire = () => {
    if (!canSeeThisSalary) return null;
    const valeur = member?.salaire ?? null;
    return (
      <p
        className="salary"
        style={{
          fontWeight: "bold",
          color: "var(--primary-color)",
          marginBottom: 0,
        }}
      >
        {formatAr(valeur) ?? "Salaire non renseigné"}
      </p>
    );
  };

  const roles = useMemo(
    () => (Array.isArray(member?.roles) ? member.roles : []),
    [member?.roles]
  );

  const ModifyModalComponent = isTrainersRoute
    ? ModifyFormateurModal
    : ModifyMemberModal;
  const RemoveModalComponent = isTrainersRoute
    ? RemoveFormateurModal
    : RemoveMemberModal;

  return (
    <Card className="member-card mb-4">
      <Card.Body className="body">
        <Link
        to={`/projects/${projectId}/members/${member.id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <div>
          <Row className="member-information mb-3">
            <Col md={3}>
              <div className="member-image">
                <i className="bi bi-person" />
              </div>
            </Col>
            <Col md={9}>
              <div className="member-name-phone">
                <h4>{`${member?.first_name ?? ""} ${
                  member?.last_name ?? ""
                }`.trim()}</h4>
                <p className="phone">{member?.profil ?? "-"}</p>
                {renderSalaire()}
              </div>
            </Col>
          </Row>
          <hr />
          <div className="other">
            <div className="roles">
              <p>
                {roles.length ? (
                  roles.map((role) => (
                    <Badge
                      bg="secondary"
                      key={role?.id ?? role?.name}
                      pill
                      className="m-1 role-badge"
                    >
                      {role?.name ?? "-"}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted">Aucun rôle</span>
                )}
              </p>
              <p className="mail-container">
                <i className="bi bi-envelope-fill" />{member?.mail || "Non renseigné"}
              </p>
              <p>
                {member?.contact?.facebook_username ? (
                  <>
                    <i
                      className="bi bi-facebook ms-2"
                      style={{ marginRight: 5 }}
                    />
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
        </Link>
      </Card.Body>

      {canModify && (
        <Card.Footer className="footer footer-gap">
          <div className="d-flex align-items-center gap-2">
            {/* {renderTrainerTrainingsMenu()} */}
          </div>

          <div className="footer-buttons">
            
            <div title="Informer l’utilisateur par email qu’il a été inscrit dans le projet">
              <RenvoyerMail member={member} loadData={loadData} />
            </div>
            <div title="Modifier les informations du membre">
              <ModifyModalComponent
              member={member}
              loadData={loadData}
              optionData={optionData}
              salaire={member?.salaire ?? null}
              remunerationTypeId={remunerationTypeId}
            />
            </div>     
            <div title="Retirer ce membre du projet">
                <RemoveModalComponent member={member} loadData={loadData} />
            </div>
            
          </div>
        </Card.Footer>
      )}
    </Card>
  );
};

export default React.memo(MemberCard);
