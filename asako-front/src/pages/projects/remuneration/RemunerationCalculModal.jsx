import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Table, Row, Col, OverlayTrigger, Tooltip } from "react-bootstrap";
import dashboardService from "services/dashboardService";
import taskService from "services/taskService";
import { useParams } from "react-router-dom/cjs/react-router-dom.min";
import { useProfil } from "contexts/ProfilContext.jsx";
import { renderMoisAnnee } from 'helpers';
import "../../../assets/css/projects/cashing/remunerationCalculModal.scss";
import { formatMGA } from "utils/NumberFormatter";

const RemunerationCalculModal = ({ show, onClose, selectedMonth, selectedYear }) => {
  const { projectId } = useParams();
  const { isAdmin } = useProfil();
  const [admin, setAdmin] = useState(false);
  const [beneficeTotal, setBeneficeTotal] = useState(0);
  const [pourcentage, setPourcentage] = useState(80);
  const [remunerations, setRemunerations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");
  const [totalPointsMois, setTotalPointsMois] = useState(0);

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
    dashboardService.getProfitsGraphe(projectId, selectedYear)
      .then((profitsOverview) => {
        const benefice = profitsOverview.find(
          item => Number(item.month_movement) === Number(selectedMonth)
        )?.total_profit || 0;
        setBeneficeTotal(benefice);
      })
      .catch(() => setBeneficeTotal(0));
  }, [show, projectId, selectedYear, selectedMonth]);

  // Chargement des rémunérations filtrées
  useEffect(() => {
    if (!show) return;
    setLoading(true);
    taskService.getPaginated(
      projectId,
      1,
      100,
      { name: searchName },
      selectedYear,
      selectedMonth
    )
      .then(result => {
        setRemunerations(result.data || []);
        setTotalPointsMois(result.total_points_mois || 0);
      })
      .catch(() => {
        setRemunerations([]);
        setTotalPointsMois(0);
      })
      .finally(() => setLoading(false));
  }, [show, projectId, searchName, selectedYear, selectedMonth]);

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

  const isPerte = beneficeTotal <= 0;

  return (
    <Modal show={show} onHide={onClose} centered size="xl" className="remuneration-modal">
      <Modal.Header>
        <Modal.Title>
          Calcul de la rémunération&nbsp;
          (<span style={{ textTransform: "capitalize" }}>{renderMoisAnnee(selectedMonth, selectedYear)}</span>)
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Row>
          {/* Colonne gauche : bénéfice */}
          <Col md={4} xs={12}>
            <div className="remu-left">
              <div className="d-flex align-items-center mb-3">
                <i className="bi bi-calculator2 calculator-icon" />
              </div>
              <div className="mb-3">
                <div className="remu-label">Bénéfice total de ce mois (Ar):</div>
                <div className="benefice">{formatMGA(beneficeTotal)}</div>
              </div>
              {!isPerte && (
                <>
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
                {formatMGA(montantPourcentage)}
              </div>
              <div>
                <div className="remu-label">Total points du mois :</div>
                <div className="point-total">{totalPointsMois}</div>
              </div>
            </>
          )}
            </div>
          </Col>
          {/* Colonne droite : Alerte perte ou tableau */}
          <Col md={8} xs={12}>
            {isPerte ? (
              <div className="alert-perte-remu mx-auto mt-4">
                <div className="icon">
                  <i className="bi bi-emoji-frown"></i>
                </div>
                <div className="message">
                  <span className="title">Période déficitaire</span>
                  <p>
                    Ce mois-ci, l’entreprise a enregistré une <b>perte nette</b>.<br />
                    <span>
                      <b>Aucune prime</b> ni <b>salaire variable</b> ne pourra être distribué pour cette période.
                    </span>
                  </p>
                </div>
              </div>
            ) : (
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
                            {formatMGA(calculerRemuneration(emp.total_points))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </div>
            </div>
          )}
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
