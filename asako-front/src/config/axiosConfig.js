import axios from "axios";
import { toast } from "react-toastify";

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
    refreshSubscribers.push(callback);
};

const onRefreshed = (newToken) => {
    refreshSubscribers.forEach((callback) => callback(newToken));
    refreshSubscribers = [];
};

const refreshAccessToken = async () => {
    const oldToken = localStorage.getItem("asakoTokenId");
    const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/v1/auth/refresh`,
        {},
        { headers: { Authorization: `Bearer ${oldToken}` } },
    );
    const newToken = response.data.access_token;
    localStorage.setItem("asakoTokenId", newToken);
    return newToken;
};

// Déjà sur /login : recharger la page relancerait les mêmes appels, et donc une boucle.
const redirectToLogin = () => {
    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
};

// Message affiché par la page de login après la redirection (voir Login.jsx)
export const LOGIN_MESSAGE_KEY = "asakoLoginMessage";

// Réponse 403 de EnsureProjectAccess : l'utilisateur n'est pas membre du projet de l'URL
const PROJECT_ACCESS_DENIED = "PROJECT_ACCESS_DENIED";
let isLoggingOut = false;

// Déconnecte l'utilisateur et le renvoie au login. Le message est gardé en sessionStorage
// pour survivre au rechargement de la page ; plusieurs requêtes refusées en même temps
// ne déclenchent qu'une seule déconnexion.
const logoutForbiddenProject = () => {
    if (isLoggingOut) return;
    isLoggingOut = true;
    localStorage.removeItem("asakoTokenId");
    sessionStorage.removeItem("AsakoProject");
    sessionStorage.setItem(LOGIN_MESSAGE_KEY, "Accès refusé à ce projet. Vous serez déconnecté.");
    redirectToLogin();
};

const attachInterceptors = (axiosInstance) => {
    axiosInstance.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;

            const isAuthRoute =
                originalRequest.url?.includes("/auth/refresh") || originalRequest.url?.includes("/auth/login");

            const hasToken = !!localStorage.getItem("asakoTokenId");

            if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute && hasToken) {
                originalRequest._retry = true;

                if (!isRefreshing) {
                    isRefreshing = true;
                    try {
                        const newToken = await refreshAccessToken();
                        isRefreshing = false;
                        onRefreshed(newToken);
                    } catch (refreshError) {
                        isRefreshing = false;
                        refreshSubscribers = [];
                        localStorage.removeItem("asakoTokenId");
                        redirectToLogin();
                        return Promise.reject(refreshError);
                    }
                }

                return new Promise((resolve) => {
                    subscribeTokenRefresh((newToken) => {
                        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
                        resolve(axiosInstance(originalRequest));
                    });
                });
            }

            if (error.response?.status === 401) {
                redirectToLogin();
            } else if (error.response?.status === 403 && error.response.data?.code === PROJECT_ACCESS_DENIED) {
                logoutForbiddenProject();
            } else if (error.response?.status === 422) {
                toast.error("Erreur de validation");
            } else if (error.response) {
                const errorMessage = error.response.data?.message || "Erreur du serveur";
                toast.error(errorMessage);
            } else if (error.request) {
                toast.error("Aucune réponse du serveur");
            } else {
                toast.error(error.message);
            }
            return Promise.reject(error);
        },
    );
};

export const getMultiPartAxiosInstance = () => {
    const token = localStorage.getItem("asakoTokenId");
    const axiosInstance = axios.create({
        baseURL: process.env.REACT_APP_API_URL,
        headers: {
            "X-Requested-With": "XMLHttpRequest",
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
        },
    });
    attachInterceptors(axiosInstance);
    return axiosInstance;
};

const getAxiosInstance = () => {
    const token = localStorage.getItem("asakoTokenId");
    const axiosInstance = axios.create({
        baseURL: process.env.REACT_APP_API_URL,
        headers: {
            "X-Requested-With": "XMLHttpRequest",
            Authorization: `Bearer ${token}`,
        },
    });
    attachInterceptors(axiosInstance);
    return axiosInstance;
};
export default getAxiosInstance;
