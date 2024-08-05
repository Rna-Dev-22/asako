import axiosInstance from 'config/axiosConfig'; 

const projectService = {
    getAllTypeProject: async () => {
        try {
            const response = await axiosInstance.post(`/v1/project/types`);
            return response;
        } catch (error) {
            throw error;
        }
    },

    getClientConnectedProject: async () => {
        try {
            const response = await axiosInstance.get(`/v1/project`);
            return response.data[0];
        } catch (error) {
            throw error;
        }
    }
}


export default projectService;