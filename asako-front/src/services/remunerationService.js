import getAxiosInstance from "config/axiosConfig";

const remunerationService = {

  pay: async (userId, year, month) => {
    return await getAxiosInstance().post("v1/remunerations/pay", { user_id: userId, year, month });
  },


  unpay: async (userId, year, month) => {
    return await getAxiosInstance().post("v1/remunerations/unpay", { user_id: userId, year, month });
  },


  isPaid: async (userId, year, month) => {
    const { data } = await getAxiosInstance().get("v1/remunerations/is-paid", { params: { user_id: userId, year, month } });
    return data;
  },

  getAllPaid: async (year, month) => {
   const { data } = await getAxiosInstance().get("v1/remunerations/all", { params: { year, month } });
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
  
    getRemunerationFixe: async (projectId, userId) => {
    const { data } = await getAxiosInstance().get(
      `/v1/projects/${projectId}/members/${userId}/remuneration-fixe`
    );
    return data;
  },

  
};

export default remunerationService;