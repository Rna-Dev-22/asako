import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Col, Row } from "react-bootstrap";

import ClientsCard from "components/clients/ClientsCard.jsx";
import NewClientsModal from "components/clients/NewClientsModal.jsx";
import clientsService from "services/clientsService";
import { useProfil } from "contexts/ProfilContext.jsx";
import ClientLoader from "components/clients/ClientLoader.jsx";

import "../../assets/css/clients/clients-list.scss";

const ClientsListPage = () => {
    const { projectId } = useParams();
    const { isAdminOrManagerOrCaissier } = useProfil();

    const [canAdd, setCanAdd] = useState(false);
    const [clients, setClients] = useState([]);
    const [search, setSearch] = useState("");
    const [onAddLoad, setOnAddLoad] = useState(false);
    const [onLoad, setOnLoad] = useState(true);

    const clearSearch = () => setSearch("");

    useEffect(() => {
        const check = async () => {
            const result = await isAdminOrManagerOrCaissier(projectId);
            setCanAdd(result);
        };
        check();
    }, [projectId, isAdminOrManagerOrCaissier]);

    const loadData = useCallback(() => {
        setOnLoad(true);
        clientsService
            .getClientsByProjectId(projectId)
            .then((result) => {
                if (Array.isArray(result)) {
                    setClients(result);
                } else if (result?.data && Array.isArray(result.data)) {
                    setClients(result.data);
                } else {
                    setClients([]);
                }
            })
            .catch((error) => console.error(error))
            .finally(() => setOnLoad(false));
    }, [projectId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const filteredClients =
        search.trim().length === 0
            ? Array.isArray(clients)
                ? clients
                : []
            : Array.isArray(clients)
              ? clients.filter((client) => {
                    const s = search.toLowerCase();
                    return (
                        (client.nom && client.nom.toLowerCase().includes(s)) ||
                        (client.id && String(client.id).includes(s)) ||
                        (client.telephone && client.telephone.toLowerCase().includes(s)) ||
                        (client.email && client.email.toLowerCase().includes(s))
                    );
                })
              : [];

    return (
        <div className="clients-list-container">
            <div className="row page-title-header">
                <div className="col-12">
                    <div className="page-header">
                        <h1>
                            Listes des <span className="clients-title-highlight">clients</span>
                        </h1>

                        <div className="clients-search-box">
                            <div className="clients-search-wrapper">
                                {search.length === 0 && <i className="bi bi-search search-icon" />}

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Recherche par nom, email, téléphone..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />

                                {search.length > 0 && (
                                    <button className="clear-search-btn" onClick={clearSearch}>
                                        <i className="bi bi-x clear-icon" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {canAdd && <NewClientsModal projectId={projectId} loadData={loadData} onLoad={setOnAddLoad} />}
                    </div>
                </div>
            </div>

            <Row>
                {onLoad ? (
                    Array(8)
                        .fill(null)
                        .map((_, index) => (
                            <Col md={3} key={index}>
                                <ClientLoader />
                            </Col>
                        ))
                ) : filteredClients.length === 0 ? (
                    <div className="empty-message">Aucun client disponible</div>
                ) : (
                    <>
                        {filteredClients.map((client) => (
                            <Col md={3} key={client.id}>
                                <ClientsCard client={client} loadData={loadData} />
                            </Col>
                        ))}
                        {onAddLoad && (
                            <Col md={3}>
                                <ClientLoader />
                            </Col>
                        )}
                    </>
                )}
            </Row>
        </div>
    );
};

export default ClientsListPage;
