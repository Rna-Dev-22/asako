import React, { useEffect, useState, useCallback } from "react";
import { Modal, Button, Form, Table, InputGroup, Spinner } from "react-bootstrap";
import clientsService from "services/clientsService";

export default function SelectClientModal({ show, onHide, projectId, onSelectClient }) {
    const [loading, setLoading] = useState(false);
    const [clients, setClients] = useState([]);
    const [query, setQuery] = useState("");
    const [filteredClients, setFilteredClients] = useState([]);

    // Récupération des clients
    const fetchClients = useCallback(async () => {
        try {
            setLoading(true);
            const result = await clientsService.getClientsByProjectId(projectId);
            const data = Array.isArray(result) ? result : (result?.data || []);
            setClients(data);
            setFilteredClients(data);
        } catch (err) {
            console.error("Erreur lors du chargement des clients:", err);
            setClients([]);
            setFilteredClients([]);
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        if (show && projectId) {
            fetchClients();
        }
    }, [show, projectId, fetchClients]);

    // Filtrage des clients
    useEffect(() => {
        if (!query.trim()) {
            setFilteredClients(clients);
        } else {
            const q = query.toLowerCase();
            const filtered = clients.filter((client) => {
                return (
                    (client.nom && client.nom.toLowerCase().includes(q)) ||
                    (client.prenom && client.prenom.toLowerCase().includes(q)) ||
                    (client.email && client.email.toLowerCase().includes(q)) ||
                    (client.telephone && client.telephone.toLowerCase().includes(q))
                );
            });
            setFilteredClients(filtered);
        }
    }, [query, clients]);

    const handleSelectClient = (client) => {
        if (onSelectClient) {
            const fullName = `${client.nom || ""} ${client.prenom || ""}`.trim();
            onSelectClient({
                id: client.id,
                name: fullName || client.nom || "Client",
                client: client
            });
        }
        handleClose();
    };

    const handleClose = () => {
        setQuery("");
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} centered dialogClassName="asako__modal product-modal">
            <Modal.Header>
                <Modal.Title>
                    Sélectionner un client
                </Modal.Title>
                <i className="bi bi-x-lg close-icon" style={{ cursor: "pointer" }} onClick={handleClose}></i>
            </Modal.Header>
            <Modal.Body>
                {/* Barre de recherche */}
                <InputGroup className="mb-3">
                    <InputGroup.Text>
                        <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control
                        placeholder="Rechercher par nom, prénom ou téléphone..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                        <Button variant="outline-secondary" onClick={() => setQuery("")}>
                            <i className="bi bi-x"></i>
                        </Button>
                    )}
                </InputGroup>

                {/* Liste des clients */}
                {loading ? (
                    <div className="text-center py-4">
                        <Spinner animation="border" />
                        <p className="mt-2">Chargement des clients...</p>
                    </div>
                ) : filteredClients.length === 0 ? (
                    <div className="alert alert-info text-center">
                        <i className="bi bi-info-circle me-2"></i>
                        {query ? "Aucun client trouvé avec ce critère" : "Aucun client disponible"}
                    </div>
                ) : (
                    <Table hover responsive className="mb-0">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Téléphone</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClients.map((client) => (
                                <tr key={client.id}>
                                    <td className="fw-bold">
                                        {`${client.nom || ""} ${client.prenom || ""}`.trim() || "N/A"}
                                    </td>
                                    <td>
                                        {client.telephone || "Non renseigné"}
                                    </td>
                                    <td className="text-center">
                                        <Button
                                            size="sm"
                                            variant="primary"
                                            onClick={() => handleSelectClient(client)}
                                        >
                                            <i className="bi bi-check-circle me-1"></i>
                                            Sélectionner
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    Annuler
                </Button>
            </Modal.Footer>
        </Modal>
    );
}