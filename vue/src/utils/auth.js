const ACCESS_TOKEN_KEY = 'jwt_access_token';

// 保存 AccessToken
export const setAccessToken = (token) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

// 获取 AccessToken
export const getAccessToken = () => {
  return localStorage.getItem(ACCESS_TOKEN_KEY) || '';
};

// 清空所有令牌/信息（登出）
export const clearAuth = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
};

// 判断是否登录
export const isLogin = () => {
  return !!getAccessToken();
};