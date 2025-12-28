import getAxiosInstance from "config/axiosConfig";

const projectSettingsService = {
    /**
     * Récupère les paramètres de mouvement de caisse d'un projet.
     * 
     * @param {number} projectId 
     * @returns {Promise} Retourne { all_profiles: [], allowed_profiles: [] }
     */
    getCashMovementSettings: async (projectId) => {
        try {
            const response = await getAxiosInstance().get(`v1/projects/${projectId}/cash-movements-settings`);
            return response.data.data;
        } catch (error) {
            console.error('Erreur lors de la récupération des paramètres:', error);
            throw error;
        }
    },

    /**
     * Met à jour les profils autorisés à être responsables de mouvements de caisse.
     * 
     * @param {number} projectId 
     * @param {number[]} profileIds - Tableau d'IDs de profils 
     * @returns {Promise}
     */
    updateAllowedProfiles: async (projectId, profileIds) => {
        try {
            const response = await getAxiosInstance().put(
                `v1/projects/${projectId}/cash-movements-allowed-profiles`,
                { profile_ids: profileIds }
            );
            return response.data;
        } catch (error) {
            console.error('Erreur lors de la mise à jour des profils:', error);
            throw error;
        }
    }
};

export default projectSettingsService;