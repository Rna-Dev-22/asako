import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useParams } from 'react-router-dom';
import {
  Row, Col, Card, Badge, Spinner
} from 'react-bootstrap';
import '../../../assets/css/facebook/messenger.scss';

const MessengerPage = () => {
  const { projectId } = useParams();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef(null);

  axios.defaults.baseURL = 'http://127.0.0.1:8225';
  axios.interceptors.request.use(
    config => {
      const token = localStorage.getItem('ACCESS_TOKEN');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    error => Promise.reject(error)
  );

  // Charger utilisateurs Messenger
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`/api/facebook/users`);
        const sorted = res.data.sort((a, b) => {
          const timeA = a.last_message?.created_time || 0;
          const timeB = b.last_message?.created_time || 0;
          return new Date(timeB) - new Date(timeA);
        });
        setUsers(sorted);
      } catch (err) {}
    };
    fetchUsers();
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, []);

  // Charger messages
  useEffect(() => {
    if (!selectedUser) return;
    const fetchMessages = async () => {
      try {
        const res = await axios.get(`/api/facebook/users/${selectedUser.id}`);
        const sorted = (res.data.messages || []).sort(
          (a, b) => new Date(a.created_time) - new Date(b.created_time)
        );
        setMessages(sorted);
      } catch (err) {}
    };
    fetchMessages();
  }, [selectedUser]);

  useEffect(() => {
    if (!selectedUser) return;
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(`/api/facebook/users/${selectedUser.id}`);
        const sorted = (res.data.messages || []).sort(
          (a, b) => new Date(a.created_time) - new Date(b.created_time)
        );
        setMessages(sorted);
      } catch (err) {}
    }, 2000);
    return () => clearInterval(interval);
  }, [selectedUser]);

  // Envoi message Messenger
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;
    setLoading(true);
    try {
      await axios.post(`/api/facebook/users/${selectedUser.id}/send`, { message: newMessage });
      setMessages(prev => [...prev, {
        message: newMessage,
        sender_type: 'page',
        created_time: new Date().toISOString(),
      }]);
      setNewMessage('');
    } catch (err) {
      alert('Message envoyé');
    } finally {
      setLoading(false);
    }
  };

  const addToAsako = async (userId) => {
  if (!projectId) {
    alert("Project ID manquant dans l’URL.");
    return;
  }

  // MISE À JOUR VISUELLE IMMÉDIATE
  setUsers(prev =>
    prev.map(u => u.id === userId ? { ...u, client_exists: true } : u)
  );

  try {
    setLoading(true);
    const res = await axios.post(`/api/v1/projects/${projectId}/facebook/users/${userId}/add-to-client`);

    if (!res.data.success) {
      // Revenir en arrière si erreur
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, client_exists: false } : u)
      );
      alert('Échec : ' + (res.data.message || 'Erreur inconnue'));
    } else {
      alert('Utilisateur ajouté avec succès au CRM Asako');
    }
  } catch (err) {
    // Revenir en arrière
    setUsers(prev =>
      prev.map(u => u.id === userId ? { ...u, client_exists: false } : u)
    );
    alert('Erreur lors de l’ajout du client.');
  } finally {
    setLoading(false);
  }
};

  // Scroll bas automatique quand les messages changent
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  // Statistiques statiques (exemple)
  const fakeStats = [
    { label: 'Messages reçus', value: 321, bg: 'bg-success' },
    { label: 'Nouveaux clients', value: 17, bg: 'bg-info' },
    { label: 'Réactions totales', value: 144, bg: 'bg-warning' },
    { label: 'Taux de réponse', value: '97%', bg: 'bg-danger' },
  ];

  return (
    <div className="facebook-page-container">
      <Card className="mb-3 shadow-sm facebook-stat-card">
        <Card.Body>
          <Row>
            {fakeStats.map((stat) => (
              <Col key={stat.label} md={3}>
                <div className={`stat-box ${stat.bg} text-white text-center`}>
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </div>
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>

      <div className="messenger-container">
        {/* ----------- Sidebar ------------ */}
        <div className="messenger-sidebar">
          <h5>Liste des messages</h5>
          <ul className="user-list">
            {users.map(user => {
              const lastMsg = user.last_message;
              const time = lastMsg
                ? formatDistanceToNow(new Date(lastMsg.created_time), { addSuffix: true, locale: fr })
                : '';
              const unread = user.unread_count > 0;
              return (
                <li
                  key={user.id}
                  className={`user-item ${selectedUser?.id === user.id ? "active" : ""}`}
                  onClick={() => setSelectedUser(user)}
                >
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.profile_pic ? (
                        <img src={user.profile_pic} alt={user.nom} />
                      ) : "👤"}
                    </div>
                    <div className="user-details">
                      <strong>{user.nom || "Anonyme"}</strong>
                      <small className="last-preview">
                        {lastMsg
                          ? (lastMsg.sender_type === "page" ? "Vous: " : "") +
                            (lastMsg.message || "").substring(0, 18) +
                            "..."
                          : "Pas de message"}
                      </small>
                    </div>
                  </div>
                  <div className="user-meta">
                    {unread && <span className="badge badge-unread">{user.unread_count}</span>}
                    <small className="time">{time}</small>

                    {!user.client_exists ? (
                      <button
                        className="btn-add-client"
                        onClick={(e) => { e.stopPropagation(); addToAsako(user.id); }}
                        disabled={loading}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                          </svg>
                        <span>Ajouter</span>
                      </button>
                    ) : (
                        <span className="client-added">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                          </svg>
                          Ajouté
                        </span>
                    )}
                  </div>
                  
                </li>
              );
            })}
          </ul>
        </div>

        {/* ----------- Chat ------------ */}
        <div className="messenger-chat">
          {selectedUser ? (
            <>
              <div className="chat-header">
                {selectedUser.profile_pic && (
                  <img src={selectedUser.profile_pic} alt={selectedUser.nom || "Profil"} />
                )}
                <h6>{selectedUser.nom || "Anonyme"}</h6>
              </div>
              <div className="chat-messages" ref={chatRef}>
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`message ${
                      msg.sender_type === "page" ? "sent" : "received"
                    }`}
                  >
                    <p>{msg.message}</p>
                    <small>
                      {formatDistanceToNow(new Date(msg.created_time), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </small>
                  </div>
                ))}
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyPress={e => e.key === "Enter" && sendMessage()}
                  placeholder="Écrivez un message..."
                />
                <button onClick={sendMessage} disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Envoyer"}
                </button>
              </div>
            </>
          ) : (
            <div className="no-chat">
              <p>Sélectionnez un message</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessengerPage;

