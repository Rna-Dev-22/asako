import axios from "axios";

const axiosNotAuthentified = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
    },
});

export default axiosNotAuthentified;