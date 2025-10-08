import React, { useMemo, useEffect, useState } from "react";
import { useParams,useHistory } from "react-router-dom";
import RenvoyerMail from "./RenvoyerMail.jsx";
import { Badge, Card, Col, Row, Spinner, Dropdown, Image } from "react-bootstrap";
import ModifyMemberModal from "./ModifyMemberModal.jsx";
import ModifyFormateurModal from "./ModifyFormateurModal.jsx";
import RemoveMemberModal from "./RemoveMemberModal.jsx";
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
  updateMembersList,
}) => {
  const { userInfo } = useProfil();
  const { projectId } = useParams();
  const history = useHistory();

  const isMe =
    String(member?.id ?? "") ===
    String(userInfo?.id ?? userInfo?.user_id ?? userInfo?.user?.id ?? "");

  const canSeeThisSalary =
    remunerationTypeId === 1 && (canSeeAllSalaries || isMe);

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
      <p className="salary">{formatAr(valeur) ?? "Salaire non renseigné"}</p>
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

  const [trainerTrainings, setTrainerTrainings] = useState([]);
  const [trainingsLoading, setTrainingsLoading] = useState(false);
  const [trainingsError, setTrainingsError] = useState("");

  useEffect(() => {
    let on = true;
    const fetchTrainings = async () => {
      if (!isTrainersRoute) return;
      if (!member?.id || !projectId) return;
      setTrainingsLoading(true);
      setTrainingsError("");
      try {
        const res = await teamService.getTrainerTrainings(
          Number(projectId),
          Number(member.id)
        );
        const list = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];
        if (on) {
          setTrainerTrainings(list);
        }
      } catch (e) {
        if (on) {
          setTrainerTrainings([]);
          setTrainingsError("Échec du chargement des formations.");
        }
      } finally {
        on && setTrainingsLoading(false);
      }
    };
    fetchTrainings();
    return () => {
      on = false;
    };
  }, [isTrainersRoute, member?.id, projectId]);

  const renderTrainerTrainingsMenu = () => {
    if (!isTrainersRoute) return null;

    const label = (t) => t?.nom ?? t?.name ?? "Formation";

    return (
      <Dropdown>
        <Dropdown.Toggle
          variant="light"
          size="sm"
          className="see-trainings-btn"
        >
          {trainingsLoading ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />{" "}
              Chargement
            </>
          ) : (
            "Voir les formations"
          )}
        </Dropdown.Toggle>

        <Dropdown.Menu className="trainings-menu" align="start">
          {trainingsLoading && (
            <Dropdown.Item
              as="div"
              disabled
              className="d-flex align-items-center"
            >
              <Spinner animation="border" size="sm" className="me-2" />{" "}
              Chargement…
            </Dropdown.Item>
          )}

          {!trainingsLoading && trainingsError && (
            <Dropdown.Item as="div" disabled className="text-danger">
              {trainingsError}
            </Dropdown.Item>
          )}

          {!trainingsLoading &&
            !trainingsError &&
            trainerTrainings.length === 0 && (
              <Dropdown.Item as="div" disabled className="text-muted">
                Aucune formation
              </Dropdown.Item>
            )}

          {!trainingsLoading &&
            !trainingsError &&
            trainerTrainings.length > 0 &&
            trainerTrainings.map((t) => (
              <Dropdown.Item as="div" key={t.id ?? t.training_id ?? label(t)}>
                <span className="training-pill" title={label(t)}>
                  {label(t)}
                </span>
              </Dropdown.Item>
            ))}
        </Dropdown.Menu>
      </Dropdown>
    );
  };

  const isActif = member?.status === "actif" || member?.status === 1;

  return (
    <Card className="member-card mb-4">
      <Card.Body className="body">
        <Link
        to={`/projects/${projectId}/members/${member.id}`}
        className="member-card-link"
      >
        <div>
          <Row className="member-information mb-3">
            <Col md={3}>
              <div className="member-image"
                style={{cursor: member?.id ? 'pointer' : 'default'}}
                onClick={() => {
                    if (member?.id) {
                      history.push(`/projects/${projectId}/members/${member.id}`);
                    } else {
                      console.warn("Member ID undefined, impossible de naviguer");
                    }
                    }}
              >
                  {member.avatar ? (
                    <Image
                      src={member.avatar}
                      roundedCircle
                      className="member-avatar-img"
                      alt="Avatar"
                    />
                  ) : (
                    <div className="member-avatar-fallback">
                      {member.first_name ? member.first_name.charAt(0).toUpperCase() : "M"}
                    </div>
                  )}
              </div>
            </Col>
            <Col md={9}>
              <div className="member-name-phone"
                style={{cursor: member?.id ? 'pointer' : 'default'}}
                onClick={() => {
                    if (member?.id) {
                      history.push(`/projects/${projectId}/members/${member.id}`);
                    } else {
                      console.warn("Member ID undefined, impossible de naviguer");
                    }
                    }}
              >
                  <h4>
                    <span style={{ display: "block" }}>{member?.first_name ?? ""}</span>
                    <span style={{ display: "block" }}>{member?.last_name ?? ""}</span>
                  </h4>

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
                  roles.map((role, index) => (
                    <Badge
                      bg="secondary"
                      key={role?.id ?? role?.name ?? index}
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

              <p className={`status ${isActif ? "actif" : "inactif"}`}>
                Statut : {isActif ? "Actif" : "Inactif"}
              </p>

              <p className="mail-container">
                <i className="bi bi-envelope-fill" />{" "}
                {member?.mail || "Non renseigné"}
              </p>
              <p>
                {member?.contact?.facebook_username ? (
                  <>
                    <i className="bi bi-facebook ms-2" />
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
                  member?.contact?.facebook_username ? (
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
                  )
                )}
              </p>
              <p className="phone-container">
                <i className="bi bi-phone-fill" />{" "}
                {member?.contact?.phone || "Non renseigné"}
              </p>
            </div>
          </div>
        </div>
        </Link>
      </Card.Body>

      {canModify && (
        <Card.Footer className="footer footer-gap">
          <div className="d-flex align-items-center gap-2">
            {renderTrainerTrainingsMenu()}
          </div>

          <div className=" footer-buttons">
            <div title="Informer l’utilisateur par email qu’il a été inscrit dans le projet">
              <RenvoyerMail member={member} loadData={loadData} />
            </div>
            <div title="Modifier les informations du membre">
              <ModifyModalComponent
                member={member}
                loadData={loadData}
                updateMembersList={updateMembersList}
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
