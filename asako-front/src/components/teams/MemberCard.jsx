import React, { useEffect, useState } from "react";
import { Badge, Card, Col, Row } from "react-bootstrap";
import ModifyMemberModal from "./ModifyMemberModal.jsx";
import ModifyFormateurModal from "./ModifyFormateurModal.jsx";
import RemoveMemberModal from "./RemoveMemberModal.jsx";
import RemoveFormateurModal from "./RemoveFormateurModal.jsx"; // Ajouté
import { useProfil } from "contexts/ProfilContext.jsx";
import { useParams } from "react-router-dom";

const MemberCard = ({member, loadData, optionData, isTrainersRoute}) => {

    const { isAdmin } = useProfil();
    const { projectId } = useParams();
    const [admin, setAdmin] = useState(false);

    useEffect(() => {
        isAdmin(projectId)
            .then(result => setAdmin(result))
            .catch(error => console.log(error));
    }, [isAdmin, projectId]);

    // Choix du Modal de modification avec isTrainersRoute
    const ModifyModalComponent = isTrainersRoute ? ModifyFormateurModal : ModifyMemberModal;

    // Choix du Modal de suppression avec isTrainersRoute
    const RemoveModalComponent = isTrainersRoute ? RemoveFormateurModal : RemoveMemberModal;

    return (
        <Card className="member-card mb-4">
            <Card.Body className="body">
                <div >
                    <Row className="member-information mb-3">
                        <Col md={3}>
                            <div className="member-image">
                                <i className="bi bi-person"></i>
                            </div>
                        </Col>
                        <Col md={9}>
                            <div className="member-name-phone">
                                <h4>{`${member.first_name} ${member.last_name}`} </h4>
                                <p className="phone">{member.profil}</p>
                            </div>
                        </Col>
                    </Row>
                    <hr/>
                    <div className="other">
                        <div className="roles">
                            <p> {member.roles.map(role => <Badge bg="secondary" key={role.id} pill className="m-1 role-badge">{role.name}</Badge>)}</p>
                            <p className="mail-container"> <i className="bi bi-envelope-fill"> </i> {member.mail||"Non renseigné"}</p>
                            <p> {member.contact.facebook_username ?
                                    <>
                                        <i className="bi bi-facebook"></i>{" "}<a href={member.contact.facebook_link} target="_blank" rel="noopener noreferrer">
                                            {member.contact.facebook_username || "Non renseigné"}
                                        </a>
                                    </>
                                :
                                    <>
                                        <i className="bi bi-facebook"></i> {member.contact.facebook_username || "Non renseigné"}
                                    </>
                                }
                            </p>
                            <p><i className="bi bi-phone-fill"></i> {member.contact.phone || "Non renseigné"}</p>
                        </div>
                    </div>
                </div>
            </Card.Body>
            {admin &&
                <Card.Footer className="footer">
                    <ModifyModalComponent member={member} loadData={loadData} optionData={optionData}/>
                    <RemoveModalComponent member={member} loadData={loadData}/>
                </Card.Footer>
            }
        </Card>
    );
}
export default MemberCard;