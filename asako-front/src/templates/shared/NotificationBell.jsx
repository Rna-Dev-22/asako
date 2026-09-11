import React, { useEffect, useState, useCallback } from "react";
import { Dropdown, Badge, Spinner } from "react-bootstrap";
import notificationService from "services/notificationService";

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    const loadNotifications = useCallback(() => {
        setLoading(true);
        notificationService.getUserNotification()
            .then(data => setNotifications(Array.isArray(data) ? data : []))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 10000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleItemClick = (notif) => {
        if (notif.is_read) return;
        setNotifications(prev =>
            prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n)
        );
        notificationService.markAsRead(notif.id).catch(() => loadNotifications());
    };

    const handleMarkAllRead = (e) => {
        e.stopPropagation();
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        notificationService.markAllAsRead().catch(() => loadNotifications());
    };

    return (
        <Dropdown align="end" className="notification-bell">
            <Dropdown.Toggle as="div" className="notification-bell__toggle" role="button">
                <i className="bi bi-bell-fill"></i>
                {unreadCount > 0 && (
                    <Badge pill bg="danger" className="notification-bell__badge">
                        {unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu className="notification-bell__menu">
                <div className="d-flex justify-content-between align-items-center px-2">
                    <Dropdown.Header className="p-0"><strong>Notifications</strong></Dropdown.Header>
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            className="btn btn-link btn-sm p-0 notification-bell__mark-all"
                            onClick={handleMarkAllRead}
                        >
                            Tout marquer comme lu
                        </button>
                    )}
                </div>
                {loading ? (
                    <div className="text-center py-3">
                        <Spinner animation="border" size="sm" />
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="text-center text-muted py-3 small">
                        Aucune notification
                    </div>
                ) : (
                    notifications.map(notif => (
                        <Dropdown.Item
                            key={notif.id}
                            className={!notif.is_read ? "fw-bold" : ""}
                            onClick={() => handleItemClick(notif)}
                        >
                            <div className="small">{notif.title}</div>
                            <div className="text-muted small fw-normal">{notif.body}</div>
                        </Dropdown.Item>
                    ))
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default NotificationBell;