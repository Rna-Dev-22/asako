import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import teamService from "services/teamService";
import { Spinner, Alert, Card, Tabs, Tab, Badge, Image } from "react-bootstrap";

const MemberProfilePage = () => {
  const { projectId, memberId } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMember = async () => {
      try {
        const data = await teamService.getMemberById(projectId, memberId);
        if (!data) {
          setError("Membre non trouvé.");
        } else {
          setMember(Array.isArray(data) ? data[0] : data);
        }
      } catch (err) {
        console.error("Erreur API:", err);
        setError("Impossible de charger les informations.");
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [projectId, memberId]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Chargement...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="mt-4 text-center">
        {error}
      </Alert>
    );
  }

  if (!member) {
    return (
      <Alert variant="warning" className="mt-4 text-center">
        Aucun membre trouvé.
      </Alert>
    );
  }

  return (
    <div className="container mt-5">
      <Card className="shadow-lg border-0 rounded-4">
        
        {/* Header avec avatar */}
        <Card.Header className="bg-primary text-white text-center p-4">
          {/* Avatar avec fallback */}
          {member.avatar ? (
            <Image
              src={member.avatar}
              roundedCircle
              style={{ width: "100px", height: "100px", objectFit: "cover" }}
              className="mb-3 border border-3 border-light"
              alt="Avatar"
            />
          ) : (
            <div
              className="rounded-circle bg-light text-dark mx-auto mb-3 d-flex justify-content-center align-items-center"
              style={{ width: "100px", height: "100px", fontSize: "36px", fontWeight: "700" }}
            >
              {member.first_name ? member.first_name.charAt(0).toUpperCase() : "M"}
            </div>
          )}

          <h3 className="mb-0">
            {member.first_name} {member.last_name}
          </h3>

          {member.profil?.name && (
            <Badge bg="dark" className="ms-2 mt-2">{member.profil.name}</Badge>
          )}
        </Card.Header>

        {/* Body avec tabs */}
        <Card.Body>
          <Tabs defaultActiveKey="infos" className="mb-3" justify>
            
            <Tab eventKey="infos" title="Informations">
              <ul className="list-group list-group-flush">
                <li className="list-group-item">Email : {member.mail}</li>
                <li className="list-group-item">Téléphone : {member.contact?.phone || "—"}</li>
              </ul>
            </Tab>

            <Tab eventKey="social" title="Réseaux">
              <p><strong>Facebook :</strong> {member.contact?.facebook_username || "—"}</p>
              {member.contact?.facebook_link && (
                <a href={member.contact.facebook_link} target="_blank" rel="noreferrer">
                  Voir le profil Facebook
                </a>
              )}
            </Tab>

            <Tab eventKey="roles" title="Rôles">
              {member.roles?.length ? (
                member.roles.map((r, i) => (
                  <Badge bg="secondary" className="me-2" key={i}>{r}</Badge>
                ))
              ) : (
                <p>Aucun rôle attribué.</p>
              )}
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>
    </div>
  );
};

export default MemberProfilePage;
