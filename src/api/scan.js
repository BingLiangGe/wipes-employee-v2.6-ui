import {
	http,
} from '@/common/service/service.js';


export function scanCode(qrcode) {
	return http.post(`/gateway/operate/scanCodeAuthentication?qrcode=${encodeURIComponent(qrcode)}`, {}, {noErrTip: true});
}

export function scanClose1(platformNum) {
	return http.post(`/gateway/staff/scanCodeClose?platformNum=${encodeURIComponent(platformNum)}`, {});
}

export function scanClose(platformNum, uuid) {
	return http.post(
		`/gateway/operate/scanCodeCloseContainer?platformNum=${encodeURIComponent(platformNum)}&uuid=${uuid}`, {}
	);
}

export function scanNewOpen(platformNum, nums) {
	return http.post(
		`/gateway/operate/scanCodeOpenContainer?platformNum=${encodeURIComponent(platformNum)}&nums=${encodeURIComponent(nums)}`, {}
	);
}

export function scanOpen(platformNum, nums) {
	return http.post(
		`/gateway/operate/scanCodeOpenContainer?platformNum=${encodeURIComponent(platformNum)}&nums=${encodeURIComponent(nums)}`, {}
	);
}
// 货柜绑定员工
export function scanBind(params) {
	return http.post(`/gateway/operate/scanCodeBindContainer`, params);
}
// 补货完毕
export function replenishmentCompleted(data) {
	return http.post(
		`/gateway/operate/scanCodeCloseContainer`, data
	);
}
// 开柜
export function openCabinet(platformNum, ordinal) {
	return http.post(
		`/gateway/operate/scanCodeOpenContainer?qrcode=${encodeURIComponent(platformNum)}&ordinals=${ordinal}`, {}
	);
}
// 通过二维码获取货柜信息
export function containerByCode(qrCode) {
	return http.get(`/gateway/container/${qrCode}`);
}

// 工厂测试通过二维码获取货柜信息
export function getFacContainer(qrCode) {
	return http.get(`/gateway/device/getFacContainer/${qrCode}`, {}, {loading: true});
}

// 货柜二维码更替
export function replaceQrcode(params) {
	return http.post(`/gateway/operate/replaceQrcodeByCode?oldCode=${params.oldCode}&newCode=${params.newCode}`);
}

// imei获取二维码
export function qrcodeByImei(imei) {
	return http.post(`/gateway/operate/scanCodeViewContainerByImei?imei=${imei}`);
}



// 补货列表（货柜）
export function getRestockList_c(params) {
	return http.get(`/gateway/analysis/fillCargoContainerList`, {
		params
	});
}

// 补货列表（商品）
export function getRestockList_p(params) {
	return http.get(`/gateway/analysis/fillCargoProductList`, {
		params
	});
}

export function getRestockInfo_c(params) {
	return http.get(`/gateway/analysis/fillCargoContainerInfo`, {
		params
	});
}

// 补货点位列表
export function fillCargoLocation(params) {
	return http.get(`/gateway/analysis/fillCargoLocation`, {
		params
	});
}

// 补货列表（货柜id）
export function getRestockInfo_p(params) {
	return http.get(`/gateway/analysis/fillCargoProductInfo`, {
		params
	});
}

// 首页补货 统计
export function indexRestockData(params) {
	return http.get(`/gateway/analysis/fillCargoData`, {
		params
	});
}

// 扫码看货柜

export function scanViewContainer(qrcode) {
	return http.post(`/gateway/operate/scanCodeViewContainer?qrcode=${encodeURIComponent(qrcode)}`, {});
}

// 员工全部取出
export function takeOutAllProduct(containerId) {
	return http.post(`/gateway/operate/takeAllProduct?containerId=${containerId}`);
}

// 员工开启购物门
export function openShoppingDoor(qrCode) {
	return http.get(`/gateway/operate/shippingOpen/${qrCode}`);
}

// 员工单个取出
export function takeOutOneProduct(containerId, ordinals) {
	return http.post(`/gateway/operate/takeOneProduct?containerId=${containerId}&ordinal=${ordinals}`);
}
//解绑货柜
export function freeCabnite(qrCode) {
	return http.post(`/gateway/operate/unbindCabinet?qrcode=${qrCode}`);
}
//删除货柜
export function deleteCabnite(qrCode) {
	return http.delete(`/gateway/container/${qrCode}`);
}

// 工厂单独开启补货门
export function openRestock(imei, typeCode) {
	return http.post(`/gateway/operate/openRestock?imei=${imei}&typeCode=${typeCode}`);
}

export function onlineContainer(params) {
	return http.get(`/gateway/operate/onlineContainer`, {
		params
	});
}


export function getRssi(imeiCode, typeCode) {
	return http.get(`/gateway/device/getRssi?imei=${imeiCode}&typeCode=${typeCode}`);
}

