import React, { useState, useEffect } from "react";
import { useParams, useHistory } from "react-router-dom";
import { Card, Col, Row } from "react-bootstrap";
import ModifyClientModal from "./ModifyClientModal.jsx";
import RemoveClientModal from "./RemoveClientModal.jsx";
import { useProfil } from "contexts/ProfilContext.jsx";
import "../../assets/css/clients/clients-list.scss";

const ClientsCard = ({ client = {}, loadData }) => {
  const { projectId } = useParams();
  const history = useHistory();
  const { isAdminOrManagerOrCaissier } = useProfil();

  const [canModify, setCanModify] = useState(false);

  useEffect(() => {
    const check = async () => {
      const result = await isAdminOrManagerOrCaissier(projectId);
      setCanModify(result);
    };

    check();
  }, [projectId, isAdminOrManagerOrCaissier]);
  
  const navigateToClientDetails = () => {
    if (client?.id) {
      history.push({
        pathname: `/projects/${projectId}/clients/${client.id}`,
        state: { client } 
      });
    } else {
      console.warn("Client ID undefined, impossible de naviguer");
    }
  };

  const isClickable = client?.id ? 'is-clickable' : '';

  return (
    <Card className="client-card mb-4">
      <Card.Body className="body">
        <Row className="client-information mb-3 align-items-center">
          <Col md={3}>
            <div
              className={`client-image ${isClickable}`}
              onClick={navigateToClientDetails}
            >
              <div className="client-avatar-fallback">
                {client.nom ? client.nom.charAt(0).toUpperCase() : "C"}
              </div>
            </div>
          </Col>

          <Col md={9}>
            <div
              className={`client-name-phone ${isClickable}`}
              onClick={navigateToClientDetails}
            >
              <h4>
                <span className="client-name">
                  {`${client?.nom ?? ""} ${client?.prenom ?? ""}`.trim()}
                </span>
              </h4>
            </div>
          </Col>
        </Row>
        
        <hr /> 
        
        <div className="other">
          <div className="client-details">
            
            <p className="mail-container">
              <i className="bi bi-envelope-fill" />{" "}
              {client?.email || "Non renseigné"}
            </p>
            
            <p className="phone">
              <i className="bi bi-phone-fill" />{" "}
              {client?.telephone || "Non renseigné"}
            </p>

            <p className="address-truncate">
              <i className="bi bi-geo-alt-fill" /> {" "}
              {client.adresse || "Non renseigné"}
            </p>

          </div>
        </div>
      </Card.Body>

      {canModify && (
        <Card.Footer className="footer d-flex justify-content-end align-items-center flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <ModifyClientModal client={client} loadData={loadData} />
            <RemoveClientModal client={client} loadData={loadData} />
          </div>
        </Card.Footer>
      )}
    </Card>
  );
};

export default React.memo(ClientsCard);