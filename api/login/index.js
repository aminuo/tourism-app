import http from '../http.js';

// 登录
export const login = (code) => {
  return http('/api/login', { code }, 'POST');
};

// 账号密码注册
export const register = (data) => {
  return http('/api/register', data, 'POST');
};

// 账号密码登录
export const loginByPassword = (data) => {
  return http('/api/login-password', data, 'POST');
};

// 获取用户信息
export const getUserInfo = () => {
  return http('/api/getUserInfo', {}, 'GET');
};

// 更新用户信息
export const updateUserInfo = (data) => {
  const { ...updateData } = data;
  return http('/api/updateUserInfo', updateData, 'POST');
};
