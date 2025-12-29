import Request from '@/common/luch-request/index.js';
import {
	ACCESS_TOKEN,
} from '@/common/util/constants.js';
import configService from './config.service.js';
import tip from '@/common/util/tip.js';
import store from '@/store/index.js';

const apiUrl = configService.apiUrl;

const getTokenStorage = () => {
	let token = '';
	try {
		token = store.getters.tokenHead + store.getters.token;
	} catch (e) {
		// TODO handle the exception
		console.log('getTokenStorage', token);
	}
	return token;
};

const http = new Request();
http.setConfig((config) => {
	/* 设置全局配置 */
	config.baseUrl = apiUrl; /* 根域名不同 */
	config.header = {
		...config.header,
	};
	config.timeout = 15 * 1000
	return config;
});

/**
 * 自定义验证器，如果返回true 则进入响应拦截器的响应成功函数(resolve)，否则进入响应拦截器的响应错误函数(reject)
 * @param { Number } statusCode - 请求响应体statusCode（只读）
 * @return { Boolean } 如果为true,则 resolve, 否则 reject
 */
// 有默认，非必写
http.validateStatus = (statusCode) => {
	return statusCode === 200;
};

http.interceptor.request((config, cancel) => {
	/* 请求之前拦截器 */
	config.header = {
		...config.header,
		Authorization: getTokenStorage(),
	};

	/*
	if (!token) { // 如果token不存在，调用cancel 会取消本次请求，但是该函数的catch() 仍会执行
	  cancel('token 不存在') // 接收一个参数，会传给catch((err) => {}) err.errMsg === 'token 不存在'
	}
	*/
	if (config.loading) {
		uni.showLoading();
	}
	return config;
});


