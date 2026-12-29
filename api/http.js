// http://apifox.com/apidoc/shared-8776d148-3d28-42a1-bf4b-c2285ac6e644/api-264486153
let baseUrl = '';

//mock模拟数据
// baseUrl = 'https://m1.apifoxmock.com/m1/4728220-0-default/api'
// 线上后端
// baseUrl = 'http://47.99.223.116:8081'
// 本地后端
baseUrl = 'http://localhost:8081'

// 网络异常或非 200 响应时的最大重试次数
const MAX_RETRY = 3;

// token 过期后是否已跳转登录页，避免并发请求重复打开登录页；请求成功后复位
let redirecting = false;

// token 过期：清掉登录态并跳登录页，重试无意义
const handleTokenExpired = (message) => {
	uni.removeStorageSync('token');
	uni.removeStorageSync('userInfo');
	uni.showToast({
		title: message,
		icon: 'none',
	});
	if (!redirecting) {
		redirecting = true;
		uni.navigateTo({ url: '/pages/login/index' });
	}
};

export default function http(url, data = {}, method = 'GET') {
	return new Promise((resolve, reject) => {
		// retried 为已重试次数
		const send = (retried) => {
			uni.request({
				url: baseUrl + (url.startsWith('/') ? url : '/' + url), // 确保路径拼接正确
				data,
				method,
				header: {
					'token': uni.getStorageSync('token') || '', // 使用同步方法获取 token
				},
				success: res => {
					if (res.statusCode !== 200) {
						failOrRetry(retried, `服务器响应异常（${res.statusCode}）`);
						return;
					}
					if (res.data.code === 1 || res.data.code === 200) {
						redirecting = false;
						resolve(res.data.data);
					} else if (res.data.code === 401) {
						const message = (res.data.data && res.data.data.message) || '登录已过期，请重新登录';
						handleTokenExpired(message);
						reject(message);
					} else if (res.data.code === 0) {
						uni.showToast({
							title: res.data.msg,
							icon: 'none',
						});
						reject(res.data.msg);
					} else {
						// 其余业务错误（如 409），后端 data 里是 { message }
						const message = (res.data.data && res.data.data.message) || '请求失败';
						uni.showToast({
							title: message,
							icon: 'none',
						});
						reject(message);
					}
				},
				fail: () => {
					failOrRetry(retried, '服务器请求失败，请稍后重试');
				},
			});
		};

		// 超过最大重试次数后不再重试，提示并 reject，避免 Promise 一直挂起
		const failOrRetry = (retried, message) => {
			if (retried < MAX_RETRY) {
				send(retried + 1);
				return;
			}
			uni.showToast({
				title: message,
				icon: 'none',
			});
			reject(message);
		};

		send(0);
	});
}
