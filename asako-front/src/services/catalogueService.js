import axiosNotAuthentified from "config/axiosNotAuthentified";
import getAxiosInstanceCustom from "config/axiosConfigCustom";
import productService from "./productService";
import getAxiosInstance from "config/axiosConfig";

const CataLogueService = {

    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosNotAuthentified.post(`/auth-custom/login`, credentials);
        localStorage.setItem("asakoCustomTokenId", response.data.token);
        return true;
    },

    register: async (data) => {
        try {
            const response = await axiosNotAuthentified.post(`/auth-custom/register`, data);
            localStorage.setItem("asakoCustomTokenId", response.data.token);
            return true;
        } catch (error) {
            throw error;
        }
    },

    profil: async (redirectFonction) => {
        try {
            const response = await getAxiosInstanceCustom(redirectFonction).get(`/profile`);
            return response;
        } catch (error) {
            throw error;
        }
    },

    logout: async (redirectFonction) => {
        try {
            const response = await getAxiosInstanceCustom(redirectFonction).post(`/logout`);
            localStorage.removeItem("asakoCustomTokenId");
            return response;
        } catch (error) {
            localStorage.removeItem("asakoCustomTokenId");
            throw error;
        }
    },

    updateProfileInfo: async (data) => {
        try {
            const response = await getAxiosInstanceCustom().post("/profile/update-info", data);
            return response;
        }
        catch (error) {
            throw error;
        }
    },

    updateProfileInfoForAdmin: async (data) => {
        try {
            const response = await getAxiosInstanceCustom().post("/profile/update-info-admin", data);
            return response;
        }
        catch (error) {
            throw error;
        }
    },

    commanderTout: async (idProjet, commandes, userData) => {
            const mailExiste = await CataLogueService.checkMail({
                "email": userData.mail
            }
            )
            const nom = userData.first_name + " " + userData.last_name;
            let client = null;
            let clientId = null;
            if (!mailExiste.data.exists) {
                client = await CataLogueService.addNewClient({
                    "nom": userData.last_name,
                    "prenom": userData.first_name,
                    "email": userData.mail,
                    "telephone": userData.contact_clean,
                    "adresse": userData.adresse,
                }, idProjet);
                clientId = client.data.id;
            } else {
                clientId = mailExiste.data.client.id;
            }
        const responses = [];
        for (const product of commandes) {

            const prixUnitaireTTC = (
                (parseFloat(product.prix_vente) || 0) +
                ((parseFloat(product.tva) || 0) / 100) * (parseFloat(product.prix_vente) || 0)
            );

            const remaind = product.stock - product.quantite;

            const productData = await productService.getProductById(product.type_produit);
            const updateProductItems = await productService.updateProductItems(product.id, {
                'nombre': remaind,
            })
            if (!updateProductItems) {
                return;
            }
            const nameTypeProduct = productData?.name || "Non renseigné";

            const body = {
                project_id: idProjet,
                client_name: userData ? `${userData.first_name} ${userData.last_name}` : product.client_name || "Client inconnu",
                contact_number: String(
                    userData.contact?.phone ||
                    (typeof userData.contact === "object"
                        ? userData.contact.phone
                        : userData.contact) ||
                    "Non renseigné"
                ).replace(/"/g, ""),
                delivery_date: null,
                delivery_location: userData?.adresse || "Non renseigné",
                product_type: nameTypeProduct,
                price: parseFloat(prixUnitaireTTC.toFixed(2)) || 0,
                quantite: parseInt(product.nombre, 10) || 1,
                is_paid: false,
                customer_id: userData.id,
                client_id:clientId,
                product_item_id: product.id,
            };
            try {
                const res = await getAxiosInstanceCustom().post(`/${idProjet}/orders`, body);
                responses.push({ success: true, product_id: product.id, data: res.data });
            } catch (error) {
                console.error(`Erreur lors de la commande du produit ${product.id}:`, error.response?.data || error);
                responses.push({ success: false, product_id: product.id, error: error.response?.data || error });
            }
        }
        return responses;
    },

    getOrderByIdCustom: async (idClient) => {
        try {
            const response = await getAxiosInstanceCustom().get(`/orders/custom/${idClient}`);
            return response;
        } catch (error) {
            throw error;
        }
    },


    updateTaskCardOrder: async (projectId, taskCardOrderId, data) => {
        try {
            const response = await getAxiosInstanceCustom().patch(`/${projectId}/task-card-orders/${taskCardOrderId}`, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    checkMail: async (data) => {
        const response = await getAxiosInstanceCustom().post(
            `/shop-clients/check-email`, data
        );
        return response;
    },

    addNewClient: async (data, projectId) => {
        const payload = {
            ...data,
            project_id: projectId,
        };
        const response = await getAxiosInstanceCustom().post(
            `/${projectId}/shop-clients`,
            payload
        );
        return response.data;
    },

    confirmOtp: async (otpCode) => {
        try {
            const response = await getAxiosInstanceCustom().post("/profile/confirm-email-otp", { 
                otp_code: otpCode 
            });
            return response;
        } catch (error) {
            throw error; 
        }
    },

        updateShopClientById:async (clientId,data) => {
        try {
            const response = await getAxiosInstanceCustom().put(`/shop-clients/${clientId}`,data);
            return response;
        } catch (error) {
            throw error; 
        }
    },

    checkMailUserExist:async (mail) => {
        try {
            const response = await getAxiosInstanceCustom().post(`/check-mailUser`,{
                "mail": mail ,
            });
            return response;
        } catch (error) {
            throw error; 
        }
    },


    getFile: async (filePath) => {
        const response = await getAxiosInstance().get(`v1/files`, {params: {filepath: filePath}});
        return response.data.url;
    },
}
export default CataLogueService;