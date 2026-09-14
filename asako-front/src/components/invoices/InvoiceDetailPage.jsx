import React, { useEffect, useState, useCallback } from "react";
import { Card, Badge, Button, Row, Col, Table, OverlayTrigger, Tooltip, Spinner, ProgressBar } from "react-bootstrap";
import { useHistory, useParams } from "react-router-dom";
import invoiceService from "services/invoiceService";
import { changeDateFormat } from "utils/DateFormatter";
import { formatMGA } from "utils/NumberFormatter";
import ModifyInvoiceModal from "components/invoices/ModifyInvoiceModal";
import RemoveInvoiceModal from "components/invoices/RemoveInvoiceModal";
import "../../assets/css/projects/clients/invoice-detail.scss";

const InvoiceDetailPage = () => {
  const history = useHistory();
  const { projectId, invoiceId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showModifyModal, setShowModifyModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const fetchInvoiceDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await invoiceService.getInvoiceById(projectId, invoiceId);
      setInvoice(response.data || response);
      setSelectedInvoice(response.data || response);
    } catch (err) {
      setInvoice(null);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, invoiceId]);

  useEffect(() => { fetchInvoiceDetail(); }, [fetchInvoiceDetail]);

  const goBack = () => history.push(`/projects/${projectId}/invoices`);
  const handleDownloadPDF = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await invoiceService.downloadInvoicePDF(projectId, invoiceId);
    } catch (err) {
      alert("Impossible de télécharger le PDF.");
    } finally {
      setIsDownloading(false);
    }
  };
  const handleEditInvoice = (inv) => {
    setSelectedInvoice(inv);
    setShowModifyModal(true);
  };
  const handleCloseModifyModal = () => setShowModifyModal(false);
  const handleInvoiceUpdated = () => {
    fetchInvoiceDetail();
    handleCloseModifyModal();
  };
  const handleInvoiceDeleted = () => goBack();
  if (isLoading) {
    return (
      <div className="invoice-detail-page">
        <div className="state-container">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Chargement des détails de la facture...</p>
        </div>
      </div>
    );
  }
  if (!invoice) {
    return (
      <div className="invoice-detail-page">
        <div className="state-container">
          <p className="text-danger">Facture introuvable.</p>
          <Button variant="outline-secondary" onClick={goBack}>
            <i className="bi bi-arrow-left me-2"></i> Retour à la liste
          </Button>
        </div>
      </div>
    );
  }
  const isPaid = invoice.remaining_amount <= 0;
  const paymentPercentage =
    invoice.total_amount > 0
      ? Math.min(100, ((invoice.paid_amount / invoice.total_amount) * 100)).toFixed(2)
      : 0;

  return (
    <div className="invoice-detail-page">
      <div className="page-header d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div className="d-flex align-items-center">
          <Button variant="outline-secondary" size="sm" onClick={goBack} className="me-3 mr-3">
            <i className="bi bi-arrow-left"></i>
          </Button>
          <h2 className="h5 fw-bold mb-0">
            Détails de la Facture <span className="text-primary">{invoice.reference}</span>
          </h2>
        </div>
        <Button variant="primary" size="sm" onClick={handleDownloadPDF} disabled={isDownloading}>
          {isDownloading ? (
            <span className="d-flex align-items-center justify-content-center">
              <Spinner animation="border" size="sm" className="mr-2" />
              Téléchargement...
            </span>
          ) : (
            <span className="d-flex align-items-center justify-content-center">
              <i className="bi bi-download mr-2"></i>
              Télécharger PDF
            </span>
          )}
        </Button>
      </div>
      <Row className="g-4">
        {/* Colonne principale */}
        <Col lg={8}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-light d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Émise le :</div>
                <div className="fw-bold">{changeDateFormat(invoice.date, "LL")}</div>
              </div>
              <Badge bg={isPaid ? "success" : "warning"} className="fs-6">
                {isPaid ? "PAYÉE" : "IMPAYÉE"}
              </Badge>
            </Card.Header>
            <Card.Body>
              {/* Infos client */}
              <section className="mb-4">
                <h5 className="section-title">Informations Client & Projet</h5>
                <Row>
                  <Col sm={6}>
                   <p>
                      <strong>Client :</strong> {invoice.client_name || "Non renseigné"}
                   </p>
                      {invoice.client_phone && (
                        <p className="text-muted">
                          <i className="bi bi-telephone-fill me-1"></i> {invoice.client_phone}
                        </p>
                      )}
                  </Col>
                  <Col sm={6}>
                    <p><strong>Société :</strong> {invoice.project_name}</p>
                  </Col>
                </Row>
              </section>
              {/* Lignes d'items */}
              <section className="mb-4">
                <h5 className="section-title">Lignes de Facture</h5>
                <Table bordered hover size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>Désignation</th>
                      <th className="text-right">PU (Ar)</th>
                      <th className="text-right">Quantité</th>
                      <th className="text-right">Total (Ar)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items && invoice.items.length > 0 ? (
                      invoice.items.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.designation}</td>
                          <td className="text-right">{formatMGA(item.unit_price)}</td>
                          <td className="text-right">{item.quantity}</td>
                          <td className="text-right fw-bold">{formatMGA(item.unit_price * item.quantity)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="text-muted text-center">Aucun item</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </section>
              {/* Détails financiers */}
              <section className="mb-4">
                <h5 className="section-title">Détails Financiers</h5>
                <Table borderless size="sm">
                  <tbody>
                    <tr>
                      <td>Montant Total :</td>
                      <td className="text-right fw-bold">{formatMGA(invoice.total_amount)} Ar</td>
                    </tr>
                    <tr>
                      <td className="text-success">Montant Payé :</td>
                      <td className="text-right text-success fw-bold">{formatMGA(invoice.paid_amount)} Ar</td>
                    </tr>
                    <tr>
                      <td className="text-danger fw-bold border-top">Reste à Payer :</td>
                      <td className="text-right text-danger fw-bold border-top">{formatMGA(invoice.remaining_amount)} Ar</td>
                    </tr>
                  </tbody>
                </Table>
              </section>
              {/* Progression & Notes */}
              <section>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold">Progression du paiement</span>
                  <span className="fw-bold text-primary">{paymentPercentage}%</span>
                </div>
                <ProgressBar now={paymentPercentage} variant="primary" className="mb-3" />
                {invoice.notes && (
                  <div className="notes">
                    <h6 className="fw-semibold mb-2">Notes</h6>
                    <div className="p-3 bg-light border rounded small">{invoice.notes}</div>
                  </div>
                )}
              </section>
            </Card.Body>
          </Card>
        </Col>
        {/* Colonne secondaire */}
        <Col lg={4}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h5 className="section-title mb-3">Actions</h5>
              <div className="d-flex justify-center mb-2">
                <OverlayTrigger overlay={<Tooltip>Modifier la facture</Tooltip>}>
                  <Button variant="outline-primary" onClick={() => handleEditInvoice(invoice)}>
                    <i className="bi bi-pencil-square me-2"></i> Modifier
                  </Button>
                </OverlayTrigger>
                <OverlayTrigger overlay={<Tooltip>Supprimer la facture</Tooltip>}>
                <div>
                  <RemoveInvoiceModal invoice={invoice} onDeleted={handleInvoiceDeleted}>
                    <Button variant="outline-danger">
                      <i className="bi bi-trash me-2"></i> Supprimer
                    </Button>
                  </RemoveInvoiceModal>
                </div>
                </OverlayTrigger>
              </div>
              <h5 className="section-title mb-3">Historique</h5>
              <div className="small text-muted">
                <p>
                  <strong>Créée le : </strong>
                  {changeDateFormat(invoice.created_at, "LL")}
                </p>
                <p>
                  <strong>Modifiée le : </strong>
                  {changeDateFormat(invoice.updated_at, "LL")}
                </p>
              </div>
              {(invoice.signatory_name || invoice.signatory_position) && (
                <div className="mb-4">
                  <h5 className="section-title mb-3">Signataire</h5>
                    <div className="small text-muted">
                      <p>
                        <strong>Nom : </strong>
                          {invoice.signatory_name || "Non renseigné"}
                      </p>
                      <p>
                        <strong>Poste : </strong>
                        {invoice.signatory_position || "Non renseigné"}
                      </p>
                    </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <ModifyInvoiceModal
        show={showModifyModal}
        handleClose={handleCloseModifyModal}
        invoice={selectedInvoice}
        projectId={projectId}
        onSuccess={handleInvoiceUpdated}
      />
    </div>
  );
};

export default InvoiceDetailPage;
