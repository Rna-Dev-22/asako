import axiosInstance from 'config/axiosConfig'; 

const clientService = {

    resetPassword: async (data) => {
        const response = await axiosInstance.post(`/v1/auth/reset-password`, data);
        localStorage.setItem("asakoTokenId", response.data.access_token);
    },

    getProfil: async (projectId) => {
        const response = await axiosInstance.get(`/v1/projects/${projectId}/profil`);
        return response.data
    },

    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosInstance.post(`/v1/auth/login`, credentials);
        localStorage.setItem("asakoTokenId", response.data.access_token);
        return true;
    },

    register: async (data) => {
        try {
            await axiosInstance.post(`/v1/auth/register`, data);
            return true;
        } catch (error) {
            throw error;
        }
    },

    logout: async () => {
        localStorage.removeItem("asakoTokenId");
        window.location.href="/login";
    }
}


export default clientService;