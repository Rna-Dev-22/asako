import React, { useEffect, useState, useCallback } from "react";
import { Badge, Card, Form, Table, OverlayTrigger, Tooltip, Button } from "react-bootstrap";
import { useHistory, useParams } from "react-router-dom/cjs/react-router-dom.min";
import orderService from "services/orderService";
import { changeDateFormat } from "utils/DateFormatter";
import OrderFilter from "components/projects/clients/OrderFilter";
import AsakoPagination from "components/AsakoPagination.jsx";
import UnPaidModal from "components/projects/clients/UnpaidModal";
import OrderEditModal from "components/projects/clients/OrderEditModal.jsx"; 
import '../../../assets/css/projects/clients/order-page.scss';
import { formatMgaFloat } from "utils/formatMGA2";

const OrderPage = () => {
    const history = useHistory();
    const { projectId } = useParams();

    // Ancienne table
    const [pagination, setPagination] = useState({});
    const [filters, setFilters] = useState({ orders: 1 });
    const [orders, setOrders] = useState([]);
    const [options, setOptions] = useState({ orderStatus: [] });
    const [selected, setSelected] = useState(undefined);
    const [page, setPage] = useState(1);
    const [show, setShow] = useState({ unPaid: false });
    const [showOldTable, setShowOldTable] = useState(false);

    const numberPagination = 30;
    const [currentPage, setCurrentPage] = useState(1);
    const [ordersPerPage, setOrdersPerPage] = useState(numberPagination);
    const [paginatedOrders, setPaginatedOrders] = useState([]);


    // Nouveau tableau TaskCardOrders
    const [taskCardOrders, setTaskCardOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [taskPagination, setTaskPagination] = useState({});
    const [taskFilters, setTaskFilters] = useState({ page: 1, per_page: 10, search: '' });
    const [columnFilterOptions, setColumnFilterOptions] = useState([]);
    const [customOrders, setCustomOrders] = useState([]);
    const [allOrders, setAllOrders] = useState([]);


    // Fonctions d'aide (pour les deux tables)
    const isPaid = (order) => order.is_paid !== 0;

    const formatMGA = (price) => {
        const formattedPrice = new Intl.NumberFormat('fr-FR').format(price);
        return formattedPrice;
    };

    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedOrderToEdit, setSelectedOrderToEdit] = useState(null);


    useEffect(() => {
        const fetchColumns = async () => {
            try {
                const columns = await orderService.getTaskColumns(projectId);
                setColumnFilterOptions(columns.data || columns); 
            } catch (error) {
                console.error("Erreur lors du chargement des colonnes :", error);
            }
        };
        fetchColumns();
    }, [projectId]);

    const fetchOrderCustom = useCallback(async () => {
        try {
            const result = await orderService.getFilteredOrderByProject(projectId);
            setCustomOrders(result.data || []);
        } catch (error) {
            console.error("Erreur lors de la récupération des commandes custom :", error);
            setCustomOrders([]);
        }
    }, [projectId]);



   const fetchTaskCardOrders = useCallback(async () => {
        setIsLoading(true); 
        try {
            const result = await orderService.getFilteredTaskCardOrders(projectId, taskFilters);
            setTaskCardOrders(result.data || []);
            setTaskPagination(result); 
        } catch (error) {
            console.error("Erreur lors de la récupération des TaskCardOrders :", error);
            setTaskCardOrders([]);
        } finally {
            setIsLoading(false); 
        }
    }, [projectId, taskFilters]); 

    useEffect(() => {
        const fetchAllOrders = async () => {
            setIsLoading(true);

            try {
                const hasColumnFilter = taskFilters.task_column_ids && taskFilters.task_column_ids.length > 0;

                if (hasColumnFilter) {
                    const result = await orderService.getFilteredTaskCardOrders(projectId, taskFilters);
                    const taskOrders = (result?.data || []).map(o => ({
                        ...o,
                        quantite: o.quantite ?? '-',
                        source: "task",
                    }));
                    setAllOrders(taskOrders);
                    setTaskPagination(result);
                } else {
                    const [taskResult, customResult] = await Promise.all([
                        orderService.getFilteredTaskCardOrders(projectId, taskFilters),
                        orderService.getFilteredOrderByProject(projectId),
                    ]);

                    const taskOrders = (taskResult?.data || []).map(o => ({
                        ...o,
                        quantite: o.quantite ?? '-',
                        source: "task",
                    }));

                    const customOrders = (customResult?.data || []).map(o => ({
                        ...o,
                        task_column_title: "Non liée à une tâche",
                        task_card_id: null,
                        source: "custom",
                    }));

                    const combined = [...taskOrders, ...customOrders];
                    setAllOrders(combined);
                    setCurrentPage(1);
                    setTaskPagination(taskResult);
                }
            } catch (err) {
                console.error("Erreur lors du chargement combiné :", err);
                setAllOrders([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllOrders();
    }, [projectId, taskFilters]);

    useEffect(() => {
        const indexOfLastOrder = currentPage * ordersPerPage;
        const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
        setPaginatedOrders(allOrders.slice(indexOfFirstOrder, indexOfLastOrder));
    }, [allOrders, currentPage, ordersPerPage]);

    useEffect(() => {
        fetchTaskCardOrders();
    }, [projectId, taskFilters, fetchTaskCardOrders]);
    
    const goToTaskCard = (cardId) => {
        history.push(`/projects/${projectId}/tasks#card-${cardId}`);
    };

    const handleEditOrder = (order) => {
        setSelectedOrderToEdit(order);
        setShowEditModal(true);
    };

    const handleOrderUpdate = async (orderId, data) => {
        try {
            const result = await orderService.updateTaskCardOrder(projectId, orderId, data);
            
            await fetchTaskCardOrders(); 
            
            alert('Commande mise à jour avec succès !'); 
        } catch (error) {
             console.error("Échec de la mise à jour de la commande :", error);
             throw error; 
        }
    };

    const goToClientDetails = (clientId) => {
        if (clientId) {
        history.push(`/projects/${projectId}/clients/${clientId}`); 
        }
    };

    // Fonction de rendu du tableau TaskCardOrders
    const renderTaskOrderList = () => {
        return (
            <Card className="order-card mb-4 task-order-list-card">
               <Card.Header className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <h4 className="mb-0 w-sm-auto">
                        Liste des commandes 
                        <span className="task-link-header-text"> liées aux Tâches</span>
                    </h4>

                    <div className="task-column-filter-control w-md-auto">
                            <label className="filter-label">Filtrer par Colonne :</label>
                        <Form.Select
                            size="sm"
                            className="filter-select"
                            value={taskFilters.task_column_ids?.[0] || ''}
                            onChange={e => {
                            const id = e.target.value ? [Number(e.target.value)] : [];
                            setTaskFilters({ ...taskFilters, task_column_ids: id, page: 1 });
                            }}
                        >
                            <option value="">Toutes les colonnes</option>
                            {columnFilterOptions.map(col => (
                            <option key={col.id} value={col.id}>{col.title}</option>
                            ))}
                        </Form.Select>
                    </div>
                </Card.Header>
                <Card.Body>
                    <Table hover responsive className="task-order-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Numéro</th>
                                <th>Date livraison</th>
                                <th>Lieu livraison</th>
                                <th>Type produit</th>
                                <th>Colonne tâche</th>
                                <th>Lien tâche</th>
                                <th className="text-end">Prix (Ar)</th>
                                <th className="text-center">Quantité</th>
                                <th className="text-center">Payé</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={11} className="text-center">Chargement...</td>
                                </tr>
                            ) : allOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={11} className="text-center text-muted">Aucune commande trouvée.</td>
                                </tr>
                            ) : (
                                paginatedOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            
                                            <OverlayTrigger
                                                placement="bottom"
                                                delay={{ show: 250, hide: 400 }}
                                                overlay={<Tooltip>{order.client?.nom || 'Non renseigné'}</Tooltip>}
                                            >
                                                <span
                                                    onClick={() => order.client?.id && goToClientDetails(order.client.id)}
                                                        className={`pointer ${
                                                            order.client?.nom && order.client?.nom !== 'Non renseigné'
                                                                ? 'text-primary'
                                                                : 'text-muted'
                                                    }`}
                                                >
                                                        {order.client_name || 'Non renseigné'}
                                                </span>
                                            </OverlayTrigger>
                                        </td>
                                        <td className="contact-number-cell text-dark">
                                            {order.contact_number || 'N/A'}
                                        </td>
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
                                            : 'N/A'}
                                        </td>
                                        <td>{order.delivery_location || 'N/A'}</td>
                                        <td>{order.product_type || 'N/A'}</td>
                                        <td>{order.task_column_title || 'Non liée'}</td>
                                        <td className="text-center">
                                            {order.task_card_id ? (
                                                <Badge onClick={() => goToTaskCard(order.task_card_id)} className="pointer text-white">
                                                    Voir tâche #{order.task_card_id}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted">-</span>
                                            )}
                                        </td>
                                        <td className="text-end">{formatMgaFloat(order.price || 0)}</td>
                                        <td className="text-end">{order.quantite || '-'}</td>
                                        <td className="text-center">
                                            <Badge pill bg={order.is_paid ? 'success' : 'warning'}>
                                                {order.is_paid ? 'Payé' : 'Non Payé'}
                                            </Badge>
                                        </td>
                                        <td className="text-center">
                                           <i
                                                className="bi bi-pencil-square edit-icon"
                                                title="Modifier la commande"
                                                onClick={() => handleEditOrder(order)}
                                            ></i>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                    {allOrders.length > 0 && (
                        <AsakoPagination
                            pagination={{ last_page: Math.ceil(allOrders.length / ordersPerPage) }}
                            page={currentPage}
                            setPage={setCurrentPage}
                        />
                    )}
                </Card.Body>
            </Card>
        );
    };


    // Gestion de l'Ancienne Table (Legacy)
    const getOrderStatusLabel = (order) => options.orderStatus[order.state];

    const handleShowUnPaidModal = (value) => {
        setShow({ unPaid: true });
        setSelected(value);
    };

    const handleFilter = async (data) => {
        setFilters({ ...filters, ...data });
    };

    const newCommand = () => {
        history.push(`/projects/${projectId}/new-order`);
    };

    const toggleOldTable = () => {
        setShowOldTable(!showOldTable);
    };

    useEffect(() => {
        orderService.getOrderStatus()
            .then(result => setOptions({ ...options, orderStatus: result }))
            .catch(error => console.error(error));
    }, []);

    useEffect(() => {
        if (showOldTable) {
            orderService.getFilteredOrderByProject(projectId, filters)
                .then(result => {
                    setPagination(result);
                    setOrders(result.data);
                })
                .catch(error => console.error(error));
        }
    }, [filters, projectId, showOldTable]);

    const handleChangePage = (page) => {
        setPage(page);
        orderService.getFilteredOrderByProject(projectId, filters, page)
            .then(result => {
                setPagination(result);
                setOrders(result.data);
            })
            .catch(error => console.error(error));
    };

    const seeDetail = (orderId) => {
        history.push(`/projects/${projectId}/orders/${orderId}`);
    };

    const markAsPaid = async (paid = 0, index = selected) => {
        try {
            const tempOrders = [...orders];
            tempOrders[index].is_paid = paid === 0 ? 1 : 0;
            setOrders(tempOrders);
            await orderService.updateOrder(projectId, tempOrders[index].id, tempOrders[index]);
        } catch (error) {
            console.error(error);
        }
    };

    // Rendu Principal
    return (
        <>
            <div className="row page-title-header">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <div className="page-header">
                        <h1>Commandes</h1>
                    
                    <button 
                        className="asako-btn asako-btn-primary-reverse d-flex align-items-center text-nowrap btn-align-tasks"
                        onClick={() => history.push(`/projects/${projectId}/tasks`)} 
                    >
                        <i className="bi bi-list-task btn-icon-spacer"></i> Voir les tâches 
                    </button>
                    </div>
                </div>
            </div>

            {renderTaskOrderList()}

            {/* Bouton pour basculer l'affichage de l'ancienne table */}
            <div className="mb-3">
                <button onClick={toggleOldTable} className="asako-btn asako-btn-secondary">
                    {showOldTable ? 'Cacher' : 'Afficher'} l'ancienne table
                </button>
            </div>

            {/*affichage conditionnel*/}
            {showOldTable && (
                <div>
                    <OrderFilter filtered={handleFilter} />
                    <Card className="order-card legacy-order-card">
                        <Card.Header className="legacy-card-header">
                            {/* <div className="row"> */}
                                <h4>Listes des commandes (Ancienne version)</h4>
                                <button onClick={() => newCommand()} className="asako-btn asako-btn-primary">
                                    Nouvelle commande
                                </button>
                            {/* </div> */}
                        </Card.Header>
                        <Card.Body>
                            <Form.Select
                                className="form-control order-sort-select"
                                value={filters.orders}
                                onChange={e => setFilters({ ...filters, orders: e.target.value })}
                            >
                                <option value="1">Tri par date de création croissant</option>
                                <option value="2">Tri par date de création décroissant</option>
                                <option value="3">Tri par date de livraison croissant</option>
                                <option value="4">Tri par date de livraison décroissant</option>
                            </Form.Select>
                            <div className="table-responsive mt-1">
                            <Table hover className="task-order-table table table-hover">
                                <thead>
                                    <tr>
                                        <th>Client</th>
                                        <th>Responsable</th>
                                        <th>Étiquette</th>
                                        <th>Produit</th>
                                        <th>Date de livraison</th>
                                        <th>Lieu de livraison</th>
                                        <th className="text-end">PT</th>
                                        <th>Observation</th>
                                        <th>Status</th>
                                        <th>Payé</th>
                                    </tr>
                                </thead>
                                <tbody className="scroll">
                                    {orders.length === 0 ? (
                                        <tr>
                                            <td colSpan={10} className="text-center no-data-message"> Aucune commande enregistré</td>
                                        </tr>
                                    ) : (
                                        orders.map((order, orderIndex) =>
                                            <React.Fragment key={order.id}>
                                                <tr className="order-row" onClick={() => seeDetail(order.id)}>
                                                    <td className="client-name-cell">
                                                        {order.client_name}
                                                    </td>
                                                    <td className="responsible-member-cell">{`${order.member_first_name} ${order.member_last_name}`}</td>
                                                    <td>
                                                        <ul className="product-list-ul">
                                                            {order.products?.map((product, index) =>
                                                                <li key={index}>{product.name}</li>
                                                            )}
                                                        </ul>
                                                    </td>
                                                    <td className="product-type-cell">
                                                        {order.products?.map((product, index) =>
                                                            <React.Fragment key={index}>
                                                                <span>{product.product_type}</span>
                                                                {order.products.length - 1 > index && <span className="comma-separator">, </span>}
                                                            </React.Fragment>
                                                        )}
                                                    </td>
                                                    <td className="delivery-date-cell">{changeDateFormat(order.delivery_date, 'll')}</td>
                                                    <td className="location-cell">{order.location}</td>
                                                    <td className="total-price-cell text-end">{order.total_price?.toLocaleString()}</td>
                                                    <td className="description-cell">
                                                        <div dangerouslySetInnerHTML={{ __html: order.notice }} />
                                                    </td>
                                                    <td className="status-cell">
                                                        <div className="badge status-badge">
                                                            {options.orderStatus[order.state] || order.state || 'N/A'}
                                                        </div>
                                                    </td>
                                                    <td className="is-paid-cell">
                                                        <Badge
                                                            onClick={(e) => {
                                                                e.stopPropagation(); 
                                                                isPaid(order)
                                                                    ? handleShowUnPaidModal(orderIndex)
                                                                    : markAsPaid(order.is_paid, orderIndex);
                                                            }}
                                                            pill
                                                            bg={isPaid(order) ? 'success' : 'danger'}
                                                            className="paid-status-badge legacy-paid-status-badge"
                                                        >
                                                            {isPaid(order) ? 'Payé' : 'Non Payé'}
                                                        </Badge>
                                                    </td>
                                                </tr>
                                            </React.Fragment>
                                        )
                                    )}
                                </tbody>
                            </Table>
</div>
                            <AsakoPagination pagination={pagination} page={page} setPage={handleChangePage} />
                            <UnPaidModal show={show.unPaid} close={() => setShow({ unPaid: false })} index={1} markAsPaid={markAsPaid} />

                        </Card.Body>
                    </Card>
                </div>
            )}
            <OrderEditModal 
                show={showEditModal}
                handleClose={() => setShowEditModal(false)}
                orderData={selectedOrderToEdit}
                projectId={projectId}
                loadData={fetchTaskCardOrders}
            />
        </>
    );
}

export default OrderPage;
