import axios from "axios";

const FacebookService = {
  async getPageInformation() {
    const pageId = process.env.REACT_APP_FACEBOOK_PAGE_ID;
    const pageAccessToken = process.env.REACT_APP_FACEBOOK_PAGE_TOKEN;

    try {
      const response = await axios.get(`https://graph.facebook.com/${pageId}`, {
        params: {
          access_token: pageAccessToken,
          fields: "id,name,about,fan_count,link,category",
        },
      });

      return response.data;
    } catch (error) {
      console.error("Erreur lors de la récupération des infos de la page :", error);
      throw error;
    }
  },
};

export default FacebookService;
