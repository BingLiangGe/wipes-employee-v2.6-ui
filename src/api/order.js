import {
	http
} from '@/common/service/service.js';

/**
 *获订单列表 
 */
export const getOrderScopePageApi = (params) => {
	return http.post(`/gateway/order/orderScopePage`, params);
}


/**
 *获订单状态列表 
 */
export const getOrderStatusListApi = () => {
	return http.get('/gateway/dict/data/type/order_status');
}

/**
 *获订单详情列表 
 */
export const getOrderByIdApi = (orderId) => {
	return http.get(`/gateway/order/getOrderById/${orderId}`);
}