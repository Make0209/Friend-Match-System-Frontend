/**
 * Token 相关的工具函数
 */

// Token 的 key
const TOKEN_KEY = 'token';
const USER_INFO_KEY = 'userInfo';

/**
 * 保存 token
 */
export const setToken = (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
};

/**
 * 获取 token
 */
export const getToken = (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
};

/**
 * 删除 token
 */
export const removeToken = (): void => {
    localStorage.removeItem(TOKEN_KEY);
};

/**
 * 保存用户信息
 */
export const setUserInfo = (userInfo: any): void => {
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo));
};

/**
 * 获取用户信息
 */
export const getUserInfo = (): any | null => {
    const userInfo = localStorage.getItem(USER_INFO_KEY);
    return userInfo ? JSON.parse(userInfo) : null;
};

/**
 * 删除用户信息
 */
export const removeUserInfo = (): void => {
    localStorage.removeItem(USER_INFO_KEY);
};

/**
 * 清除所有认证信息
 */
export const clearAuth = (): void => {
    removeToken();
    removeUserInfo();
};

/**
 * 检查是否已登录
 */
export const isAuthenticated = (): boolean => {
    return !!getToken();
};