import axiosNotAuthentified from "config/axiosNotAuthentified";
import getAxiosInstanceCustom from "config/axiosConfigCustom";

const CataLogueService = {

    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosNotAuthentified.post(`/auth-custom/login`, credentials);
        localStorage.setItem("asakoCustomTokenId", response.data.token);
        return true;
    },

    register: async (data) => {
        try {
            await axiosNotAuthentified.post(`/auth-custom/register`, data);
            return true;
        } catch (error) {
            throw error;
        }
    },

    profil: async () => {
        try {
            const response = await getAxiosInstanceCustom().get(`/profile`);
            return response;
        } catch (error) {
            throw error;
        }
    }

}
export default CataLogueService;