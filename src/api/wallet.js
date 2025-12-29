import {
	http
} from '@/common/service/service.js';

/**
 *获取钱包流水-交易明细列表
 */
export const getTradeListApi = (params) => {
	return http.post('/gateway/trade/tradeList', params);
}

/**
 *获取提现列表
 */
export const getPayoutListApi = (params) => {
	return http.post('/gateway/payout/list', params);
}

/**
 *获取提现列表
 */
export const getBalanceListApi = () => {
	return http.get('/gateway/belong/balanceList');
}


export const getAccountName = () => {
	return http.get('/gateway/trade/getAccountNameList');
}

