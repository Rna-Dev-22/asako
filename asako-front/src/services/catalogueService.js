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
            const response = await axiosNotAuthentified.post(`/auth-custom/register`, data);
            localStorage.setItem("asakoCustomTokenId", response.data.token);
            return true;
        } catch (error) {
            throw error;
        }
    },

    profil: async (redirectFonction) => {
        try {
            const response = await getAxiosInstanceCustom(redirectFonction).get(`/profile`);
            return response;
        } catch (error) {
            throw error;
        }
    },

    logout: async (redirectFonction) => {
        try {
            const response = await getAxiosInstanceCustom(redirectFonction).post(`/logout`);
            localStorage.removeItem("asakoCustomTokenId");
            return response;
        } catch (error) {
            localStorage.removeItem("asakoCustomTokenId");
            throw error;
        }
    }

}
export default CataLogueService;