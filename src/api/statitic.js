import { http } from '../common/service/service';


export function getUserStatitic() {
    return http.get('/gateway/staffStatistics/staffData');
}

export function getStaffContainer() {
    return http.get('/gateway/staffStatistics/StaffContainerData');
}

export function getEarnDashboard(params) {
	return http.get(`/gateway/staffStatistics/getEarnDashboard`, {
		params
	});
}


//员工每月补货数据
export function getFillCargoDataByMonth(params) {
    return http.post('/gateway/analysis/fillCargoDataByMonth', params);
}


//员工按年或按月补货次数
export function fillCargoCountByDate(params) {
	return http.post(`/gateway/analysis/fillCargoCountByDate`, params);
}


export function fillCargoCount(params) {
	return http.get(`/gateway/analysis/fillCargoCount`, {params});
}

//补货次数
export function fillCargoDataByDay(params) {
	return http.post(`/gateway/analysis/fillCargoDataByDay`, params);
}


//订单统计数据
export function getOrderStatistics(params) {
	return http.post(`/gateway/staffStatistics/getOrderStatistics`, params);
}

//订单按日期统计网点数据
export function getOrderSiteData(params) {
	return http.post(`/gateway/staffStatistics/getOrderSiteData`, params);
}

//订单按日期统计点位数据
export function getOrderLocationData(params) {
	return http.post(`/gateway/staffStatistics/getOrderLocationData`, params);
}

export function fillCargoTop(params) {
	return http.post(`/gateway/analysis/fillCargoTop`, params);
}


