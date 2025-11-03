import getAxiosInstance from "config/axiosConfig";
import ValidationError from "errors/ValidationError";

const orderService = {

    // ---------------------
    // Méthodes pour commandes classiques
    // ---------------------
    updateOrder: async (projectId, orderId, order) => {
        try {
            await getAxiosInstance().put(`v1/projects/${projectId}/orders/${orderId}`, order);
        } catch (error) {
            const response = error.response;
            if (response) {
                switch (response.status) {
                    case 422:
                        throw new ValidationError(response.data.errors);
                    default:
                        throw error;
                }
            }
            throw error;
        }
    },

    getOrderStatus: async () => {
        try {
            const response = await getAxiosInstance().get(`v1/order-status`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getOrderTotal: (order) => {
        let total = 0;
        order.products.forEach(product => {
            total += orderService.getProductOrderTotal(product);
        });
        return total;
    },

    getProductOrderTotal: (productOrder) => {
        return productOrder.unit_price * productOrder.quantity;
    },

    addOrder: async (order, projectId) => {
        try {
            const response = await getAxiosInstance().post(`v1/projects/${projectId}/orders`, order);
            return response.data;
        } catch (error) {
            const response = error.response;
            if (response) {
                switch (response.status) {
                    case 422:
                        throw new ValidationError(response.data.errors);
                    default:
                        throw error;
                }
            }
            throw error;
        }
    },

    getOrder: async (projectId, filters) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/orders`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getOrderById: async (projectId, orderId) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/orders/${orderId}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getFilteredOrderByProject: async (projectId, filters = [], page = 1, per_page = 20) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/orders`, {params: {...filters, per_page: per_page, page: page}});
            return response.data;
        } catch (error) {
            throw error;
        }
    },
    
    // Nouvelles méthodes pour TaskCardOrders
    getTaskCardOrders: async (projectId) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/task-card-orders`);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération des TaskCardOrders :", error);
            throw error;
        }
    },

    createTaskCardOrder: async (projectId, data) => {
        try {
            const response = await getAxiosInstance().post(`v1/projects/${projectId}/task-card-orders`, data);
            return response.data;
        } catch (error) {
            const response = error.response;
            if (response) {
                switch (response.status) {
                    case 422:
                        throw new ValidationError(response.data.errors);
                    default:
                        throw error;
                }
            }
            throw error;
        }
    },

    deleteTaskCardOrder: async (projectId, orderId) => {
        try {
            const response = await getAxiosInstance().delete(`v1/projects/${projectId}/task-card-orders/${orderId}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    updateTaskCardOrder: async (projectId, taskCardOrderId, data) => {
        try {
            const response = await getAxiosInstance().patch(`v1/projects/${projectId}/task-card-orders/${taskCardOrderId}`, data);
            return response.data;
        } catch (error) {
            const response = error.response;
            if (response) {
                switch (response.status) {
                    case 422:
                        throw new ValidationError(response.data.errors);
                    default:
                        throw error;
                }
            }
            throw error;
        }
    },
    
    getFilteredTaskCardOrders: async (projectId, filters = {}) => {
    try {
        const params = { ...filters };
        if (Array.isArray(filters.task_column_ids)) {
            params.task_column_ids = filters.task_column_ids.join(',');
        }

        const response = await getAxiosInstance().get(`v1/projects/${projectId}/task-card-orders`, {
            params,
        });
        return response.data;
        } catch (error) {
            console.error("Erreur lors du filtrage des TaskCardOrders :", error);
            throw error;
        }
    },
    getTaskCardOrderByTaskCardId: async (projectId, taskCardId) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/task-card-orders/by-card/${taskCardId}`);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération de la TaskCardOrder par TaskCardId :", error);
            throw error;
        }
    },
    getTaskColumns: async (projectId) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/task-columns`);
            return response.data;
        } catch (error) {
            console.error("Erreur lors de la récupération des colonnes de tâches :", error);
            throw error;
        }
    },
    
    getOrderCustomByIdProject : async (projectId)=>{
        try{
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/orders`);
            return response.data;
        }catch(error){
            console.error("erreur los de la recuperation de commande client");
            throw error;
        }
    }

};

export default orderService;
