// http://apifox.com/apidoc/shared-8776d148-3d28-42a1-bf4b-c2285ac6e644/api-264486153
let baseUrl = '';

//mock模拟数据
// baseUrl = 'https://m1.apifoxmock.com/m1/4728220-0-default/api'
// 线上后端
baseUrl = 'http://47.99.223.116:8081'

export default function http(url, data = {}, method = 'GET') {
	return new Promise((resolve, reject) => {
		uni.request({
			url: baseUrl + (url.startsWith('/') ? url : '/' + url), // 确保路径拼接正确
			data,
			method,
			header: {
				'token': uni.getStorageSync('token') || '', // 使用同步方法获取 token
			},
			success: res => {
				if (res.statusCode === 200) {
				if (res.data.code === 1 || res.data.code === 200) {
					resolve(res.data.data);
				} else if (res.data.code === 0) {
					uni.showToast({
						title: res.data.msg,
						icon: 'none',
					});
					reject(res.data.msg);
				} else {
					// 业务错误（如 401/409），后端 data 里是 { message }
					const message = (res.data.data && res.data.data.message) || '请求失败';
					uni.showToast({
						title: message,
						icon: 'none',
					});
					reject(message);
				}
			}
			},
			fail: () => {
				uni.showToast({
					title: '服务器请求失败，请稍后重试', // 修改为更明确的提示信息
					icon: 'none',
				});
			},
		});
	});
}