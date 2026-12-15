import axios from "axios";
import router from "@/router/index.js";


const request = axios.create({
    baseURL: import.meta.env.BASE_URL || '/api', //接口统一前缀
    timeout: 10000,  //最长等待时间
})

// ---------- 请求拦截器：发出请求前 ----------
request.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error)
    }
)

// ---------- 响应拦截器：收到响应后 ----------
request.interceptors.response.use(
    (response) => {
        const res = response.data
        //根据后端处理结果，处理Response
        if (res.code !== 200) {
            return Promise.reject(new Error(res.message || "由于某种原因，请求失败"))
        }
        // 成功：直接返回 data，调用方拿到的就是业务数据，不用再 res.data.data
        return res.data
    },
    (error) => {
        // HTTP 层错误（非 2xx）
        if (error.response) {
            const status = error.response.status;
            if (status === 401) {
                // 登录失效：清 token 并跳回登录页
            localStorage.removeItem('token')
            router.push({ name: 'login' })
            }
            error.message = error.response.data?.message || `请求错误（${status}）`
        } else if (error.code === 'ECONNABORTED') {
            error.message = "请求超时"
        } else {
            //其他的统统归结于网络问题
            error.message = '网络异常，请检查网络连接'
        }
        return Promise.reject(error)
    }
)


export default request

