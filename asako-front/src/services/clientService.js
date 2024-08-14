import axiosInstance from 'config/axiosConfig'; 

const clientService = {
    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosInstance.post(`/v1/auth/login`, credentials);
        localStorage.setItem("asakoTokenId", response.data.access_token);
        return true;
        // axiosInstance.post(`/v1/auth/login`, credentials)
        // .then(result => {
        //     localStorage.setItem("asakoTokenId", result.data.access_token);
        //     return true;
        // })
        // .catch(error => console.log("error 123", error));

    },

    register: async (data) => {
        try {
            await axiosInstance.post(`/v1/auth/register`, data);
            return true;
        } catch (error) {
            throw error;
        }
    }
}


export default clientService;