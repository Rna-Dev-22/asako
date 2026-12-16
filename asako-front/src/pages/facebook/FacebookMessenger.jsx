import React, { useEffect, useState, useRef, useCallback } from "react";
import { Card, Button, Spinner, Badge, Form, InputGroup, ListGroup, Alert } from "react-bootstrap";
import notifyService from "services/notifyService";
import getAxiosInstance from "config/axiosConfig";
import { useParams, useHistory } from "react-router-dom";
import "../../assets/css/facebook/messenger.scss";

const FacebookMessenger = ({ pageId, pageAccessToken, pageName }) => {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sendingMessage, setSendingMessage] = useState(false);
    const [messageText, setMessageText] = useState("");
    const [clients, setClients] = useState([]);
    const [search, setSearch] = useState("");
    const [newMessagesNotification, setNewMessagesNotification] = useState(null);
    const pollingIntervalRef = useRef(null);
    const messagesEndRef = useRef(null);
    const { projectId } = useParams();
    const isMounted = useRef(true);
    const history = useHistory();

    const firstUserMessage = messages.find((msg) => msg.from?.id !== pageId && msg.senderInfo?.name);

    useEffect(() => {
        async function fetchClients() {
            try {
                const res = await getAxiosInstance().get(`/v1/projects/${projectId}/shop-clients`);
                if (!isMounted.current) return;
                setClients(
                    res.data.data.map((cl) => ({
                        id: cl.id,
                        prenom: cl.prenom,
                        nom: cl.nom,
                        fullName: `${cl.prenom} ${cl.nom}`.trim(),
                    })),
                );
            } catch {}
        }
        fetchClients();
    }, [projectId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, selectedConversation]);

    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "auto" });
        }
    };

    // Toujours les dernières fonctions/valeurs : l'intervalle de polling n'est créé qu'une fois
    const latestRef = useRef({});

    const startPolling = useCallback(() => {
        pollingIntervalRef.current = setInterval(() => {
            const { fetchConversations, fetchMessages, selectedConversation } = latestRef.current;
            fetchConversations(true);
            if (selectedConversation) fetchMessages(selectedConversation.id, true);
        }, 1200);
    }, []);

    const clearSearch = () => setSearch("");

    const handleManualRefresh = () => {
        fetchConversations(false);
        if (selectedConversation) fetchMessages(selectedConversation.id, false);
        notifyService.success("Actualisation en cours...");
    };

    const fetchConversations = (silent = false) => {
        if (!window.FB) return;
        if (!silent) setLoading(true);
        window.FB.api(
            `/${pageId}/conversations`,
            "GET",
            {
                fields: "id,participants,updated_time,message_count,unread_count,snippet",
                access_token: pageAccessToken,
            },
            function (response) {
                if (!isMounted.current) return;
                if (response && !response.error) {
                    const convs = response.data || [];
                    if (conversations.length > 0) {
                        const newUnreadCount = convs.reduce((sum, conv) => {
                            const oldConv = conversations.find((c) => c.id === conv.id);
                            if (oldConv && conv.unread_count > oldConv.unread_count) {
                                return sum + (conv.unread_count - oldConv.unread_count);
                            } else if (!oldConv && conv.unread_count > 0) {
                                return sum + conv.unread_count;
                            }
                            return sum;
                        }, 0);
                        if (newUnreadCount > 0) {
                            setNewMessagesNotification(`Vous avez reçu ${newUnreadCount} nouveau(x) message(s) !`);
                            setTimeout(() => setNewMessagesNotification(null), 4500);
                        }
                    }
                    if (convs.length > 0) fetchParticipantsDetails(convs, silent);
                    else if (isMounted.current) setConversations([]);
                } else {
                    if (!silent) notifyService.error("Erreur lors du chargement des conversations");
                }
                if (!silent && isMounted.current) setLoading(false);
            },
        );
    };

    useEffect(() => {
        isMounted.current = true;
        if (pageId && pageAccessToken) {
            latestRef.current.fetchConversations();
            startPolling();
        }
        return () => {
            isMounted.current = false;
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
        };
    }, [pageId, pageAccessToken, startPolling]);

    const fetchParticipantsDetails = (convs, silent = false) => {
        if (convs.length === 0) {
            setConversations([]);
            return;
        }
        let processedCount = 0;
        const totalConvs = convs.length;
        convs.forEach((conv, index) => {
            if (!conv.participants?.data) {
                processedCount++;
                convs[index].participantInfo = { id: null, name: "Utilisateur", picture: null };
                if (processedCount === totalConvs) setConversations([...convs]);
                return;
            }
            const userParticipant = conv.participants.data.find((p) => p.id !== pageId);
            if (!userParticipant) {
                processedCount++;
                convs[index].participantInfo = { id: null, name: "Utilisateur", picture: null };
                if (processedCount === totalConvs) setConversations([...convs]);
                return;
            }
            window.FB.api(
                `/${userParticipant.id}`,
                "GET",
                { fields: "name,picture.type(large)", access_token: pageAccessToken },
                function (response) {
                    let participantName = response?.name || "Utilisateur";
                    window.FB.api(
                        `/${conv.id}`,
                        "GET",
                        { fields: "messages{from}", access_token: pageAccessToken },
                        function (msgResponse) {
                            if (msgResponse && !msgResponse.error && msgResponse.messages?.data?.length > 0) {
                                const firstUserMessage = msgResponse.messages.data.find(
                                    (msg) => msg.from?.id !== pageId,
                                );
                                if (firstUserMessage) participantName = firstUserMessage.from?.name || participantName;
                                const lastMsg = msgResponse.messages.data[0];
                                conv.snippet_sender_id = lastMsg?.from?.id || null;
                            } else {
                                conv.snippet_sender_id = null;
                            }
                            convs[index].participantInfo = {
                                id: userParticipant.id,
                                name: participantName,
                                picture: response?.picture || null,
                            };
                            processedCount++;
                            if (processedCount === totalConvs && isMounted.current) {
                                setConversations([...convs]);
                                if (selectedConversation) {
                                    const updatedSelectedConv = convs.find((c) => c.id === selectedConversation.id);
                                    if (updatedSelectedConv) setSelectedConversation(updatedSelectedConv);
                                }
                            }
                        },
                    );
                },
            );
        });
    };

    const handleSelectConversation = (conversation) => {
        setSelectedConversation(conversation);
        fetchMessages(conversation.id);
        setConversations((convs) => convs.map((c) => (c.id === conversation.id ? { ...c, unread_count: 0 } : c)));
        setTimeout(scrollToBottom, 200);
    };

    const fetchMessages = (conversationId, silent = false) => {
        if (!window.FB) return;
        if (!silent) setLoadingMessages(true);
        window.FB.api(
            `/${conversationId}`,
            "GET",
            {
                fields: "messages{id,message,from,created_time,attachments}",
                access_token: pageAccessToken,
            },
            function (response) {
                if (response && !response.error && response.messages) {
                    const msgs = response.messages.data || [];
                    fetchSendersInfo(msgs, silent);
                } else {
                    if (!silent) notifyService.error("Erreur lors du chargement des messages");
                }
                if (!silent) setLoadingMessages(false);
            },
        );
    };

    const fetchSendersInfo = (msgs, silent = false) => {
        let processedCount = 0;
        const totalMsgs = msgs.length;
        if (totalMsgs === 0) {
            setMessages([]);
            return;
        }
        msgs.forEach((msg, index) => {
            if (msg.from && msg.from.id && msg.from.id !== pageId) {
                window.FB.api(
                    `/${msg.from.id}`,
                    "GET",
                    { fields: "name,picture.type(large)", access_token: pageAccessToken },
                    function (response) {
                        if (!isMounted.current) return;
                        processedCount++;
                        msgs[index].senderInfo =
                            response && !response.error
                                ? { id: msg.from.id, name: response.name, picture: response.picture }
                                : { id: msg.from.id, name: msg.from.name || "Utilisateur", picture: null };
                        if (processedCount === totalMsgs && isMounted.current) setMessages([...msgs]);
                    },
                );
            } else {
                processedCount++;
                msgs[index].senderInfo = {
                    id: pageId,
                    name: pageName,
                    picture: null,
                    isPage: true,
                };
                if (processedCount === totalMsgs) setMessages([...msgs]);
            }
        });
    };

    const handleAddAsClient = async (participant) => {
        try {
            const fullName = participant.name || "Utilisateur Facebook";
            const nameParts = fullName.trim().split(" ");
            const prenom = nameParts.length > 1 ? nameParts[0] : "";
            const nom = nameParts.length > 1 ? nameParts.slice(1).join(" ") : nameParts[0];
            await getAxiosInstance().post(`/v1/projects/${projectId}/shop-clients/quick-add`, {
                nom,
                prenom,
                email: null,
                telephone: null,
                adresse: null,
            });
            notifyService.success("Client ajouté avec succès !");
            setClients((prev) => [...prev, { prenom, nom, fullName: `${prenom} ${nom}` }]);
        } catch (err) {
            notifyService.error("Erreur lors de l'ajout du client !");
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    };

    const handleSendMessage = () => {
        if (!messageText.trim() || !selectedConversation) {
            notifyService.warning("Veuillez saisir un message");
            return;
        }
        setSendingMessage(true);
        const recipient = selectedConversation.participants.data.find((p) => p.id !== pageId);
        if (!recipient) {
            notifyService.error("Destinataire introuvable");
            setSendingMessage(false);
            return;
        }
        window.FB.api(
            "/me/messages",
            "POST",
            {
                recipient: { id: recipient.id },
                message: { text: messageText },
                tag: "CONFIRMED_EVENT_UPDATE",
                access_token: pageAccessToken,
            },
            function (response) {
                if (response && !response.error) {
                    notifyService.success("Message envoyé avec succès !");
                    setMessageText("");
                    setTimeout(() => {
                        fetchMessages(selectedConversation.id, true);
                    }, 500);
                } else {
                    notifyService.error("Erreur lors de l'envoi du message");
                }
                setSendingMessage(false);
            },
        );
    };

    // Mise à jour à chaque rendu : le polling lit toujours l'état courant
    latestRef.current = { fetchConversations, fetchMessages, selectedConversation };

    const filteredConversations = conversations.filter((conv) => {
        const name = conv.participantInfo?.name?.toLowerCase() || "";
        const snippet = conv.snippet?.toLowerCase() || "";
        const term = search.toLowerCase();
        return name.includes(term) || snippet.includes(term);
    });

    return (
        <div className="facebook-messenger-container">
            {newMessagesNotification && (
                <Alert variant="primary" className="sticky-top text-center new-message-alert">
                    {newMessagesNotification}
                </Alert>
            )}
            <Card className="messenger-card shadow-lg border-0">
                <Card.Header className="messenger-header bg-white border-bottom">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                        <div className="d-flex align-items-center gap-3">
                            <i className="bi bi-chat-dots-fill fs-4 text-primary" />
                            <div>
                                <h5 className="mb-0 fw-bold text-primary">Messagerie</h5>
                                <small className="text-secondary">{pageName}</small>
                            </div>
                        </div>
                        <div className="clients-search-box">
                            <div className="clients-search-wrapper">
                                {search.length === 0 && <i className="bi bi-search search-icon" />}
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Recherche par nom ou dernier message"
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
                        <div className="d-flex gap-3">
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => history.push(`/projects/${projectId}/facebook`)}
                                className="me-3"
                            >
                                <i className="bi bi-arrow-left me-1"></i>
                                Accueil
                            </Button>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={handleManualRefresh}
                                disabled={loading}
                            >
                                {loading ? (
                                    <Spinner animation="border" size="sm" />
                                ) : (
                                    <>
                                        <i className="bi bi-arrow-clockwise me-1"></i>
                                        Actualiser
                                    </>
                                )}
                            </Button>
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => history.push(`/projects/${projectId}/clients`)}
                            >
                                <i className="bi bi-people me-1"></i>
                                Liste des clients
                            </Button>
                        </div>
                    </div>
                </Card.Header>
                <Card.Body className="p-0">
                    <div className="messenger-layout">
                        <div className="conversations-list bg-white">
                            {loading ? (
                                <div className="text-center py-5">
                                    <Spinner animation="border" size="sm" variant="primary" />
                                    <p className="text-muted mt-2 mb-0 small">Chargement...</p>
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-5 no-conversations">
                                    <i className="bi bi-chat-dots text-muted" />
                                    <p className="text-muted mt-3 mb-0">Aucune conversation</p>
                                </div>
                            ) : (
                                <ListGroup variant="flush">
                                    {filteredConversations.map((conv) => {
                                        return (
                                            <div
                                                key={conv.id}
                                                className={`conversation-item list-group-item-action px-3 py-3 mb-1 d-flex align-items-center rounded ${selectedConversation?.id === conv.id ? "active" : ""} ${conv.unread_count > 0 ? "unread" : ""}`}
                                                onClick={() => handleSelectConversation(conv)}
                                            >
                                                <div className="conversation-avatar me-3">
                                                    {conv.participantInfo?.picture ? (
                                                        <img
                                                            src={conv.participantInfo.picture.data.url}
                                                            alt={conv.participantInfo.name}
                                                            className="rounded-circle"
                                                        />
                                                    ) : (
                                                        <div className="avatar-placeholder">
                                                            <i className="bi bi-person-fill"></i>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-grow-1 conversation-content pe-2">
                                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                                        <span className="conversation-name">
                                                            {conv.participantInfo?.name || "Chargement..."}
                                                        </span>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-2">
                                                        {conv.unread_count > 0 && conv.snippet_sender_id !== pageId && (
                                                            <Badge bg="primary" pill className="unread-badge me-1">
                                                                {conv.unread_count}
                                                            </Badge>
                                                        )}
                                                        <span
                                                            className={`conversation-snippet small ${conv.unread_count === 0 || conv.snippet_sender_id === pageId ? "text-muted-read" : ""}`}
                                                        >
                                                            {conv.snippet && conv.snippet_sender_id === pageId
                                                                ? "Vous: "
                                                                : ""}
                                                            {conv.snippet
                                                                ? conv.snippet.split(" ").slice(0, 4).join(" ") +
                                                                  (conv.snippet.split(" ").length > 4 ? " ..." : "")
                                                                : "Aucun message"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Button
                                                    size="sm"
                                                    variant={
                                                        clients.some((c) => c.fullName === conv.participantInfo.name)
                                                            ? "outline-secondary"
                                                            : "primary"
                                                    }
                                                    disabled={clients.some(
                                                        (c) => c.fullName === conv.participantInfo.name,
                                                    )}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleAddAsClient(conv.participantInfo);
                                                    }}
                                                    className="ms-2 btn-add-client"
                                                >
                                                    {clients.some((c) => c.fullName === conv.participantInfo.name) ? (
                                                        <>
                                                            <i className="bi bi-person-check-fill"></i>
                                                            <span>Ajouté</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-person-plus-fill"></i>
                                                            <span>Ajouter</span>
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        );
                                    })}
                                </ListGroup>
                            )}
                        </div>
                        <div className="messages-area">
                            {selectedConversation ? (
                                <>
                                    <div className="messages-header bg-white border-bottom d-flex align-items-center gap-2 px-4 py-3">
                                        <div className="conversation-avatar-large me-3">
                                            {selectedConversation.participantInfo?.picture ? (
                                                <img
                                                    src={selectedConversation.participantInfo.picture.data.url}
                                                    alt={selectedConversation.participantInfo.name}
                                                    className="rounded-circle"
                                                />
                                            ) : (
                                                <div className="avatar-placeholder-large">
                                                    <i className="bi bi-person-fill"></i>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h6 className="mb-0 fw-bold text-dark">
                                                {firstUserMessage?.senderInfo?.name || "Utilisateur Facebook"}
                                            </h6>
                                            <small className="text-muted">
                                                {selectedConversation.message_count} message(s)
                                            </small>
                                        </div>
                                    </div>
                                    <div className="messages-list flex-grow-1">
                                        {loadingMessages ? (
                                            <div className="text-center py-5">
                                                <Spinner animation="border" variant="primary" />
                                                <p className="text-muted mt-2">Chargement des messages...</p>
                                            </div>
                                        ) : messages.length === 0 ? (
                                            <div className="text-center py-5">
                                                <p className="text-muted">Aucun message</p>
                                            </div>
                                        ) : (
                                            <>
                                                {messages
                                                    .slice()
                                                    .reverse()
                                                    .map((msg) => {
                                                        const isFromPage = msg.from?.id === pageId;
                                                        return (
                                                            <div
                                                                key={msg.id}
                                                                className={`message-bubble mb-2 d-flex ${isFromPage ? "flex-row-reverse message-sent" : "message-received"}`}
                                                            >
                                                                {!isFromPage && msg.senderInfo && (
                                                                    <div className="message-avatar">
                                                                        {msg.senderInfo.picture ? (
                                                                            <img
                                                                                src={msg.senderInfo.picture.data.url}
                                                                                alt={msg.senderInfo.name}
                                                                                className="rounded-circle"
                                                                            />
                                                                        ) : (
                                                                            <div className="avatar-placeholder-small">
                                                                                <i className="bi bi-person-fill"></i>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                <div className="message-wrapper">
                                                                    {!isFromPage && msg.senderInfo && (
                                                                        <small className="sender-name">
                                                                            {msg.senderInfo.name}
                                                                        </small>
                                                                    )}
                                                                    <div className="message-content">
                                                                        {msg.message && <p>{msg.message}</p>}
                                                                        {msg.attachments && msg.attachments.data && (
                                                                            <div className="message-attachments mt-1">
                                                                                {msg.attachments.data.map(
                                                                                    (att, idx) => (
                                                                                        <div
                                                                                            key={idx}
                                                                                            className="attachment-item"
                                                                                        >
                                                                                            {att.image_data && (
                                                                                                <img
                                                                                                    src={
                                                                                                        att.image_data
                                                                                                            .url
                                                                                                    }
                                                                                                    alt="attachment"
                                                                                                    className="img-fluid rounded"
                                                                                                />
                                                                                            )}
                                                                                        </div>
                                                                                    ),
                                                                                )}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <span className="message-time">
                                                                        {formatTime(msg.created_time)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                <div ref={messagesEndRef} />
                                            </>
                                        )}
                                    </div>
                                    <div className="message-input-area bg-white border-top px-3 py-3">
                                        <InputGroup>
                                            <Form.Control
                                                as="textarea"
                                                rows={1}
                                                placeholder="Écrivez votre message... (vous pouvez utiliser les emojis de votre clavier 😊)"
                                                value={messageText}
                                                onChange={(e) => setMessageText(e.target.value)}
                                                onKeyPress={(e) => {
                                                    if (e.key === "Enter" && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendMessage();
                                                    }
                                                }}
                                                disabled={sendingMessage}
                                                className="rounded-4 message-textarea"
                                            />
                                            <Button
                                                variant="primary"
                                                onClick={handleSendMessage}
                                                disabled={sendingMessage || !messageText.trim()}
                                                className="d-flex align-items-center justify-content-center message-send-btn"
                                            >
                                                {sendingMessage ? (
                                                    <Spinner animation="border" size="sm" />
                                                ) : (
                                                    <i className="bi bi-send-fill fs-5"></i>
                                                )}
                                            </Button>
                                        </InputGroup>
                                    </div>
                                </>
                            ) : (
                                <div className="no-conversation-selected">
                                    <i className="bi bi-chat-text text-secondary fs-1"></i>
                                    <h5 className="mt-3 text-secondary">Sélectionnez une conversation</h5>
                                    <p className="text-muted">Choisissez une conversation pour voir les messages</p>
                                </div>
                            )}
                        </div>
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default FacebookMessenger;
