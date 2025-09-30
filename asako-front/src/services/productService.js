import getAxiosInstance from "config/axiosConfig";

const productService = {

    /**
     * Récupère tous les produits
     * 
     * @returns Tous les types de produits
     */
    getAllProduct: async () => {
        const response = await getAxiosInstance().get('v1/products');
        return response.data
    },
    
    /**
     * Récupère tous les produits
     * 
     * @returns Tous les types de produits
     */
    getProductByProject: async (projectId) => {
        const response = await getAxiosInstance().get(`v1/projects/${projectId}/products`);
        return response.data
    },

    
    getAllCustom: async () => {
        const response = await getAxiosInstance().get('v1/custom/products');
        return response.data;
    },

    getProductbyidproject: async (project_id) =>{
        const response = await getAxiosInstance().get(`v1/custom/products/getproduct/${project_id}`);
        return response.data;
    },

    getCustomById: async (id) => {
        const response = await getAxiosInstance().get(`v1/custom/products/${id}`);
        return response.data;
    },

    createCustom: async (data) => {
        const response = await getAxiosInstance().post('v1/custom/products', data);
        return response.data;
    },

    updateCustom: async (id, data) => {
        const response = await getAxiosInstance().put(`v1/custom/products/${id}`, data);
        return response.data;
    },

    deleteCustom: async (id) => {
        const response = await getAxiosInstance().delete(`v1/custom/products/${id}`);
        return response.data;
    },


}


export default productService;