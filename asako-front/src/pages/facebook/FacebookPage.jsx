import React, { useEffect, useState, useCallback } from "react";
import { Card, Button, Spinner, Alert, Row, Col, Badge } from "react-bootstrap";
import { useParams, useHistory } from "react-router-dom";
import getAxiosInstance from "config/axiosConfig";
import notifyService from "services/notifyService";
import "../../assets/css/facebook/facebook.scss";

const facebookAppId = "1503009857648959";

const FacebookPage = () => {
    const { projectId } = useParams();
    const history = useHistory();
    const [connected, setConnected] = useState(false);
    const [pages, setPages] = useState([]);
    const [selectedPage, setSelectedPage] = useState(null);
    const [savedPage, setSavedPage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [pageDetails, setPageDetails] = useState(null);

    const loadSavedPage = useCallback(async () => {
        setLoading(true);
        try {
            const response = await getAxiosInstance().get(`/v1/projects/${projectId}/facebook/page`);

            if (response.data && response.data.data) {
                setSavedPage(response.data.data);
                fetchPageDetails(response.data.data.page_id, response.data.data.page_access_token);
            }
        } catch (err) {
            if (err.response?.status !== 404) {
                console.error("Erreur lors du chargement:", err);
            }
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        const initFacebookSDK = () => {
            if (window.FB) {
                window.FB.init({
                    appId: facebookAppId,
                    cookie: true,
                    xfbml: true,
                    version: "v18.0",
                });
                loadSavedPage();
                return;
            }
            window.fbAsyncInit = function () {
                window.FB.init({
                    appId: facebookAppId,
                    cookie: true,
                    xfbml: true,
                    version: "v18.0",
                });
                loadSavedPage();
            };
            if (!document.getElementById("facebook-jssdk")) {
                const script = document.createElement("script");
                script.id = "facebook-jssdk";
                script.src = "https://connect.facebook.net/fr_FR/sdk.js";
                script.async = true;
                script.crossOrigin = "anonymous";
                document.body.appendChild(script);
            }
        };
        initFacebookSDK();
    }, [projectId, loadSavedPage]);

    const fetchPageDetails = (pageId, accessToken) => {
        const makeRequest = () => {
            if (!window.FB || !window.FB.api) {
                console.error("SDK Facebook non chargé");
                notifyService.warning("SDK Facebook en cours de chargement, veuillez patienter...");
                return;
            }
            window.FB.api(
                `/${pageId}`,
                "GET",
                {
                    fields: "id,name,picture.width(300).height(300),category,followers_count,unread_message_count,about,link,website,phone,emails,location",
                    access_token: accessToken,
                },
                function (response) {
                    if (response && !response.error) {
                        setPageDetails(response);
                    } else {
                        console.error("Erreur lors de la récupération des détails:", response.error);
                        if (response.error && response.error.code === 190) {
                            setError("Votre session Facebook a expiré. Veuillez vous reconnecter.");
                            setSavedPage(null);
                            setConnected(false);
                            setPages([]);
                            setSelectedPage(null);
                            setPageDetails(null);
                            return;
                        }
                        notifyService.error("Certaines informations de la page n'ont pas pu être chargées");
                    }
                },
            );
        };

        if (window.FB && window.FB.api) {
            makeRequest();
        } else {
            setTimeout(makeRequest, 1000);
        }
    };

    const handleConnectClick = () => {
        setError("");
        if (!window.FB || !window.FB.login) {
            setError("Le SDK Facebook n'est pas encore chargé. Merci de réessayer dans quelques secondes.");
            return;
        }

        window.FB.login(
            function (response) {
                if (response.authResponse) {
                    setConnected(true);
                    fetchUserPages(response.authResponse.accessToken);
                } else {
                    setError("Connexion à Facebook annulée.");
                }
            },
            {
                scope: "pages_show_list,pages_read_engagement,pages_read_user_content,pages_messaging",
            },
        );
    };

    const fetchUserPages = (accessToken) => {
        if (!window.FB || !window.FB.api) {
            setError("SDK Facebook non disponible");
            return;
        }

        window.FB.api("/me/accounts", "GET", { access_token: accessToken }, function (response) {
            if (response && !response.error) {
                setPages(response.data || []);
                if (response.data && response.data.length === 0) {
                    setError("Aucune page Facebook trouvée sur votre compte.");
                }
            } else {
                setError("Erreur lors de la récupération des pages Facebook.");
            }
        });
    };

    const handleSelectPage = (page) => {
        setSelectedPage(page);
        fetchPageDetails(page.id, page.access_token);
    };

    const handleSavePage = async () => {
        if (!selectedPage) {
            notifyService.error("Veuillez sélectionner une page");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                page_id: selectedPage.id,
                page_name: selectedPage.name,
                page_access_token: selectedPage.access_token,
            };

            const response = await getAxiosInstance().post(`/v1/projects/${projectId}/facebook/pages`, payload);

            notifyService.success("Page Facebook enregistrée avec succès !");
            setSavedPage(response.data.data);
            setConnected(false);
            setPages([]);
            setSelectedPage(null);
            fetchPageDetails(response.data.data.page_id, response.data.data.page_access_token);
        } catch (err) {
            console.error("Erreur lors de la sauvegarde:", err);
            const errorMessage =
                err.response?.data?.message || err.response?.data?.errors || "Erreur lors de la sauvegarde de la page";
            notifyService.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDisconnect = () => {
        setSavedPage(null);
        setPageDetails(null);
        setConnected(false);
        setPages([]);
        setSelectedPage(null);
        notifyService.success("Déconnexion réussie");
    };

    const handleRefresh = () => {
        if (savedPage) {
            setPageDetails(null);
            fetchPageDetails(savedPage.page_id, savedPage.page_access_token);
            notifyService.success("Actualisation en cours...");
        }
    };

    if (loading) {
        return (
            <div className="container mt-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Chargement...</p>
            </div>
        );
    }

    return (
        <div className="facebook-page-container">
            {error && (
                <Alert variant="danger" dismissible onClose={() => setError("")}>
                    {error}
                </Alert>
            )}

            {/* Affichage de la page sauvegardée */}
            {savedPage && (
                <Card className="facebook-dashboard-card shadow-sm border-0">
                    {/* Header avec actions */}
                    <Card.Header className="facebook-header bg-white border-bottom">
                        <div className="d-flex align-items-center">
                            <div className="header-icon-wrapper">
                                <i className="bi bi-facebook"></i>
                            </div>
                            <div>
                                <h5 className="mb-0 fw-bold text-dark">Page Facebook Connectée</h5>
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            <Button variant="outline-primary" size="sm" onClick={handleRefresh} className="btn-action">
                                <i className="bi bi-arrow-clockwise me-1"></i>
                                Actualiser
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={handleDisconnect}
                                className="btn-action"
                            >
                                <i className="bi bi-x-circle me-1"></i>
                                Déconnecter
                            </Button>
                        </div>
                    </Card.Header>

                    <Card.Body className="p-0 facebook-body">
                        {pageDetails ? (
                            <Row className="g-0 h-100">
                                {/* Colonne gauche - Photo et infos principales */}
                                <Col lg={4} className="bg-light border-end">
                                    <div className="left-column-content">
                                        {/* Photo de profil et nom */}
                                        <div className="text-center profile-section">
                                            {pageDetails.picture && (
                                                <div className="profile-img-wrapper">
                                                    <img
                                                        src={pageDetails.picture.data.url}
                                                        alt={pageDetails.name}
                                                        className="profile-img"
                                                    />
                                                </div>
                                            )}
                                            <h5 className="profile-name">{pageDetails.name}</h5>
                                            {pageDetails.category && (
                                                <Badge bg="secondary" className="category-badge">
                                                    <i className="bi bi-tag-fill me-1"></i>
                                                    {pageDetails.category}
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Statistiques avec design moderne */}
                                        <div className="stats-section">
                                            <Row className="g-2">
                                                {pageDetails.followers_count !== undefined && (
                                                    <Col xs={6}>
                                                        <div className="stat-card stat-card-followers">
                                                            <i className="bi bi-people-fill stat-icon"></i>
                                                            <div className="stat-value">
                                                                {pageDetails.followers_count.toLocaleString()}
                                                            </div>
                                                            <small className="stat-label">Abonnés</small>
                                                        </div>
                                                    </Col>
                                                )}
                                                {/* Section messages non lus */}
                                                {pageDetails.unread_message_count !== undefined && (
                                                    <Col xs={6}>
                                                        <div className="stat-card stat-card-inbox">
                                                            <i className="bi bi-inbox stat-icon"></i>
                                                            <div className="stat-value">
                                                                {pageDetails.unread_message_count}
                                                            </div>
                                                            <small className="stat-label">Nouveaux messages</small>
                                                        </div>
                                                    </Col>
                                                )}
                                            </Row>
                                        </div>

                                        {/* Actions rapides */}
                                        <div className="d-grid gap-2"></div>
                                    </div>
                                </Col>

                                {/* Colonne droite - Informations détaillées */}
                                <Col lg={8} className="bg-white">
                                    <div className="right-column-content">
                                        {/* Section titre */}
                                        <div className="info-header">
                                            <h6 className="info-title">
                                                <i className="bi bi-info-circle me-2"></i>
                                                Informations de la page
                                            </h6>
                                            <div className="info-separator"></div>
                                        </div>

                                        <div className="info-list">
                                            {/* Coordonnées */}
                                            {(pageDetails.location || pageDetails.address) && (
                                                <div className="info-item">
                                                    <div className="d-flex align-items-start">
                                                        <div className="info-icon-wrapper">
                                                            <i className="bi bi-geo-alt"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="info-label">Coordonnées</div>
                                                            <div className="info-value">
                                                                {pageDetails.location
                                                                    ? [
                                                                          pageDetails.location.street,
                                                                          pageDetails.location.city,
                                                                          pageDetails.location.country,
                                                                      ]
                                                                          .filter(Boolean)
                                                                          .join(", ")
                                                                    : pageDetails.address || "Non renseignée"}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* À propos */}
                                            {pageDetails.about && (
                                                <div className="info-item">
                                                    <div className="d-flex align-items-start">
                                                        <div className="info-icon-wrapper">
                                                            <i className="bi bi-info-circle"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="info-label">À propos</div>
                                                            <div className="info-value">{pageDetails.about}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Site web */}
                                            {pageDetails.website && (
                                                <div className="info-item">
                                                    <div className="d-flex align-items-start">
                                                        <div className="info-icon-wrapper">
                                                            <i className="bi bi-globe"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="info-label">Site web</div>
                                                            <a
                                                                href={pageDetails.website}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="info-link"
                                                            >
                                                                {pageDetails.website}
                                                                <i className="bi bi-box-arrow-up-right ms-2"></i>
                                                            </a>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Téléphone */}
                                            {pageDetails.phone && (
                                                <div className="info-item">
                                                    <div className="d-flex align-items-start">
                                                        <div className="info-icon-wrapper">
                                                            <i className="bi bi-telephone"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="info-label">Téléphone</div>
                                                            <div className="info-value">
                                                                <a
                                                                    href={`tel:${pageDetails.phone}`}
                                                                    className="text-dark text-decoration-none"
                                                                >
                                                                    {pageDetails.phone}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Email */}
                                            {pageDetails.emails && pageDetails.emails.length > 0 && (
                                                <div className="info-item">
                                                    <div className="d-flex align-items-start">
                                                        <div className="info-icon-wrapper">
                                                            <i className="bi bi-envelope"></i>
                                                        </div>
                                                        <div className="flex-grow-1">
                                                            <div className="info-label">Email</div>
                                                            <div className="info-value">
                                                                <a
                                                                    href={`mailto:${pageDetails.emails[0]}`}
                                                                    className="info-link"
                                                                >
                                                                    {pageDetails.emails[0]}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Section actions supplémentaires */}
                                        <div className="actions-section">
                                            <h6 className="actions-title">
                                                <i className="bi bi-lightning-charge me-2"></i>
                                                Actions rapides
                                            </h6>
                                            <div className="d-flex flex-wrap gap-2">
                                                {pageDetails.link && (
                                                    <Button
                                                        variant="primary"
                                                        href={pageDetails.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="d-flex align-items-center justify-content-center"
                                                    >
                                                        <i className="bi bi-box-arrow-up-right me-2"></i>
                                                        Voir sur Facebook
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    className="d-flex align-items-center"
                                                    onClick={() =>
                                                        history.push(`/projects/${projectId}/facebook/messages`)
                                                    }
                                                >
                                                    <i className="bi bi-chat-dots me-2"></i>
                                                    Messages
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        ) : (
                            <div className="loading-container">
                                <Spinner animation="border" variant="primary" className="loading-spinner" />
                                <p className="text-muted mt-3 mb-0">Chargement des informations de la page...</p>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}

            {/* Bouton de connexion */}
            {!savedPage && !connected && (
                <Card className="shadow-sm connect-card">
                    <Card.Body className="text-center py-5">
                        <i className="bi bi-facebook connect-icon"></i>
                        <h5 className="mt-3 mb-4">Connectez votre page Facebook</h5>
                        <Button variant="primary" size="lg" onClick={handleConnectClick}>
                            <i className="bi bi-facebook me-2"></i>
                            Se connecter avec Facebook
                        </Button>
                    </Card.Body>
                </Card>
            )}

            {/* Liste des pages disponibles */}
            {pages.length > 0 && !savedPage && (
                <Card className="mt-4 shadow-sm">
                    <Card.Header className="bg-light">
                        <h5 className="mb-0">
                            <i className="bi bi-list-ul me-2"></i>
                            Sélectionnez une page Facebook
                        </h5>
                    </Card.Header>
                    <Card.Body>
                        <div className="list-group">
                            {pages.map((page) => (
                                <div
                                    key={page.id}
                                    className={`list-group-item list-group-item-action facebook-page-list-item ${
                                        selectedPage?.id === page.id ? "active" : ""
                                    }`}
                                    onClick={() => handleSelectPage(page)}
                                >
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 className="mb-1">{page.name}</h6>
                                            <small>ID: {page.id}</small>
                                        </div>
                                        {selectedPage?.id === page.id && (
                                            <i className="bi bi-check-circle-fill text-success facebook-check-icon"></i>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedPage && (
                            <div className="mt-4 text-center">
                                <Button variant="success" size="lg" onClick={handleSavePage} disabled={saving}>
                                    {saving ? (
                                        <>
                                            <Spinner animation="border" size="sm" className="me-2" />
                                            Enregistrement en cours...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-check-circle me-2"></i>
                                            Enregistrer cette page
                                        </>
                                    )}
                                </Button>
                            </div>
                        )}
                    </Card.Body>
                </Card>
            )}

            {connected && pages.length === 0 && !savedPage && (
                <Alert variant="warning" className="mt-4">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Aucune page Facebook trouvée sur votre compte.
                </Alert>
            )}
        </div>
    );
};

export default FacebookPage;
