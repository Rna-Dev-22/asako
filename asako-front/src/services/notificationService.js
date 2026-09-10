import getAxiosInstance from "config/axiosConfig";

const notificationService = {
    getUserNotification: async () => {
        try {
            const response = await getAxiosInstance().get('v1/notifications');
            return response.data;
        } catch (error) {
            console.error(error);
        }
    },

    markAsRead: async (notificationId) => {
        const response = await getAxiosInstance().put(`v1/notifications/${notificationId}/read`);
        return response.data;
    },

    markAllAsRead: async () => {
        const response = await getAxiosInstance().put(`v1/notifications/read-all`);
        return response.data;
    },
}

export default notificationService;