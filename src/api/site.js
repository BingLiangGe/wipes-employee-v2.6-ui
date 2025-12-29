import {
	http
} from '@/common/service/service.js';

/**
 *获取网点列表 
 */
export const getSiteListApi = (params) => {
	return http.get(`/gateway/site/siteList?pageNum=${params.pageNum}&pageSize=${params.pageSize}`);
}

export const changeSiteStatus = (siteId, status) => {
	return http.put(`/gateway/site/changeLoginStatus/${siteId}/${status}`, {}, { loading: true } );
}
