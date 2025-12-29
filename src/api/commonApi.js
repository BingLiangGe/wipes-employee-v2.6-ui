import {
	http,
} from '@/common/service/service.js';


export function siteList(params) {
	// return http.post('/gateway/home/loginByStaff',params)
	return http.get('/gateway/site/siteList', {
		params
	});
}
export function addSite(params) {
	return http.post('/gateway/site', params, {
		loading: true
	});
}
export function editSite(params) {
	return http.put('/gateway/site', params, {
		loading: true
	});
}
export function detailSite(id) {
	return http.get(`/gateway/site/${id}`);
}
export function delSite(id) {
	return http.delete(`/gateway/site/${id}`);
}


export function getLocationList(params) {
	return http.get('/gateway/location/getLocationList', {
		params
	});
}
export function locationList(params) {
	return http.get('/gateway/location/list', {
		params
	});
}
export function addLocation(params) {
	return http.post('/gateway/location/create', params, {
		loading: true
	});
}
export function editLocation(params) {
	return http.put('/gateway/location/update', params, {
		loading: true
	});
}
export function detailLocation(id) {
	return http.get(`/gateway/location/getInfo/${id}`);
}
export function delLocation(id) {
	return http.delete(`/gateway/location/delete/${id}`, {}, {
		loading: true
	});
}

export function locationRemoveStaff(params) {
	return http.post('/gateway/location/removeStaff', params, {loading: true});
}
/**
 * 根据员工获取点位列表
 */
export function getLocationByStaffIdApi(staffId) {
	return http.get(`/gateway/location/getLocationByStaffId/${staffId}`);
}



export function productList(params) {
	return http.get('/gateway/product/list', {
		params
	});
}
export function productTepList(params) {
	return http.get('/gateway/template/list', {
		params
	});
}
export function addProductTep(params) {
	return http.post('/gateway/template', params);
}
export function editProductTep(params) {
	return http.put('/gateway/template', params);
}
export function detailProductTep(id) {
	return http.get(`/gateway/template/getInfo/${id}`);
}
export function delProductTep(id) {
	return http.delete(`/gateway/template/${id}`);
}


export function getSiteType(params) {
	return http.get('/gateway/dict/data/type/site_type', {
		params
	});
}
export function getScaleType() {
	return http.get('/gateway/dict/data/type/staff_scale');
}

export function getContainerType() {
	return http.get('/gateway/container/containerType/list');
}


export function getlocationType(params) {
	return http.get('/gateway/location/type/list', {
		params
	});
}

export function giveAwayLimit() {
	return http.get('/gateway/agent/giveAwayLimit');
}


export function getMainData() {
	return http.get('/gateway/staffStatistics/getAppMainData');
}

export function listContainer(params) {
	return http.post(`/gateway/container/list`, params);
}


// 查看余额
export function getCurrentBelong() {
	return http.get('/gateway/belong/getCurrentBalance');
}


// 修改货柜
export function appUpdateContainer(params) {
	return http.post(`/gateway/container/appUpdateContainer`, params, {
		loading: true
	});
}


export function maintainList(params) {
	return http.post(`/gateway/container/maintainList`, params);
}

export function takeDeliveryList(params) {
	return http.post(`/gateway/container/takeDeliveryList`, params);
}

export function updatePwd(params) {
	return http.put(`/gateway/user/updatePwd?oldPassword=${params.oldPassword}&newPassword=${params.newPassword}`, );
}
export function getMaintainInfo(maintainCode) {
	return http.get(`/gateway/container/getMaintainInfo/${maintainCode}`);
}


export function getTakeDeliveryInfo(params) {
	return http.get(`/gateway/container/getTakeDeliveryInfo`, {
		params
	});
}


export function siteMaxPrice(params) {
	return http.get('/gateway/config/configKey/sys.agent.siteMaxPrice');
}
export function freeMinScale(params) {
	return http.get('/gateway/config/configKey/sys.agent.freeMinScale');
}
export function freeMaxScale(params) {
	return http.get('/gateway/config/configKey/sys.agent.freeMaxScale');
}
export function getCurrentMsg() {
	return http.get('/gateway/belong/getCurrentMsg');
}

export function batchSetProduct(params) {
	return http.post(`/gateway/container/batchSetProduct`, params);
}

export function getSubAccount(params) {
	return http.get('/gateway/multiUser/list', {
		params
	});
}

export function addSubAct(params) {
	return http.post(`/gateway/multiUser`, params);
}

export function detailSub(id) {
	return http.get(`/gateway/multiUser/${id}`);
}


export function editSub(params) {
	return http.put(`/gateway/multiUser`, params);
}

export function delSub(id) {
	return http.delete(`/gateway/multiUser/${id}`);
}


export function unread() {
	return http.get(`/gateway/notice/unread`);
}


export function readAllOrType(type) {
	return http.get(`gateway/notice/readAllOrType?noticeType=${type}`);
}

export function meaningless(params) {
	return http.post(`/gateway/container/validateStatus`, params);
}
