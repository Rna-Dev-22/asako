import React, { useEffect, useState, useCallback } from "react";
import { Card, Table, Button, OverlayTrigger, Tooltip, Badge, Spinner } from "react-bootstrap";
import { useHistory, useParams } from "react-router-dom";
import invoiceService from "services/invoiceService";
import AsakoPagination from "components/AsakoPagination.jsx";
import { changeDateFormat } from "utils/DateFormatter";
import { formatMGA } from "utils/NumberFormatter";
import ModifyInvoiceModal from "components/invoices/ModifyInvoiceModal";
import RemoveInvoiceModal from "components/invoices/RemoveInvoiceModal"; 
import NewInvoiceModal from "components/invoices/NewInvoiceModal"; 
import "../../../src/assets/css/projects/clients/invoice.scss";

const InvoiceListPage = () => {
  const history = useHistory();
  const { projectId } = useParams();

  const [invoices, setInvoices] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ page: 1, per_page: 6 });
  const [pagination, setPagination] = useState({});

  const [showModifyModal, setShowModifyModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false); 
  const [loadDownload, setLoadDownload] = useState(null);

  const fetchInvoices = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await invoiceService.getInvoicesByProject(projectId, filters);
      setInvoices(response.data || []);
      setPagination(response.pagination || {});
    } catch (err) {
      console.error("Erreur lors du chargement des factures :", err);
      setInvoices([]);
    } finally {
      setIsLoading(false);
    }
  }, [projectId, filters]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const goToInvoiceDetail = (invoiceId) => {
    history.push(`/projects/${projectId}/invoices/${invoiceId}`);
  };

  const handleAddInvoice = () => {
    setShowCreateModal(true);
  };
  
  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
  };
  
  const handleInvoiceCreated = () => {
    fetchInvoices(); 
    handleCloseCreateModal();
  };

  const handleEditInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowModifyModal(true);
  };

  const handleCloseModifyModal = () => {
    setShowModifyModal(false);
    setSelectedInvoice(null);
  };

  const handleInvoiceUpdated = () => {
    fetchInvoices();
    handleCloseModifyModal();
  };

  const handleDownloadPdf = async (invoiceId) => {
    if (loadDownload) return;
    setLoadDownload(invoiceId);
    try {
      await invoiceService.downloadInvoicePDF(projectId, invoiceId);
    } catch (err) {
      console.error("Erreur lors du téléchargement du PDF :", err);
      alert("Impossible de télécharger le PDF.");
    } finally{
      setLoadDownload(null);
    }
  };

  const getStatusBadge = (remainingAmount) => {
    const isPaid = remainingAmount <= 0;
    return (
      <Badge className={isPaid ? "bg-success" : "bg-warning text-dark"}>
        {isPaid ? "Payée" : "Non Payée"}
      </Badge>
    );
  };

  return (
    <div className="invoice-page">
      <div className="page-title-header row">
         <div className="page-header">
          <h1 className="page-title">Liste des <span>factures</span></h1>
          <Button 
            className="asako-btn asako-btn-primary-reverse d-flex align-items-center text-nowrap btn-align-tasks" 
            onClick={handleAddInvoice}
          >
            <i className="bi bi-plus-circle btn-icon-spacer"></i>
            Ajouter facture
          </Button>
        </div>
      </div>

      <Card className="order-card mb-4 task-order-list-card">
        <Card.Header className="card-header-styled">
          <h5 className="mb-0">Factures enregistrées</h5>
        </Card.Header>

        <Card.Body className="p-0">
          <Table hover responsive className="invoice-table mb-0">
            <thead>
              <tr>
                <th>Réf.</th>
                <th>Client</th>
                <th>Date</th>
                <th className="text-center">Statut</th>
                <th className="text-right">Montant Total(Ar)</th>
                <th className="text-center action-column">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-4">
                    Chargement des factures...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    <i className="bi bi-info-circle me-2"></i>Aucune facture trouvée pour ce projet.
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>
                      <span
                        className="pointer text-primary fw-bold invoice-ref-link"
                        onClick={() => goToInvoiceDetail(invoice.id)}
                      >
                        #{invoice.reference}
                      </span>
                    </td>
                    <td>{invoice.client?.nom || invoice.client_name || "Non renseigné"}</td>
                    <td>{changeDateFormat(invoice.date, "DD/MM/YYYY") || "Non renseigné"}</td>
                    <td className="text-center">
                      {getStatusBadge(invoice.remaining_amount || 0)}
                    </td>
                    <td className="text-end fw-bold">
                      {formatMGA(invoice.total_amount || 0)}
                    </td>
                    <td className="text-center actions-cell d-flex justify-center">
                      {/* Bouton Détails */}
                      <OverlayTrigger placement="top" overlay={<Tooltip>Détails</Tooltip>}>
                        <button
                          className="asako-btn-icon asako-btn-secondary me-2"
                          onClick={() => goToInvoiceDetail(invoice.id)}
                        >
                          <i className="bi bi-eye-fill"></i>
                        </button>
                      </OverlayTrigger>

                      {/* Bouton Modifier */}
                      <OverlayTrigger placement="top" overlay={<Tooltip>Modifier</Tooltip>}>
                        <button
                          className="asako-btn-icon asako-btn-primary me-2"
                          onClick={() => handleEditInvoice(invoice)}
                        >
                          <i className="bi bi-pencil-square"></i>
                        </button>
                      </OverlayTrigger>

                      {/* Bouton Télécharger PDF */}
                      <OverlayTrigger placement="top" overlay={<Tooltip>Télécharger PDF</Tooltip>}>
                      {loadDownload === invoice.id ?<Spinner animation="border" size="sm" className="me-2" />:
                        (
                        <button
                          className="asako-btn-icon asako-btn-success me-2"
                          onClick={() => handleDownloadPdf(invoice.id)}
                        >
                          <i className="bi bi-download"></i>
                        </button>)
                      }
                      </OverlayTrigger>

                      {/* Bouton Supprimer */}
                      <OverlayTrigger placement="top" overlay={<Tooltip>Supprimer</Tooltip>}>
                        <span>
                          <RemoveInvoiceModal
                            invoice={invoice}
                            onDeleted={fetchInvoices} 
                          >
                            <button className="asako-btn-icon asako-btn-danger">
                              <i className="bi bi-trash-fill"></i>
                            </button>
                         </RemoveInvoiceModal>
                        </span>
                      </OverlayTrigger>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>

        {invoices.length > 0 && (
          <Card.Footer className="bg-white border-0">
            <AsakoPagination
              pagination={pagination}
              page={filters.page}
              setPage={(p) => setFilters({ ...filters, page: p })}
            />
          </Card.Footer>
        )}
      </Card>

      {/* Modal de modification */}
      <ModifyInvoiceModal
        show={showModifyModal}
        handleClose={handleCloseModifyModal}
        invoice={selectedInvoice}
        projectId={projectId}
        onSuccess={handleInvoiceUpdated}
      />
      
      {/* Modale de Création */}
      <NewInvoiceModal
        show={showCreateModal}
        onClose={handleCloseCreateModal}
        projectId={projectId}
        onSuccess={handleInvoiceCreated}
      />
    </div>
  );
};

export default InvoiceListPage;