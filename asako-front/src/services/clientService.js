import axiosInstance from 'config/axiosConfig'; 

const clientService = {
    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosInstance.post(`/v1/auth/login`, credentials);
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