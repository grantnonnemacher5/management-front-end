import axios from "axios";

const baseUrl = process.env.REACT_APP_EP_API_URL;

const axiosAuth = () => {
    const token = localStorage.getItem('jwt')
    return axios.create({
        baseURL: baseUrl || "",
        timeout: 120000,
        headers: {
            Authorization: token
        }
    })
}

export default axiosAuth;