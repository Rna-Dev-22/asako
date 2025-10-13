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

    getProductValideByProject: async (projectId) => {
        const response = await getAxiosInstance().get(`v1/products/project/${projectId}`);
        return response.data
    },


    getProductById: async (project_id) => {
        const response = await getAxiosInstance().get(`v1/products/${project_id}`);
        return response.data;
    },

    createProduct: async (data) => {
        const response = await getAxiosInstance().post('v1/products', data);
        return response.data;
    },

    updateProducts: async (id, data) => {
        const response = await getAxiosInstance().put(`v1/products/${id}`, data);
        return response.data;
    },

    deleteProducts: async (id) => {
        const response = await getAxiosInstance().delete(`v1/products/${id}`);
        return response.data;
    },

    getProductsFilterByprojectId: async (project_id, q) => {
        const response = await getAxiosInstance().get(`v1/products/search/${project_id}`, {
            params: { q },
        });
        return response.data;
    },

    getAllCustom: async () => {
        const response = await getAxiosInstance().get('v1/custom/products');
        return response.data;
    },

    getProductitembyidproject: async (project_id) => {
        const response = await getAxiosInstance().get(`v1/product-items/project/${project_id}`);
        return response.data;
    },

    getCustomById: async (id) => {
        const response = await getAxiosInstance().get(`v1/custom/products/${id}`);
        return response.data;
    },

    getProductItemFilterByprojectId: async (project_id, q) => {
        const response = await getAxiosInstance().get(`v1/product-items/search/${project_id}`, {
            params: { q },
        });
        return response.data;
    },


    createCustom: async (data) => {
        const response = await getAxiosInstance().post('v1/custom/products', data);
        return response.data;
    },

    createProductitem: async (data) => {
        const response = await getAxiosInstance().post('v1/product-items', data);
        return response.data;
    },

    updateCustom: async (id, data) => {
        const response = await getAxiosInstance().put(`v1/custom/products/${id}`, data);
        return response.data;
    },

    updateProductItems: async (id, data) => {
        const response = await getAxiosInstance().put(`v1/product-items/${id}`, data);
        return response.data;
    },

    deleteProductItems: async (id) => {
        const response = await getAxiosInstance().delete(`v1/product-items/${id}`);
        return response.data;
    },

}


export default productService;