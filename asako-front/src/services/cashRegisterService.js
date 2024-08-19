const { default: axiosInstance } = require("config/axiosConfig")

const cashRegisterService = {
    
    getPaginatedCashRegisterByProject: async (projectId, page) => {
        const response = await axiosInstance.get(`v1/projects/${projectId}/cash-registers`, {
            params: { page: page }
        });
        return response.data;
    },

    saveNewCaisse: async (data, projectId) => {
        await axiosInstance.post(`v1/projects/${projectId}/cash-registers`, data);
    }    

}

export default cashRegisterService;