// 必须使用异步函数，注意
http.interceptor.response(
	(response, options) => {
		if (options && options.loading) {
			uni.hideLoading();
		}

		/* 请求之后拦截器 */
		// if (response.data.code !== 200) { // 服务端返回的状态码不等于200，则reject()
		//   return Promise.reject(response)
		// }
		if (response.data.code !== 200) {
			return Promise.reject(response);
		}
		return response.data;
	},
	(response, options) => {
		if (response.statusCode == 502) {
			return tip.alert('网络信号有点开小差了');
		}
		if (options && options.loading) {
			uni.hideLoading();
		}
		// 下面接口不跳加载失败缺省页
		const noJumpApiArr = [
			{ u: '/gateway/site/changeLoginStatus', m:'PUT' },
			{ u: '/gateway/site', m:'PUT' },
			{ u: '/gateway/site', m:'POST' },
			{ u: '/gateway/site', m:'DELETE' },
			{ u: '/gateway/dict/data/type/site_type', m:'GET' },
			{ u: '/gateway/dict/data/type/staff_scale', m:'GET' },
			{ u: '/gateway/staff', m:'PUT' },
			{ u: '/gateway/staff', m:'POST' },
			{ u: '/gateway/staff', m:'DELETE' },
			{ u: '/gateway/location/removeStaff', m:'POST' },
			{ u: '/gateway/location/deployStaff', m:'POST' },
			{ u: '/gateway/multiUser', m:'POST' },
			{ u: '/gateway/multiUser', m:'PUT' },
			{ u: '/gateway/multiUser', m:'DELETE' },
			{ u: '/gateway/location/update', m:'PUT' },
			{ u: '/gateway/location', m:'DELETE' },
			{ u: '/gateway/site/siteList?export=true', m:'GET' },
			{ u: '/gateway/location/type/list?export=true', m:'GET' },
			{ u: '/gateway/location/create', m:'POST' },
			{ u: '/gateway/template', m:'PUT' },
			{ u: '/gateway/template', m:'DELETE' },
			{ u: '/gateway/template', m:'POST' },
			{ u: '/gateway/product/agentPrice', m:'PUT' },
			{ u: '/gateway/product/updateAccreditProduct', m:'PUT' },
			{ u: '/gateway/container/batchSetProduct', m:'POST' },
			{ u: '/gateway/payout/addPayout', m:'POST' },
			{ u: '/gateway/operate/scanCodeOpenContainer', m:'POST' },
			{ u: '/gateway/operate/scanCodeCloseContainer', m:'POST' },
			{ u: '/gateway/operate/shippingOpen', m:'GET' },
			{ u: '/gateway/operate/scanCodeViewContainer', m:'POST' },
			{ u: '/gateway/operate/takeAllProduct', m:'POST' },
			{ u: '/gateway/container/appUpdateContainer', m:'POST' },
			{ u: '/gateway/device/getFacContainer', m:'GET' },
			{ u: '/gateway/device/bindCode', m:'POST' },
			{ u: '/gateway/device/getRssi', m:'GET' },
			{ u: '/gateway/device/restockTest', m:'GET' },
			{ u: '/gateway/device/shippingTest', m:'GET' },
			{ u: '/gateway/operate/onlineContainer', m:'GET' },
			{ u: '/gateway/device/createCabinet', m:'POST' },
			{ u: '/gateway/operate/replaceQrcodeByCode', m:'POST' },
			{ u: '/gateway/operate/unbindCabinet', m:'POST' },
			{ u: '/gateway/multiUser/getUserTypes', m:'GET' },
			{ u: '/gateway/multiUser/switchUserType', m:'GET' },
			{ u: '/gateway/notice/unread', m:'GET' },
			{ u: '/gateway/notice/readAllOrType', m:'POST' },
			{ u: '/gateway/operate/scanCodeAuthentication', m:'POST' },
			{ u: '/gateway/container/', m:'DELETE' },
			
		]
		const currentRoute = getCurrentPages()[getCurrentPages().length - 1].route
		const opt = getCurrentPages()[getCurrentPages().length - 1].options
		if (response) {
			const data = response.data;
			const token = uni.getStorageSync(ACCESS_TOKEN);
			// console.log("------异常响应------", token);
			const _url = response.config.url
			const _m = response.config.method
			if (response.errMsg && response.errMsg.includes('timeout') || response.errno == 600001 || response.errCode == 600001) {
				const isNoJump = noJumpApiArr.some(item => { return _url.includes(item.u) && _m == item.m })
				// 单独处理这个接口， 刚好包含 /gateway/staff
				if (currentRoute != 'commonSub/login/login' && !isNoJump || _url == '/gateway/staffStatistics/getOrderStatistics') {
					if (currentRoute== 'commonSub/page-reload/page-reload') {
						return
					}
					const timeout = setTimeout(() => {
						uni.redirectTo({
							url: `/commonSub/page-reload/page-reload?prePage=${currentRoute}&opt=${JSON.stringify(opt)}`
						})
					}, 1000);
					
					return response
				} else {
					tip.error('网络异常');
					return response
				}
			}
			switch (data.code) {
				case 403:
					tip.error('拒绝访问');
					break;
				case 500:
					tip.error(data.msg, 2000);
					if (!token || data.message == 'Token失效，请重新登录') {
						if (currentRoute == 'commonSub/login/login') return
						const timeout = setTimeout(() => {
							store.dispatch('Logout').then(() => {
								clearTimeout(timeout);
								uni.reLaunch({
									url: '/commonSub/login/login',
								});
							});
						}, 2000);
					}
					break;
				case 404:
					tip.alert('404');
					break;
				case 504:
					break;

				case 401: {
					tip.alert('登录已过期');
					if (currentRoute == 'commonSub/login/login') return
					const timeout = setTimeout(() => {
						store.dispatch('Logout').then(() => {
							clearTimeout(timeout);
							uni.reLaunch({
								url: '/commonSub/login/login',
							});
						});
					}, 2000);
					break;
				}
				default: {
					const over = setTimeout(() => {
						clearTimeout(over);
						if (options.noErrTip) {
							return;
						}
						tip.error(data.msg, 2000);
					}, 0);
					break;
				}
			}
		}
		return response && response.data;
	}
);

export {
	http
};