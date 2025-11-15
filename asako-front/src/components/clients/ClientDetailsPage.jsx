import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { 
  Row, 
  Col, 
  Card, 
  Tab, 
  Tabs, 
  Table, 
  Spinner
} from "react-bootstrap";
import { Pie } from "react-chartjs-2";
import clientsService from "services/clientsService";
import notifyService from "services/notifyService";
import "../../assets/css/clients/clients-list.scss"; 

const CHART_COLORS = ['#4709c2', '#00C49F', '#FFBB28', '#FF8042'];

const ClientOrderHistory = ({ orders, loading }) => {
  if (loading) {
    return <div className="text-center py-4"><Spinner animation="border" size="sm" /> Chargement de l'historique...</div>;
  }

  if (!orders || orders.length === 0) {
    return <p className="text-center py-4 text-muted">Aucun historique de commande trouvé pour ce client.</p>;
  }

  return (
    <Table striped bordered hover responsive size="sm" className="client-order-table">
      <thead>
        <tr>
          <th># Commande</th>
          <th>État de la commande</th>
          <th>Date Livraison</th>
          <th>Total (Ar)</th>
          <th>Statut Paiement</th>
        </tr>
      </thead>
      <tbody>
        {orders.map(order => <tr key={order.id}>
          <td>{order.id}</td>
          <td>{order.task_column_title}</td>
          <td>
              {order.delivery_date
                ? (() => {
                  const date = new Date(order.delivery_date);
                  const day = date.getDate();
                  const month = date.toLocaleString('fr-FR', { month: 'long' });
                  const year = date.getFullYear();
                  const monthCapitalized = month.charAt(0).toUpperCase() + month.slice(1);
                  return `${day} ${monthCapitalized} ${year}`;
                })()
              : 'Non spécifiée'}
          </td>
          <td>{new Intl.NumberFormat('fr-FR').format(order.price)}</td>
          <td>
            <span className={`badge bg-${order.is_paid ? 'success' : 'danger'}`}>
              {order.is_paid ? 'Payée' : 'Impayée'}
            </span>
          </td>
        </tr>)}
      </tbody>
    </Table>
  );
};

  const ClientStatistics = ({ orders }) => {
  if (!orders || orders.length === 0) {
    return <p className="text-center py-4 text-muted">Statistiques non disponibles sans historique de commande.</p>;
  }

  const totalOrders = orders.length;
  const paidOrders = orders.filter(o => o.is_paid).length;
  
  const productDistribution = orders.reduce((acc, order) => {
    const key = order.product_type || 'Non spécifié';
    acc[key] = (acc[key] || 0) + 1; 
    return acc;
  }, {});
  
  const PRODUCT_DATA = Object.keys(productDistribution).map(name => ({
    name: name,
    value: productDistribution[name],
  }));

  const pieData = {
    labels: PRODUCT_DATA.map(p => p.name),
    datasets: [{
      label: 'Nombre de commandes',
      data: PRODUCT_DATA.map(p => p.value),
      backgroundColor: CHART_COLORS.slice(0, PRODUCT_DATA.length), 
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
        <Card className={`text-center client-stat-card bg-${paidOrders === totalOrders ? 'success' : 'warning'} text-white`}> 
          <Card.Body>
            <h3>{paidOrders} / {totalOrders}</h3>
            <p className="mb-0">Commandes Payées (sur {totalOrders} au total)</p>
          </Card.Body>
        </Card>
      </Col>

      <Col md={12}>
        <h4>Distribution des types de produits commandés</h4>
        {PRODUCT_DATA.length > 0 ? (
          <div className="chart-pie-container"> 
            <Pie data={pieData} options={pieOptions} />
          </div>
        ) : (
          <p className="text-muted text-center">Aucun type de produit renseigné.</p>
        )}
      </Col>
    </Row>
  );
};

const ClientDetailsPage = () => {
  const { projectId, clientId } = useParams();
  const location = useLocation();
  const [client, setClient] = useState(null);
  const [orders, setOrders] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true); 

  const loadClientData = async (pId, cId) => {
    try {
      const clientResult = await clientsService.getClientById(pId, cId);
      setClient(clientResult.data);
      
      setLoadingOrders(true);
      const ordersResult = await clientsService.getOrdersByClient(pId, cId);
      setOrders(ordersResult.data);
    } catch (error) {
      console.error("Erreur lors du chargement des données client/commandes:", error);
      notifyService.error("Impossible de charger les données du client.");
      setClient(null); 
    } finally {
      setLoading(false);
      setLoadingOrders(false);
    }
  };

 useEffect(() => {
    if (projectId && clientId) {
      setLoading(true);
      loadClientData(projectId, clientId); 
    } else if (location.state?.client) {
      setClient(location.state.client);
      if (projectId) {
          loadClientData(projectId, clientId);
      }
      setLoading(false);
    }
  }, [projectId, clientId, location.state]);

  if (loading) {
    return (
      <div className="client-details-container loading-state text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden"></span>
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
              <ClientOrderHistory orders={orders} loading={loadingOrders} /> 
            </Card.Body>
          </Card>
        </Tab>
        <Tab eventKey="stats" title="Statistiques">
          <Card>
            <Card.Body>
              <ClientStatistics orders={orders} /> 
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
};

export default ClientDetailsPage;