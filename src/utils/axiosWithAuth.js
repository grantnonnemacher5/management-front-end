import axios from "axios";

const baseUrl = process.env.EP_API_URL;

const axiosAuth = () => {
    const token = localStorage.getItem('jwt')
    return axios.create({
        baseURL: baseUrl || "",
        headers: {
            Authorization: token
        }
    })
}

export default axiosAuth;