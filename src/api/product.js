import {
	http
} from '@/common/service/service.js';

/**
 *获商品列表 
 */
export const getProductListApi = (params) => {
	return http.get(`/gateway/product/list?pageNum=${params.pageNum}&pageSize=${params.pageSize}&saleStatus=${params.saleStatus}`);
}

/**
 *获商品类型列表
 */
export const getProductTypeListApi = () => {
	return http.get(`/gateway/product/productTypeList`);
}

/**
 *获商品品牌列表
 */
export const getBrandListApi = () => {
	return http.get(`/gateway/product/brandList`);
}


/**
 *获商品详情列表 
 */
export const getQueryByIdApi = (id) => {
	return http.get(`/gateway/product/${id}`);
}


// 代理商修改商品初始价
export function setAgentPrice(params) {
	return http.put('/gateway/product/agentPrice', params);
}

export function synSitePrice(params) {
	return http.put('/gateway/product/updateAccreditProduct', params);
}

export const managerPricingList = (id) => {
	return http.get(`/gateway/product/managerPricingList?productId=${id}&export=true`);
}