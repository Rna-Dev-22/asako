import getAxiosInstance from "config/axiosConfig";

const withProjectHeader = (projectId) =>
  projectId != null
    ? { headers: { "X-Project-Id": String(projectId) } }
    : {};

const teamService = {
  // ------- MEMBERS -------
  deleteMember: async (memberId, projectId) => {
    const response = await getAxiosInstance().delete(
      `v1/projects/${projectId}/members/${memberId}`
    );
    return response.data;
  },

  resendMemberEmail: async (memberId, projectId) => {
    const response = await getAxiosInstance().post(
      `v1/projects/${projectId}/members/${memberId}/resend-email`
    );
    return response.data;
  },


  updateMember: async (data, memberId, projectId) => {
    const response = await getAxiosInstance().put(
      `v1/projects/${projectId}/members/${memberId}`,
      data
    );
    return response.data;
  },

  addNewMemberToProject: async (data, projectId) => {
    const response = await getAxiosInstance().post(
      `v1/projects/${projectId}/members`,
    data,
      {
        validateStatus: (status) => {
            return status >= 200 && status < 300 || status === 409; 
        },
      }
    );
    return response;
  },
  
  getAllRole: async () => {
    const response = await getAxiosInstance().get(`/v1/roles`);
    return response.data;
  },

  getMembersByProjectId: async (projectId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/members`
    );
    return response.data;
  },

  getMemberById: async (projectId, memberId) => {
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/members/${memberId}`
    );
    return response.data;
  },

  getTrainerTrainings: async (projectId, userId, page = 1, perPage = 100) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: { page, per_page: perPage, ...(projectId != null ? { project_id: projectId } : {}) },
    };
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/trainers/${userId}/trainings`,
      cfg
    );
    return response.data;
  },

  recordTrainingPayment: async (trainingId, amount, studentIds, projectId) => {

    if (!studentIds || studentIds.length === 0) {
      return; 
    }

    const today = new Date().toISOString().split('T')[0];
    
    const paymentPromises = studentIds.map(studentId => {

      const payload = {
        student_id: studentId, 
        training_id: trainingId, 
        amount: amount,
        project_id: projectId, 
        payment_date: today, 
      };

      return getAxiosInstance().post(`/payments`,payload);
    });

    const responses = await Promise.all(paymentPromises);
    return responses.map(res => res.data);
  },

  getPaymentHistory: async (studentId, trainingId, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
    };
    const response = await getAxiosInstance().get(
      `/v1/trainings/payments/history/${studentId}/${trainingId}`,
      cfg
    );
    return response.data.data;
  },

  getStudentsFiltered: async (trainingId, page = 1, perPage = 10, projectId, filters = {}) => {

      const params = { 
          page, 
          per_page: perPage,
          ...(projectId != null ? { project_id: projectId } : {}),
          ...filters, 
      };    
      const cfg = {
          ...withProjectHeader(projectId),
          params: params,
      };
      const response = await getAxiosInstance().get(
          `/v1/trainings/${trainingId}/students/payment-status`,
          cfg
      );
      return response.data;
  },

  createTraining: async (data, projectId) => {
    const payload = {
      ...data,
      project_id:
        data?.project_id ?? (projectId != null ? Number(projectId) : undefined),
    };
    const response = await getAxiosInstance().post(
      `/v1/trainings`,
      payload,
      withProjectHeader(projectId)
    );
    return response.data;
  },

  updateTraining: async (trainingId, data, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: projectId != null ? { project_id: projectId } : {},
    };
    const response = await getAxiosInstance().put(
      `/v1/trainings/${trainingId}`,
      data,
      cfg
    );
    return response.data;
  },

  deleteTraining: async (trainingId, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: projectId != null ? { project_id: projectId } : {},
    };
    const response = await getAxiosInstance().delete(
      `/v1/trainings/${trainingId}`,
      cfg
    );
    return response.data;
  },

  getTrainingsPaginated: async (page = 1, perPage = 10, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: {
        page,
        per_page: perPage,
        ...(projectId != null ? { project_id: projectId } : {}),
      },
    };
    const response = await getAxiosInstance().get(`/v1/trainings`, cfg);
    return response.data;
  },

  getTrainingsFiltered: async (filters, page = 1, perPage = 10, projectId) => {
    const merged = { ...filters, page, per_page: perPage };
    if (projectId != null && !merged.project_id) merged.project_id = projectId;
    const cfg = { ...withProjectHeader(projectId), params: merged };
    const response = await getAxiosInstance().get(`/v1/trainings/filtered`, cfg);
    return response.data;
  },

  // Détail + apprenants liés (paginé côté API)
  getTrainingWithStudents: async (trainingId, page = 1, perPage = 10, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: {
        page,
        per_page: perPage,
        ...(projectId != null ? { project_id: projectId } : {}),
      },
    };
    const response = await getAxiosInstance().get(
      `/v1/trainings/${trainingId}/with-students`,
      cfg
    );
    return response.data;
  },

  // Attache en masse des apprenants à une formation
  bulkAttachStudentsToTraining: async (trainingId, studentIds, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: projectId != null ? { project_id: projectId } : {},
    };
    const response = await getAxiosInstance().post(
      `/v1/trainings/${trainingId}/students/bulk-attach`,
      { student_ids: studentIds },
      cfg
    );
    return response.data;
  },

  // Options pour un select (gros per_page)
  getTrainingOptions: async (perPage = 1000, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: {
        per_page: perPage,
        ...(projectId != null ? { project_id: projectId } : {}),
      },
    };
    const response = await getAxiosInstance().get(`/v1/trainings`, cfg);
    return response.data;
  },

  getTrainingWithTrainers: async (trainingId, page = 1, perPage = 10, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: { page, per_page: perPage, ...(projectId != null ? { project_id: projectId } : {}) },
    };
    const response = await getAxiosInstance().get(`/v1/trainings/${trainingId}/with-trainers`, cfg);
    return response.data;
  },

  bulkAttachTrainersToTraining: async (trainingId, userIds, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: projectId != null ? { project_id: projectId } : {},
    };
    const response = await getAxiosInstance().post(`/v1/trainings/${trainingId}/trainers/bulk-attach`, { user_ids: userIds }, cfg);
    return response.data;
  },

  softSyncTrainersForTraining: async (trainingId, userIds, projectId) => {
    const cfg = {
      ...withProjectHeader(projectId),
      params: projectId != null ? { project_id: projectId } : {},
    };
    const response = await getAxiosInstance().post(`/v1/trainings/${trainingId}/trainers/sync`, { user_ids: userIds }, cfg);
    return response.data;
  },

  syncTrainerTrainings: async (projectId, userId, training_ids) => {
    const response = await getAxiosInstance().post(
      `/v1/projects/${projectId}/trainers/${userId}/trainings/sync`,
      { training_ids },
      { headers: { "X-Project-Id": String(projectId) } }
    );
    return response.data;
  },


  // ------- TRAINING TYPES -------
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
    const response = await getAxiosInstance().put(
      `/v1/trainings/types/${id}`,
      data
    );
    return response.data;
  },

  deleteTrainingType: async (id) => {
    const response = await getAxiosInstance().delete(
      `/v1/trainings/types/${id}`
    );
    return response.data;
  },

  // ------- STUDENTS (scopé projet) -------
  getStudentsPaginated: async (projectId, page = 1, perPage = 10, filters = {}) => {
    const params = new URLSearchParams({ ...filters, page, per_page: perPage });
    const response = await getAxiosInstance().get(
      `/v1/projects/${projectId}/students?${params.toString()}`
    );
    return response.data;
  },

  createStudent: async (projectId, data) => {
    const response = await getAxiosInstance().post(
      `/v1/projects/${projectId}/students`,
      data
    );
    return response.data;
  },

  updateStudent: async (projectId, studentId, data) => {
    const response = await getAxiosInstance().put(
      `/v1/projects/${projectId}/students/${studentId}`,
      data
    );
    return response.data;
  },

  deleteStudent: async (projectId, studentId) => {
    const response = await getAxiosInstance().delete(
      `/v1/projects/${projectId}/students/${studentId}`
    );
    return response.data;
  },

  getMembersByProjectId: async (projectId) => {
    const response = await getAxiosInstance().get(`/v1/projects/${projectId}/members`);
    return response.data;
  },

  searchUsers: async (query) => {
    const response = await getAxiosInstance().get("/v1/trainings/users/search", {
      params: { query },
    });
    return response.data;
  },

  getAllRole: async () => {
    const response = await getAxiosInstance().get("/v1/roles");
    return response.data;
  },

  // ------- MEMBERS (filtered) -------
  getMembersPaginated: async (
    projectId,
    page = 1,
    perPage = 10,
    filters = {},
    options = {}
  ) => {
    const params = new URLSearchParams();
    if (filters.name) params.set("name", String(filters.name));
    if (Array.isArray(filters.profils) && filters.profils.length > 0) {
      filters.profils.forEach((p) => params.append("profils[]", Number(p)));
    }
    if (Array.isArray(filters.roles) && filters.roles.length > 0) {
      filters.roles.forEach((r) => params.append("roles[]", Number(r)));
    }
    if (filters.year) params.set("year", Number(filters.year));
    if (filters.month) params.set("month", Number(filters.month));
    params.set("page", page);
    params.set("per_page", perPage);
    const axios = getAxiosInstance();
    const response = await axios.get(
      `/v1/projects/${projectId}/members-filtered?${params.toString()}`,
      options?.signal ? { signal: options.signal } : undefined
    );

    return (
      response?.data ?? {
        data: [],
        current_page: 1,
        last_page: 1,
        per_page: perPage,
        total: 0,
      }
    );
  },
};

export default teamService;

export const getMemberFullName = (member) =>
  `${member.first_name} ${member.last_name}`;
export const getStudentFullName = (student) =>
  `${student.first_name} ${student.last_name}`;
export const getTrainerFullName = (user) =>
  `${user.first_name} ${user.last_name}`;
