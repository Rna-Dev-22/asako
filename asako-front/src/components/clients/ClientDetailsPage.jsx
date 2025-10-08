import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { 
  Row, 
  Col, 
  Card, 
  Tab, 
  Tabs, 
  Table 
} from "react-bootstrap";
import { Pie } from "react-chartjs-2";
import "../../assets/css/clients/clients-list.scss"; 

const STATIC_ORDERS = [
  { id: 101, date: '2025-09-01', total: 150.00, statut: 'Livrée' },
  { id: 102, date: '2025-09-15', total: 45.50, statut: 'Annulée' },
  { id: 103, date: '2025-10-02', total: 225.99, statut: 'En cours' },
  { id: 104, date: '2025-10-05', total: 30.00, statut: 'Livrée' },
];

const PRODUCT_DATA = [
  { name: 'Produit A (Café)', value: 3 },
  { name: 'Produit B (Thé)', value: 1 },
  { name: 'Produit C (Jus)', value: 1 },
];

const CHART_COLORS = ['#4709c2', '#00C49F', '#FFBB28', '#FF8042'];

const STATIC_STATS = {
  totalOrders: STATIC_ORDERS.filter(o => o.statut === 'Livrée').length,
};

const ClientOrderHistory = () => (
  <Table striped bordered hover responsive size="sm">
    <thead>
      <tr>
        <th># Commande</th>
        <th>Date</th>
        <th>Total</th>
        <th>Statut</th>
      </tr>
    </thead>
    <tbody>
      {STATIC_ORDERS.map(order => (
        <tr key={order.id}>
          <td>{order.id}</td>
          <td>{order.date}</td>
          <td>{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'USD' }).format(order.total)}</td>
          <td>
            <span className={`badge bg-${
              order.statut === 'Livrée' ? 'success' : 
              order.statut === 'Annulée' ? 'danger' : 
              'warning'
            }`}>
              {order.statut}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  </Table>
);

const ClientStatistics = () => {
  const pieData = {
    labels: PRODUCT_DATA.map(p => p.name),
    datasets: [{
      label: 'Quantité commandée',
      data: PRODUCT_DATA.map(p => p.value),
      backgroundColor: CHART_COLORS,
      hoverBackgroundColor: CHART_COLORS.map(c => c + 'AA'),
      borderWidth: 1,
    }]
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) label += ': ';
            label += context.parsed;
            return label + ' unités';
          }
        }
      }
    }
  };

  return (
    <Row className="align-items-center">
      <Col md={12} className="mb-4">
        <Card className="text-center client-stat-card bg-info text-white"> 
          <Card.Body>
            <h3>{STATIC_STATS.totalOrders}</h3>
            <p className="mb-0">Commandes Livrées (sur {STATIC_ORDERS.length} au total)</p>
          </Card.Body>
        </Card>
      </Col>

      <Col md={12}>
        <h4>Distribution des produits commandés</h4>
        <div className="chart-pie-container"> 
          <Pie data={pieData} options={pieOptions} />
        </div>
      </Col>
    </Row>
  );
};

const ClientDetailsPage = () => {
  const { clientId } = useParams();
  const location = useLocation();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (location.state && location.state.client) {
      setClient(location.state.client);
    }
    setLoading(false);
  }, [location.state]);

  if (loading) {
    return (
      <div className="client-details-container loading-state text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
        <p className="mt-2">Chargement des détails du client...</p>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="client-details-container error-state">
        <h2 className="text-danger">Erreur: Client non trouvé (ID: {clientId})</h2>
      </div>
    );
  }

  return (
    <div className="client-details-container"> 
      <h2 className="client-page-title mb-4">
        Fiche Client : <span className="client-name-title">{client.nom}</span>
      </h2>    
      {/* 1. Informations Personnelles */}
      <Card className="mb-4">
        <Card.Header className="h5 card-header-visible">Informations Personnelles</Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <p className="mb-2"><strong>Nom :</strong> {client.nom}</p>
              <p className="mb-2"><strong>Email :</strong> {client.email || "Non renseigné"}</p>
            </Col>
            <Col md={6}>
              <p className="mb-2"><strong>Téléphone :</strong> {client.telephone || "Non renseigné"}</p>
              <p className="mb-2"><strong>Adresse :</strong> {client.adresse || "Non renseignée"}</p>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 2. Onglets Historique et Statistiques */}
      <Tabs defaultActiveKey="history" id="client-tabs" className="mb-3">
        <Tab eventKey="history" title="Historique de Commandes">
          <Card>
            <Card.Body>
              <ClientOrderHistory />
            </Card.Body>
          </Card>
        </Tab>
        <Tab eventKey="stats" title="Statistiques">
          <Card>
            <Card.Body>
              <ClientStatistics />
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default ClientDetailsPage;