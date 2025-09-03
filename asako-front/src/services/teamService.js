import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) =>
    projectId != null
        ? { headers: { 'X-Project-Id': String(projectId) } }
        : {};

const teamService = {
  deleteMember: async (memberId, projectId) => {
    const response = await getAxiosInstance().delete(`v1/projects/${projectId}/members/${memberId}`);
    return response.data;
  },

  updateMember: async (data, memberId, projectId) => {
    const response = await getAxiosInstance().put(`v1/projects/${projectId}/members/${memberId}`, data);
    return response.data;
  },

  addNewMemberToProject: async (data, projectId) => {
    const response = await getAxiosInstance().post(`v1/projects/${projectId}/members`, data);
    return response.data;
  },

  getAllRole: async () => {
    const response = await getAxiosInstance().get(`v1/roles`);
    return response.data;
  },

  getMemberByProjectId: async (projectId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/members`);
    return response.data;
  },

  createTraining: async (data) => {
    const response = await getAxiosInstance().post(`/v1/trainings`, data);
    return response.data;
  },

  updateTraining: async (trainingId, data) => {
    const response = await getAxiosInstance().put(`/v1/trainings/${trainingId}`, data);
    return response.data;
  },

  deleteTraining: async (trainingId) => {
    const response = await getAxiosInstance().delete(`/v1/trainings/${trainingId}`);
    return response.data;
  },

  getTrainingTypes: async () => {
    const response = await getAxiosInstance().get(`/v1/trainings/types`);
    return response.data;
  },

  getAllTrainingTypes: async () => {
    const response = await getAxiosInstance().get(`/v1/trainings/types`);
    return response.data;
  },

  createTrainingType: async (data) => {
    const response = await getAxiosInstance().post(`/v1/trainings/types`, data);
    return response.data;
  },

  updateTrainingType: async (id, data) => {
    const response = await getAxiosInstance().put(`/v1/trainings/types/${id}`, data);
    return response.data;
  },

  deleteTrainingType: async (id) => {
    const response = await getAxiosInstance().delete(`/v1/trainings/types/${id}`);
    return response.data;
  },

  getTrainingsPaginated: async (page = 1, perPage = 10) => {
    const response = await getAxiosInstance().get(`/v1/trainings?page=${page}&per_page=${perPage}`);
    return response.data;
  },

  getTrainingsFiltered: async (filters, page = 1, perPage = 10) => {
    const params = new URLSearchParams({ ...filters, page, per_page: perPage });
    const response = await getAxiosInstance().get(`/v1/trainings/filtered?${params.toString()}`);
    return response.data;
  },

  getStudentsPaginated: async (projectId, page = 1, perPage = 10, filters = {}) => {
    const params = new URLSearchParams({ ...filters, page, per_page: perPage });
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/students?${params.toString()}`);
    return response.data;
  },

  createStudent: async (projectId, data) => {
    const response = await getAxiosInstance().post(`/v1/projects/${projectId}/students`, data);
    return response.data;
  },

  updateStudent: async (projectId, studentId, data) => {
    const response = await getAxiosInstance().put(`/v1/projects/${projectId}/students/${studentId}`, data);
    return response.data;
  },

  deleteStudent: async (projectId, studentId) => {
    const response = await getAxiosInstance().delete(`/v1/projects/${projectId}/students/${studentId}`);
    return response.data;
  },

  getStudentById: async (projectId, studentId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/students/${studentId}`);
    return response.data;
  },

  getMembersPaginated: async (projectId, page = 1, perPage = 10, filters = {}, options = {}) => {
    const params = new URLSearchParams();

    if (filters.name) {
      params.set("name", String(filters.name));
    }

    // profils[] uniquement si non vide
    if (Array.isArray(filters.profils) && filters.profils.length > 0) {
      filters.profils.forEach((p) => params.append("profils[]", Number(p)));
    }

    // roles[] uniquement si non vide
    if (Array.isArray(filters.roles) && filters.roles.length > 0) {
      filters.roles.forEach((r) => params.append("roles[]", Number(r)));
    }

    if (filters.year) {
      params.set("year", Number(filters.year));
    }
    if (filters.month) {
      params.set("month", Number(filters.month));
    }

    params.set("page", page);
    params.set("per_page", perPage);

    const axios = getAxiosInstance();
    const response = await axios.get(
      `/v1/projects/${projectId}/members-filtered?${params.toString()}`,
      options?.signal ? { signal: options.signal } : undefined
    );

  
    return response?.data ?? { data: [], current_page: 1, last_page: 1, per_page: perPage, total: 0 };
  },
};

    /**
     * Enleve le membre du projet
     * 
     * @param {Int16Array} memberId l'identifiant du membre
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns void
     */
    deleteMember: async (memberId, projectId) => {
        const response = await getAxiosInstance().delete(`v1/projects/${projectId}/members/${memberId}`);
        return response.data;
    },


    /**
     * Met à jour les informations du membre
     * 
     * @param {Array} data Les informations du membre
     * @param {Int16Array} memberId l'identifiant du membre
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns 
     */
    updateMember: async (data, memberId, projectId) => {
        const response = await getAxiosInstance().put(`v1/projects/${projectId}/members/${memberId}`, data);
        return response.data;
    },

    /**
     * Ajoute un nouveau membre à l'équipe du projet actuelle
     * 
     * @param {Array} data Les informations du nouveau membre
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns 
     */
    addNewMemberToProject: async (data, projectId) => {
        const response = await getAxiosInstance().post(`v1/projects/${projectId}/members`, data);
        return response.data;
    },

    /**
     * Récupère tous les postes
     */
    getAllRole: async () => {
        const response = await getAxiosInstance().get(`v1/roles`);
        return response.data;
    },

    /**
     * Récupère tous les membres du projet
     * 
     * @param {Int16Array} projectId l'identifiant du projet
     * @returns les membres du projets
     */
    getMemberByProjectId: async (projectId) => {
        const response = await getAxiosInstance().get(`/v1/projects/${projectId}/members`);
        return response.data;
    },

    /**
     * Crée une nouvelle formation
     * 
     * @param {Object} data Les données de la formation
     * @returns 
     */
    createTraining: async (data, projectId) => {
        const payload = {
            ...data,
            project_id:
                data?.project_id ?? (projectId !== undefined && projectId !== null ? projectId : undefined),
        };
        const response = await getAxiosInstance().post(`/v1/trainings`, payload, withProjectHeader(projectId));
        return response.data;
    },

    /**
     * Met à jour une formation existante
     * @param {Object} data Les données de la formation
     * @param {Int16Array} trainingId L'identifiant de la formation
     * @returns 
     */
    updateTraining: async (trainingId, data, projectId) => {
        const cfg = {
            ...withProjectHeader(projectId),
            params: projectId != null ? { project_id: projectId } : {},
        };
        const response = await getAxiosInstance().put(`/v1/trainings/${trainingId}`, data, cfg);
        return response.data;
    },


    /**
     * Supprime une formation
     * @param {Int16Array} trainingId L'identifiant de la formation
     * @returns 
     */
    deleteTraining: async (trainingId, projectId) => {
        const cfg = {
            ...withProjectHeader(projectId),
            params: projectId != null ? { project_id: projectId } : {},
        };
        const response = await getAxiosInstance().delete(`/v1/trainings/${trainingId}`, cfg);
        return response.data;
    },


    /**
     * Récupère tous les types de formation
     */
    getTrainingTypes: async () => {
        const response = await getAxiosInstance().get(`/v1/trainings/types`);
        return response.data;
    },

    /**
     * Récupère un type de formation par son identifiant
     * @param {Int16Array} id L'identifiant du type de formation
     * @returns 
     */
    getAllTrainingTypes: async () => {
        const response = await getAxiosInstance().get(`/v1/trainings/types`);
        return response.data;
    },

    /**
     * Crée un nouveau type de formation
     * @param {Object} data Les données du type de formation
     * @returns 
     */
    createTrainingType: async (data) => {
        const response = await getAxiosInstance().post(`/v1/trainings/types`, data);
        return response.data;
    },

    /**
     * Met à jour un type de formation
     * @param {Int16Array} id L'identifiant du type de formation
     * @param {Object} data Les données à mettre à jour
     * @returns 
     */
    updateTrainingType: async (id, data) => {
        const response = await getAxiosInstance().put(`/v1/trainings/types/${id}`, data);
        return response.data;
    },
    /**
     * Supprime un type de formation
     * @param {Int16Array} id L'identifiant du type de formation
     * @returns 
     */
    deleteTrainingType: async (id) => {
        const response = await getAxiosInstance().delete(`/v1/trainings/types/${id}`);
        return response.data;
    },

    /**
     * Récupère les formations paginées
     * @param {Int16Array} page Le numéro de la page à charger
     * @param {Int16Array} perPage Le nombre d'éléments par page
     * @returns 
     */
    getTrainingsPaginated: async (page = 1, perPage = 10, projectId) => {
        const params = new URLSearchParams({ page, per_page: perPage });
        if (projectId != null) params.set('project_id', projectId);
        const response = await getAxiosInstance().get(`/v1/trainings?${params.toString()}`, withProjectHeader(projectId));
        return response.data;
    },

    /**
     * Récupère les formations filtrées
     * @param {Object} filters Les filtres à appliquer
     * @param {Int16Array} page Le numéro de la page à charger
     * @param {Int16Array} perPage Le nombre d'éléments par page
     * @returns 
     */
    getTrainingsFiltered: async (filters, page = 1, perPage = 10, projectId) => {
        const merged = { ...filters, page, per_page: perPage };
        if (projectId != null && !merged.project_id) {
            merged.project_id = projectId;
        }
        const params = new URLSearchParams(merged);
        const response = await getAxiosInstance().get(`/v1/trainings/filtered?${params.toString()}`, withProjectHeader(projectId));
        return response.data;
    },

    /**
     * Récupère la liste paginée des étudiants pour un projet
     * @param {number} projectId
     * @param {number} page
     * @param {number} perPage
     * @param {object} filters
     */
    getStudentsPaginated: async (projectId, page = 1, perPage = 10, filters = {}) => {
        const params = new URLSearchParams({ ...filters, page, per_page: perPage });
        const response = await getAxiosInstance().get(`/v1/projects/${projectId}/students?${params.toString()}`);
        return response.data;
    },

    /**
     * Crée un nouvel étudiant dans un projet
     * @param {number} projectId
     * @param {object} data
     */
    createStudent: async (projectId, data) => {
        const response = await getAxiosInstance().post(`/v1/projects/${projectId}/students`, data);
        return response.data;
    },

    /**
     * Met à jour les infos d’un étudiant dans un projet
     * @param {number} projectId
     * @param {number} studentId
     * @param {object} data
     */
    updateStudent: async (projectId, studentId, data) => {
        const response = await getAxiosInstance().put(`/v1/projects/${projectId}/students/${studentId}`, data);
        return response.data;
    },

    /**
     * Supprime un étudiant d’un projet (soft delete)
     * @param {number} projectId
     * @param {number} studentId
     */
    deleteStudent: async (projectId, studentId) => {
        const response = await getAxiosInstance().delete(`/v1/projects/${projectId}/students/${studentId}`);
        return response.data;
    },

    /**
     * Récupère un étudiant par son ID (dans un projet)
     * @param {number} projectId
     * @param {number} studentId
     */
    getStudentById: async (projectId, studentId) => {
        const response = await getAxiosInstance().get(`/v1/projects/${projectId}/students/${studentId}`);
        return response.data;
    },

}
export default teamService;

export const getMemberFullName = (member) => `${member.first_name} ${member.last_name}`;
export const getStudentFullName = (student) => `${student.first_name} ${student.last_name}`;
