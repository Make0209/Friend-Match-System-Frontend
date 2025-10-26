import axios from 'axios';
import { showToast } from 'vant';
import { getToken, clearAuth } from '../utils/auth';

const myAxios = axios.create({
    baseURL: 'http://192.168.1.192:8080/api',
    withCredentials: true,
});

// 请求拦截器 - 自动添加 token
myAxios.interceptors.request.use(
    (config) => {
        // 从 localStorage 获取 token
        const token = getToken();

        // 🔍 调试日志
        console.log('===== 请求拦截器 =====');
        console.log('请求 URL:', config.url);
        console.log('Token 值:', token);
        console.log('原始请求头:', config.headers);

        if (token) {
            // 将 token 添加到请求头
            config.headers['Authorization'] = `Bearer ${token}`;

            // 🔍 确认添加后的请求头
            console.log('添加 Token 后的请求头:', config.headers);
        } else {
            console.warn('⚠️ Token 不存在！');
        }

        console.log('=====================');
        return config;
    },
    (error) => {
        console.error('请求拦截器错误:', error);
        return Promise.reject(error);
    }
);

// 响应拦截器 - 处理 token 过期
myAxios.interceptors.response.use(
    (response) => {
        // 🔍 调试日志
        console.log('===== 响应成功 =====');
        console.log('响应 URL:', response.config.url);
        console.log('响应状态:', response.status);
        console.log('响应数据:', response.data);
        console.log('===================');
        return response;
    },
    (error) => {
        console.error('===== 响应错误 =====');
        console.error('错误信息:', error);
        console.error('错误响应:', error.response);
        console.error('===================');

        if (error.response) {
            const status = error.response.status;
            const code = error.response.data?.code;

            // 401 或 40100 表示未授权，token 可能过期或无效
            if (status === 401 || code === 40100) {
                // 清除 token 和用户信息
                clearAuth();

                showToast({
                    message: '登录已过期，请重新登录',
                    position: 'top'
                });

                // 跳转到登录页
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1500);
            } else if (status === 403) {
                showToast({
                    message: '没有权限访问',
                    position: 'top'
                });
            } else if (status === 500) {
                showToast({
                    message: error.response.data?.message || '服务器错误',
                    position: 'top'
                });
            }
        } else if (error.code === 'ECONNABORTED') {
            showToast({
                message: '请求超时，请稍后重试',
                position: 'top'
            });
        } else {
            showToast({
                message: '网络连接失败',
                position: 'top'
            });
        }
        return Promise.reject(error);
    }
);

export default myAxios;