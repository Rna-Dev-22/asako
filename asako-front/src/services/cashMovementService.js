
import getAxiosInstance from "config/axiosConfig";

const cashMovementService = {

  create: async (projectId, data) => {
    return await getAxiosInstance().post(
      `v1/projects/${projectId}/cash-movements`,
      data
    );
  },
  delete: async (projectId, cashMovementId) => {
  return await getAxiosInstance().delete(`v1/projects/${projectId}/cash-movements/${cashMovementId}`);
},

};

export default cashMovementService;
