import getAxiosInstance from "config/axiosConfig";

const exportService = {
    /**
     * Export des mouvements de caisse en PDF
     * @param {number} projectId - ID du projet
     * @param {object} filters - Filtres (dates, caisse, etc.)
     */
    exportMovementsPdf: async (projectId, filters = {}) => {
        try {
            // 1. Faire l'appel API
            const response = await getAxiosInstance().get(
                `v1/projects/${projectId}/cash-movements/export/pdf`,
                {
                    params: filters, // Les filtres deviennent des query params (?start_date=...&end_date=...)
                    responseType: 'blob' // IMPORTANT : indique qu'on attend un fichier binaire
                }
            );
            
            // 2. Créer une URL temporaire pour le fichier
            const url = window.URL.createObjectURL(new Blob([response.data]));
            
            // 3. Créer un lien invisible
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `mouvements-caisse-${new Date().toISOString().split('T')[0]}.pdf`);
            
            // 4. Simuler un clic pour télécharger
            document.body.appendChild(link);
            link.click();
            
            // 5. Nettoyer
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erreur lors de l\'export PDF:', error);
            throw error;
        }
    },

    /**
     * Export des mouvements de caisse en Excel
     */
    exportMovementsExcel: async (projectId, filters = {}) => {
        try {
            const response = await getAxiosInstance().get(
                `v1/projects/${projectId}/cash-movements/export/excel`,
                {
                    params: filters,
                    responseType: 'blob'
                }
            );
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `mouvements-caisse-${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erreur lors de l\'export Excel:', error);
            throw error;
        }
    },

    /**
     * Export des caisses en PDF
     */
    exportRegistersPdf: async (projectId) => {
        try {
            const response = await getAxiosInstance().get(
                `v1/projects/${projectId}/cash-registers/export/pdf`,
                {
                    responseType: 'blob'
                }
            );
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `caisses-${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erreur lors de l\'export PDF:', error);
            throw error;
        }
    },

    /**
     * Export des caisses en Excel
     */
    exportRegistersExcel: async (projectId) => {
        try {
            const response = await getAxiosInstance().get(
                `v1/projects/${projectId}/cash-registers/export/excel`,
                {
                    responseType: 'blob'
                }
            );
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `caisses-${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Erreur lors de l\'export Excel:', error);
            throw error;
        }
    }
};

export default exportService;