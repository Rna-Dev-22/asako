import getAxiosInstance from "config/axiosConfig";

import axiosNotAuthentified from 'config/axiosNotAuthentified';

const clientService = {

    getProfil: async (projectId) => {
        const response = await getAxiosInstance().get(`/v1/projects/${projectId}/profil`);
        return response.data
    },

    login: async (email, password) => {
        const credentials = { "mail": email, "password": password };
        const response = await axiosNotAuthentified.post(`/v1/auth/login`, credentials);
        localStorage.setItem("asakoTokenId", response.data.access_token);
        return true;
    },

    register: async (data) => {
        try {
            await axiosNotAuthentified.post(`/v1/auth/register`, data);
            return true;
        } catch (error) {
            throw error;
        }
    },

    logout: async () => {
        localStorage.removeItem("asakoTokenId");
        sessionStorage.removeItem("AsakoProject");
        window.location.href="/login";
    },

    connected () {
        return !!localStorage.getItem('asakoTokenId');
    },

    me: async () => {
        const response = await getAxiosInstance().get(`v1/auth/me`);
        return response.data;
    },

    getToken: async () => {
        return localStorage.getItem('asakoTokenId');
    },

    forgotPassword: async (email) => {
        try {
            const response = await axiosNotAuthentified.post(`/forgot-password`, { email });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    resetPassword: async (email, code, password, passwordConfirm) => {
        try {
            const response = await axiosNotAuthentified.post(`/reset-password`, {
                email,
                code,
                password,
                password_confirmation: passwordConfirm 
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },
    NewPassword: async (uid, password, passwordConfirm) => 
    {
        try {
            const response = await axiosNotAuthentified.post(`/DefinePassword`, {
                uid: uid,
                password: password,
                password_confirmation: passwordConfirm
            });
            return response.data;
        } catch (error) {
            if (error.response && error.response.data) {
                throw error.response.data;
            } else {
                throw error;
            }
        }
    },

    verifyCode: async (email, code) => {
        try {
            const response = await axiosNotAuthentified.post(`/verify-reset-code`, { email, code });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    refreshToken: async () => {
        const oldToken = localStorage.getItem('asakoTokenId');
        const response = await axiosNotAuthentified.post(
            `/v1/auth/refresh`,
            {},
            { headers: { Authorization: `Bearer ${oldToken}` } }
        );
        localStorage.setItem("asakoTokenId", response.data.access_token);
        return response.data.access_token;
    },

}   

export default clientService;