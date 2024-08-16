import axiosInstance from "config/axiosConfig";



const cashingService = {

    getCashMovementsOptionsByProject: async (projectId) => {
        const response = await axiosInstance.get(`v1/projects/${projectId}/cash-movements/options`);
        return response.data;
    },

    /**
     * Récupère les mouvements de caisse d'un projet.
     * 
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns une liste des mouvements de caisse du projet
     */
    getCashMovementByProject: async (projectId) => {
        const response = await axiosInstance.get(`v1/projects/${projectId}/cash-movements`);
        return response.data;
    },

    /**
     * Met à jour le mouvements de caisse.
     * 
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns une liste des mouvements de caisse du projet
     */
    updateCashMovement: async (data, projectId, cashMovementId) => {
        await axiosInstance.put(`v1/projects/${projectId}/cash-movements/${cashMovementId}`, data);
    },
    /**
     * Ajout un nouveau mouvement de caisse.
     * 
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns une liste des mouvements de caisse du projet
     */
    addCashMovement: async (data, projectId) => {
        const response = await axiosInstance.post(`v1/projects/${projectId}/cash-movements`, data);
        return response.data;
    },
    /**
     * Supprime le mouvement de caisse d'un projet.
     * 
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns une liste des mouvements de caisse du projet
     */
    deleteCashMovement: async (projectId, cashMovementId) => {
        await axiosInstance.delete(`v1/projects/${projectId}/cash-movements/${cashMovementId}`);
    },


}
export default cashingService;