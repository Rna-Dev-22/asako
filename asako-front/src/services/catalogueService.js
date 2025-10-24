import axiosNotAuthentified from "config/axiosNotAuthentified";

const CataLogueService = {

    register: async (data) => {
        try {
            await axiosNotAuthentified.post(`/auth-custom/register`, data);
            return true;
        } catch (error) {
            throw error;
        }
    },

}
export default CataLogueService;