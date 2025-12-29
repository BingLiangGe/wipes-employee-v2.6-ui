import {
	http,
} from '@/common/service/service.js';

export const MESSAGE_TYPE = {
	ALL: '',
	HUOGUI: '1', // 货柜消息
	SYSTEM: '0', // 系统消息
};

// 解析登录Code
export function authByWechat(params) {
	return http.post('/gateway/home/authByWechat', params, { loading: true });
}
export function getUserTypes() {
	return http.get(`/gateway/multiUser/getUserTypes`);
}

export function switchUserType(userType) {
	return http.get(`/gateway/multiUser/switchUserType/${userType}`);
}



export function getMessageList(params, messageType) {
	let _q = {
		...params,
		noticeType: messageType,
	};
	if (!messageType) {
		_q = {
			...params,
		};
	}
	return http.get('/gateway/notice/noticeList', {
		params: _q,
	});
}

export function getMessageList2(params, messageType) {
	let _q = {
		...params,
		noticeType: messageType,
	};
	if (!messageType) {
		_q = {
			...params,
		};
	}
	return http.get('/gateway/notice/noticeListOpen', {
		params: _q,
	});
}

export function readAllOrType(type) {
	return http.post(`/gateway/notice/readAllOrType?noticeType=${type}`, {}, {
		loading: true,
	});
}

export function getMessageDetail(noticeId) {
	return http.get(`/gateway/notice/getInfo/${noticeId}`, {
		loading: true,
	});
}


// 货柜列表
export function viewMyContainer(params) {
	return http.get(`/gateway/operate/viewContainerList`, {
		params
	}, {
		loading: true,
	});
}

export function getContainerInfo(params) {
	return http.post(`/gateway/operate/viewContainerInfo`, params, {
		loading: true,
	});
}