import getAxiosInstance from "config/axiosConfig";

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

export default teamService;

export const getMemberFullName = (member) => `${member.first_name} ${member.last_name}`;
export const getStudentFullName = (student) => `${student.first_name} ${student.last_name}`;
