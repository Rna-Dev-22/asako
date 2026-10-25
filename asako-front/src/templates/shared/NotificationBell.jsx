import React, { useEffect, useState, useCallback, useRef } from "react";
import { Dropdown, Spinner } from "react-bootstrap";
import notificationService from "services/notificationService";

const formatRelativeTime = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString.replace(' ', 'T'));
    if (isNaN(date.getTime())) return null;
    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
    if (diffMin < 1) return "à l'instant";
    if (diffMin < 60) return `il y a ${diffMin} min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `il y a ${diffH} h`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `il y a ${diffD} j`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [confirmingDeleteAll, setConfirmingDeleteAll] = useState(false);
    const hasLoadedOnce = useRef(false);

    const loadNotifications = useCallback(() => {
        if (!hasLoadedOnce.current) setLoading(true);
        notificationService.getUserNotification()
            .then(data => setNotifications(Array.isArray(data) ? data : []))
            .finally(() => {
                setLoading(false);
                hasLoadedOnce.current = true;
            });
    }, []);

    useEffect(() => { loadNotifications(); }, [loadNotifications]);

    useEffect(() => {
        if (isOpen) return;
        const interval = setInterval(loadNotifications, 15000);
        return () => clearInterval(interval);
    }, [isOpen, loadNotifications]);

    useEffect(() => {
        if (!isOpen) setConfirmingDeleteAll(false);
    }, [isOpen]);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleItemClick = (notif) => {
        if (notif.is_read) return;
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
        notificationService.markAsRead(notif.id).catch(() => loadNotifications());
    };

    const handleMarkAllRead = (e) => {
        e.stopPropagation();
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        notificationService.markAllAsRead().catch(() => loadNotifications());
    };

    const handleDelete = (e, notif) => {
        e.stopPropagation();
        setDeletingId(notif.id);
        setNotifications(prev => prev.filter(n => n.id !== notif.id));
        notificationService.deleteNotification(notif.id)
            .catch(() => loadNotifications())
            .finally(() => setDeletingId(null));
    };

    const handleConfirmDeleteAll = (e) => {
        e.stopPropagation();
        setNotifications([]);
        setConfirmingDeleteAll(false);
        notificationService.deleteAllNotifications().catch(() => loadNotifications());
    };

    return (
        <Dropdown align="end" className="notification-bell" show={isOpen} onToggle={setIsOpen}>
            <Dropdown.Toggle as="div" className="notification-bell__toggle" role="button">
                <span className="notification-bell__icon-wrap">
                    <i className="bi bi-bell-fill"></i>
                    {unreadCount > 0 && (
                        <span className="notification-bell__badge">
                            <span>{unreadCount > 9 ? '9+' : unreadCount}</span>
                        </span>
                    )}
                </span>
            </Dropdown.Toggle>

            <Dropdown.Menu className="notification-bell__menu">
                <div className="notification-bell__header">
                    <strong>Notifications</strong>
                    <div className="notification-bell__header-actions">
                        {unreadCount > 0 && (
                            <button type="button" className="notification-bell__link-btn" onClick={handleMarkAllRead}>
                                Tout marquer comme lu
                            </button>
                        )}
                        {notifications.length > 0 && (
                            confirmingDeleteAll ? (
                                <span className="notification-bell__confirm">
                                    Supprimer tout ?
                                    <button type="button" className="notification-bell__confirm-yes" onClick={handleConfirmDeleteAll}>Oui</button>
                                    <button type="button" className="notification-bell__confirm-no" onClick={(e) => { e.stopPropagation(); setConfirmingDeleteAll(false); }}>Non</button>
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    className="notification-bell__link-btn notification-bell__link-btn--danger"
                                    onClick={(e) => { e.stopPropagation(); setConfirmingDeleteAll(true); }}
                                >
                                    Supprimer tout
                                </button>
                            )
                        )}
                    </div>
                </div>

                <div className="notification-bell__list">
                    {loading ? (
                        <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
                    ) : notifications.length === 0 ? (
                        <div className="notification-bell__empty">
                            <i className="bi bi-bell-slash"></i>
                            <span>Aucune notification</span>
                        </div>
                    ) : (
                        notifications.map(notif => {
                            const relativeTime = formatRelativeTime(notif.created_at);
                            return (
                                <div
                                    key={notif.id}
                                    className={`notification-bell__item ${!notif.is_read ? "notification-bell__item--unread" : ""}`}
                                    onClick={() => handleItemClick(notif)}
                                    role="button"
                                >
                                    {!notif.is_read && <span className="notification-bell__dot" />}
                                    <div className="notification-bell__item-content">
                                        <div className="notification-bell__item-title">{notif.title}</div>
                                        <div className="notification-bell__item-body">{notif.body}</div>
                                        {relativeTime && <div className="notification-bell__item-time">{relativeTime}</div>}
                                    </div>
                                    <button
                                        type="button"
                                        className="notification-bell__delete"
                                        onClick={(e) => handleDelete(e, notif)}
                                        disabled={deletingId === notif.id}
                                        title="Supprimer"
                                    >
                                        <i className="bi bi-x-lg"></i>
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default NotificationBell;