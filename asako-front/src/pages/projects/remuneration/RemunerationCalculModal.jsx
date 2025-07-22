import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Table, Row, Col, OverlayTrigger, Tooltip } from "react-bootstrap";
import dashboardService from "services/dashboardService";
import taskService from "services/taskService";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import { useProfil } from "contexts/ProfilContext.jsx";
import "../../../assets/css/projects/cashing/remunerationCalculModal.scss";

const RemunerationCalculModal = ({ show, onClose }) => {
  const { projectId } = useParams();
  const { isAdmin } = useProfil();
  const [admin, setAdmin] = useState(false);
  const [beneficeTotal, setBeneficeTotal] = useState(0);
  const [pourcentage, setPourcentage] = useState(80);
  const [remunerations, setRemunerations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [totalPointsMois, setTotalPointsMois] = useState(0);

  // Vérification admin au montage ou changement de projet
  useEffect(() => {
    if (typeof isAdmin === "function") {
      isAdmin(projectId)
        .then(result => setAdmin(result))
        .catch(() => setAdmin(false));
    } else {
      setAdmin(isAdmin);
    }
  }, [isAdmin, projectId]);

  // Chargement du bénéfice du mois
  useEffect(() => {
    if (!show) return;
    dashboardService.getProfitsGraphe(projectId, new Date().getFullYear())
      .then((profitsOverview) => {
        const moisCourantIndex = new Date().getMonth() + 1;
        const benefice = profitsOverview.find(
          item => item.month_movement === moisCourantIndex
        )?.total_profit || 0;
        setBeneficeTotal(benefice);
      })
      .catch(() => setBeneficeTotal(0));
  }, [show, projectId]);

  // Chargement des rémunérations filtrées
  useEffect(() => {
    if (!show) return;
    setLoading(true);
    taskService.getPaginated(projectId, 1, 100, { name: searchName })
      .then(result => {
        setRemunerations(result.data || []);
        setTotalPointsMois(result.total_points_mois || 0);
      })
      .catch(() => {
        setRemunerations([]);
        setTotalPointsMois(0);
      })
      .finally(() => setLoading(false));
  }, [show, projectId, searchName]);

  const montantPourcentage = Math.round((beneficeTotal * pourcentage) / 100);

  const calculerRemuneration = (pointsMembre) => {
    if (!totalPointsMois) return 0;
    return Math.round((pointsMembre / totalPointsMois) * montantPourcentage);
  };

  const handlePourcentageChange = (e) => {
    let val = Number(e.target.value);
    if (val < 0) val = 0;
    if (val > 100) val = 100;
    setPourcentage(val);
  };

  return (
    <Modal show={show} onHide={onClose} centered size="xl" className="remuneration-modal">
      <Modal.Header>
        <Modal.Title>Calcul de la rémunération</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Row>
          {/* Colonne gauche */}
          <Col md={4} xs={12}>
            <div className="remu-left">
              <div className="d-flex align-items-center mb-3">
                <i className="bi bi-calculator2 calculator-icon" />
              </div>
              <div className="mb-3">
                <div className="remu-label">Bénéfice total de ce mois (Ar):</div>
                <div className="benefice">{beneficeTotal.toLocaleString()}</div>
              </div>
              <Form.Group controlId="pourcentageInput" className="mb-3">
                <Form.Label className="remu-label">Pourcentage à répartir (%) :</Form.Label>
                <div className="d-flex align-items-center gap-2">
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      !admin ? (
                        <Tooltip id="tooltip-pourcentage">
                          Seuls les admins peuvent modifier ce champ
                        </Tooltip>
                      ) : <></>
                    }
                  >
                    <span style={{ width: "100%" }}>
                      <Form.Control
                        type="number"
                        value={pourcentage}
                        min={0}
                        max={100}
                        step={1}
                        onChange={handlePourcentageChange}
                        className="pourcent-input"
                        disabled={!admin}
                        style={!admin ? { background: "#eee", cursor: "not-allowed" } : {}}
                      />
                    </span>
                  </OverlayTrigger>
                </div>
              </Form.Group>
              <div className="remu-label">Montant réparti ({pourcentage}%) (Ar) :</div>
              <div className="montant">
                {montantPourcentage.toLocaleString()}
              </div>
              <div>
                <div className="remu-label">Total points du mois :</div>
                <div className="point-total">{totalPointsMois}</div>
              </div>
            </div>
          </Col>
          {/* Colonne droite */}
          <Col md={8} xs={12}>
            <div className="remu-right">
              <div className="d-flex align-items-center mb-3 justify-content-between flex-wrap">
                <h5 className="mb-0 fw-bold remu-title">
                  {searchName
                    ? `Résultat de la recherche `
                    : `Liste des membres et points de ce mois `
                  }
                </h5>
                <Form.Control
                  type="text"
                  className="search-member"
                  placeholder="Rechercher par nom ou prénom…"
                  value={searchName}
                  onChange={e => setSearchName(e.target.value)}
                  style={{ maxWidth: 250 }}
                  autoComplete="off"
                />
              </div>
              <div className="table-container">
                {loading ? (
                  <div className="py-4 text-center text-muted">
                    <div className="d-flex justify-content-center align-items-center">
                      <span className="spinner-border" role="status" aria-hidden="true"></span>
                      <span className="ms-2">Chargement…</span>
                    </div>
                  </div>
                ) : remunerations.length === 0 ? (
                  <div className="py-4 text-muted text-center">
                    {searchName
                      ? "Aucun membre ne correspond à la recherche."
                      : "Aucun employé ou points non disponibles ce mois-ci."}
                  </div>
                ) : (
                  <Table bordered hover size="sm" className="mb-0 bg-white">
                    <thead className="sticky-top">
                      <tr className="bg-white">
                        <th className="w-25 fw-bold text-dark">Employé</th>
                        <th className="text-center w-25 fw-bold text-dark">Points (mois)</th>
                        <th className="text-center w-25 fw-bold text-dark">Salaire net (Ar)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {remunerations.map((emp, idx) => (
                        <tr key={emp.user_id || `${emp.first_name} ${emp.last_name}`}
                          className={idx % 2 === 1 ? "row-alt" : ""}>
                          <td className="fw-500">{emp.first_name} {emp.last_name}</td>
                          <td className="text-center">{emp.total_points}</td>
                          <td className="salaire text-center">
                            {calculerRemuneration(emp.total_points).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </div>
            </div>
          </Col>
        </Row>
      </Modal.Body>
      <Modal.Footer>
        <Button className="btn-close btn-lg px-5 py-2" onClick={onClose}>
          Fermer
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RemunerationCalculModal;
