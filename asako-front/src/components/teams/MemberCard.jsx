import React, { useMemo, useEffect, useState } from "react";
import { useParams, useHistory } from "react-router-dom";
import RenvoyerMail from "./RenvoyerMail.jsx";
import { Badge, Card, Col, Row, Spinner, Dropdown, Image } from "react-bootstrap";
import ModifyMemberModal from "./ModifyMemberModal.jsx";
import ModifyFormateurModal from "./ModifyFormateurModal.jsx";
import RemoveMemberModal from "./RemoveMemberModal.jsx";
import RemoveFormateurModal from "./RemoveFormateurModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import teamService from "services/teamService";
import { formatFrenchDate } from "utils/DateFormatter";
import { toast } from "react-toastify";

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
    const isMe = String(member?.id ?? "") === String(userInfo?.id ?? userInfo?.user_id ?? userInfo?.user?.id ?? "");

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
        return <p className="salary">{formatAr(valeur) ?? "Salaire non renseigné"}</p>;
    };

    const memberRoles = member?.roles;
    const memberId = member?.id;

    const roles = useMemo(() => (Array.isArray(memberRoles) ? memberRoles : []), [memberRoles]);

    const ModifyModalComponent = isTrainersRoute ? ModifyFormateurModal : ModifyMemberModal;
    const RemoveModalComponent = isTrainersRoute ? RemoveFormateurModal : RemoveMemberModal;

    const [trainerTrainings, setTrainerTrainings] = useState([]);
    const [trainingsLoading, setTrainingsLoading] = useState(false);
    const [trainingsError, setTrainingsError] = useState("");

    const handleTrainingClick = (training) => {
        const trainingId = training.id ?? training.training_id;
        if (!trainingId) return;

        history.push(`/projects/${projectId}/trainings/${trainingId}`);
    };

    useEffect(() => {
        let on = true;
        const fetchTrainings = async () => {
            if (!isTrainersRoute) return;
            if (!memberId || !projectId) return;
            setTrainingsLoading(true);
            setTrainingsError("");
            try {
                const res = await teamService.getTrainerTrainings(Number(projectId), Number(memberId));
                const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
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
    }, [isTrainersRoute, memberId, projectId]);

    const handleCardClick = async (e) => {
        // Empêcher la navigation si on clique sur un élément interactif
        const target = e.target;
        if (
            target.closest(".footer") ||
            target.closest("button") ||
            target.closest("a") ||
            target.closest(".dropdown")
        ) {
            return;
        }
        if (member?.id) {
            await navigator.clipboard.writeText(member?.mail);
            toast.success("Email copié!");
        }
    };

    const renderTrainerTrainingsMenu = () => {
        if (!isTrainersRoute) return null;

        const label = (t) => t?.nom ?? t?.name ?? "Formation";

        return (
            <Dropdown>
                <Dropdown.Toggle variant="light" size="sm" className="see-trainings-btn">
                    {trainingsLoading ? (
                        <>
                            <Spinner animation="border" size="sm" className="me-2" /> Chargement
                        </>
                    ) : (
                        "Voir les formations"
                    )}
                </Dropdown.Toggle>

                <Dropdown.Menu className="trainings-menu" align="start">
                    {trainingsLoading && (
                        <Dropdown.Item as="div" disabled className="d-flex align-items-center">
                            <Spinner animation="border" size="sm" className="me-2" /> Chargement…
                        </Dropdown.Item>
                    )}

                    {!trainingsLoading && trainingsError && (
                        <Dropdown.Item as="div" disabled className="text-danger">
                            {trainingsError}
                        </Dropdown.Item>
                    )}

                    {!trainingsLoading && !trainingsError && trainerTrainings.length === 0 && (
                        <Dropdown.Item as="div" disabled className="text-muted">
                            Aucune formation
                        </Dropdown.Item>
                    )}

                    {!trainingsLoading &&
                        !trainingsError &&
                        trainerTrainings.length > 0 &&
                        trainerTrainings.map((t) => (
                            <Dropdown.Item
                                as="div"
                                key={t.id ?? t.training_id ?? label(t)}
                                onClick={() => handleTrainingClick(t)}
                            >
                                <span className="training-pill" title={label(t)}>
                                    {label(t)}
                                </span>
                            </Dropdown.Item>
                        ))}
                </Dropdown.Menu>
            </Dropdown>
        );
    };

    const isActif = ["actif", "1", 1].includes(member?.status);

    return (
        <Card className="member-card mb-4">
            <Card.Body
                className="body"
                onClick={handleCardClick}
                style={{ cursor: member?.id ? "pointer" : "default" }}
            >
                <div>
                    <Row className="member-information mb-3">
                        <Col md={3}>
                            <div className="member-image">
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
                            <div className="member-name-phone">
                                <h4>
                                    <span className="member-card-name"> {member?.first_name ?? ""} </span>
                                    <span className="member-card-name"> {member?.last_name ?? ""} </span>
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

                            {member?.start_date && (
                                <p className="start-date">
                                    <i className="bi bi-calendar-event-fill" /> {formatFrenchDate(member.start_date)}
                                </p>
                            )}

                            <p className="mail-container">
                                <i className="bi bi-envelope-fill" /> {member?.mail || "Non renseigné"}
                            </p>
                            <p>
                                {member?.contact?.facebook_username ? (
                                    <>
                                        <i className="bi bi-facebook" /> {}
                                        <a
                                            className="ms-4"
                                            href={member.contact.facebook_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(e) => e.stopPropagation()}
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
                            <p className="phone-container">
                                {member?.is_phone_whatsapp ? (
                                    <i className="mr-1 bi bi-whatsapp text-success me-1" />
                                ) : (
                                    <i className="mr-1 bi bi-phone-fill me-1" />
                                )}
                                {member?.contact?.phone || "Non renseigné"}
                            </p>
                        </div>
                    </div>
                </div>
            </Card.Body>

            {canModify && (
                <Card.Footer className="footer footer-gap">
                    <div className="d-flex align-items-center gap-2">{renderTrainerTrainingsMenu()}</div>

                    <div className="footer-buttons">
                        <div title="Informer l'utilisateur par email qu'il a été inscrit dans le projet">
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
