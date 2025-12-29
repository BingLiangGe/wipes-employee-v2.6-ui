import { http } from '@/common/service/service.js' 

export  function selectBalance() {
    return http.get('/gateway/staffverify/withdraw/selectStaffBalance');
}

export function getwithdrawListDetail(params){
    return http.get('/gateway/staffverify/withdraw/list',{params:params});
}

export function setbalance(params){
    return http.post('/gateway/staffverify/withdraw/withdraw',params);
}

//添加提现申请
export function addPayout(params){
    return http.post('/gateway/payout/addPayout',params);
}
//关闭提现申请
export function closedPayout(params){
    return http.post(`/gateway/payout/closed?id=${params}`);
}
//查询提现列表
export function payoutList(params){
    return http.post(`/gateway/trade/currentPayoutList`,params);
}

//查询流水列表
export function currentTradeList(params){
    return http.post(`/gateway/trade/currentTradeList`,params);
}
//查询提现详细信息
export function getDetail(params){
    return http.get(`/gateway/payout/{params}`);
}
//导出提现列表
export function exportpPayoutList(){
	   return http.post(`/gateway/payout/export`);
}
//查询员工余额
export function getStaffInfo(){
    return http.get(`/gateway/staff/getStaffInfo`);
}
//收益明细列表
export function tradeList(params){
    return http.get(`/gateway/trade/list?tradeTypesArray=${params.type}&pageNum=${params.pageNum}&pageSize=${params.pageSize}&createTime=${params.month}`);
}
//获取提现人信息
export function tradeInfo(){
    return http.get(`/gateway/person/info`);
}
//更新提现人员信息
export function updateTradeInfo(data) {
	return http.post(`/gateway/person/update`, data);
}
