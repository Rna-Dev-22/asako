import getAxiosInstance from "config/axiosConfig";

const utilService = {
    configureRoleOption (roles) {
        const roleOptions = [];
        roles.forEach(role => {
            roleOptions.push({value: role.id, label: role.name})
        });
        return roleOptions;
    },

    configureProfilOption (profils) {
        const profilOptions = [];
        profils.forEach(profil => {
            profilOptions.push({value: profil.id, label: profil.name})
        });
        return profilOptions;
    },

    parseDateFromDatePicker(date) {
        if (!date) {
            return "";  
        }
        return date.toLocaleString().split(' ')[0];
    },

    getFile: async (filePath) => {
        const response = await getAxiosInstance().get(`v1/files`, {params: {filepath: filePath}});
        return response.data.url;
    },
    
    downloadFile: async (filePath) => {
        const response = await getAxiosInstance().get(`v1/files/download`, {responseType: 'blob',params: {filepath: filePath}});
        return response.data;
    },

    isWithoutSpecialChar : (value) => {
        return /^[A-Za-z0-9_-]*$/.test(value);
    },

    truncateText : (text, maxLength) => {
        if (!text || typeof text !== 'string' || maxLength < 3) {
            return text; 
        }
        if (text.length <= maxLength) {
            return text;
        }
        const truncatedLength = maxLength - 3; 
        return text.substring(0, truncatedLength) + '...';
    },

    validatePhoneNumberInput: (value) => {
        const regex = /^\+?[0-9]*$/; 
        return regex.test(value);
    },

    validateEmail: (email) => {
        const regex = /\S+@\S+\.\S+/;
        return regex.test(email);
    },

    stripHTML : (htmlString) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlString, 'text/html');
        return doc.body.textContent || "";
    },

    pluralize : (array, word) => {
        if (!Array.isArray(array)) return word;
        return array.length > 1 ? `${word}s` : word;
    },

    pluralizeInt : (number, word) => {
        if (!number) return word;
        return number > 1 ? `${word}s` : word;
    },

    filterByMinValue: (array, columnName, minValue = 0) => {
        if (!Array.isArray(array)) return [];
        return array.filter(item => {
            const value = Number(item[columnName] ?? 0);
            return value >= minValue;
        });
    }
}

export default utilService;