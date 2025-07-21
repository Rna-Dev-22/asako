import getAxiosInstance from "config/axiosConfig";

const remunerationService = {

  pay: async (userId) => {
    return await getAxiosInstance().post("v1/remunerations/pay", { user_id: userId });
  },


  unpay: async (userId) => {
    return await getAxiosInstance().post("v1/remunerations/unpay", { user_id: userId });
  },


  isPaid: async (userId) => {
    const { data } = await getAxiosInstance().get("v1/remunerations/is-paid", { params: { user_id: userId } });
    return data;
  },

  getAllPaid: async () => {
    const { data } = await getAxiosInstance().get("v1/remunerations/all");
    return data;
  },

  getPaginated: async (projectId, page = 1, perPage = 5) => {
    const { data } = await getAxiosInstance().get(
      `v1/projects/${projectId}/remunerations`,
      { params: { page, per_page: perPage } }
    );
    return data;
  },


  cleanZeroPoint: async () => {
    const { data } = await getAxiosInstance().delete("v1/remunerations/clean-zero");
    return data;
  },

  
};

export default remunerationService;