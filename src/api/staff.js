import {
	http
} from '@/common/service/service.js';

/**
 *获取员工列表 ?pageNum=${params.pageNum}&pageSize=${params.pageSize}&managerId=${params.managerId}
 */
export const getListApi = (params) => {
	return http.get(`/gateway/staff/list`, {
		params
	}, {
		loading: true,
	});
}

/**
 *新增员工
 */
export const addStaffApi = (params) => {
	return http.post('/gateway/staff', params, { loading: true });
}

/**
 *修改员工
 */
export const editStaffApi = (params) => {
	return http.put('/gateway/staff', params, { loading: true });
}

/**
 *删除员工
 */
export const delStaffApi = (id) => {
	return http.delete(`/gateway/staff/${id}`, {}, { loading: true });
}


/**
 *获取点位下的员工
 */
export const getDeployStaffIdsApi = (id) => {
	return http.get(`/gateway/location/getDeployStaffIds/${id}`) ;
}

/**
 *点位新增员工
 */
export const deployStaffApi = (params) => {
	return http.post('/gateway/location/deployStaff', params, { loading: true });
}

/**
 *点位删除员工
 */
export const removeStaffApi = (params) => {
	return http.post('/gateway/location/removeStaff', params);
}
