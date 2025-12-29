export function getTimeDifference(startTime) {
	let date = new Date(startTime).getTime()
	const date3 = new Date().getTime() - date; // 时间差的毫秒数
	// 计算出相差天数
	const days = Math.floor(date3 / (24 * 3600 * 1000));
	// 计算出小时数
	const leave1 = date3 % (24 * 3600 * 1000); // 计算天数后剩余的毫秒数
	const hours = Math.floor(leave1 / (3600 * 1000));
	// 计算相差分钟数
	const leave2 = leave1 % (3600 * 1000); // 计算小时数后剩余的毫秒数
	const minutes = Math.floor(leave2 / (60 * 1000));
	// 计算相差秒数
	const leave3 = leave2 % (60 * 1000); //计算分钟数后剩余的毫秒数
	const seconds = Math.round(leave3 / 1000);
	if (days <= 0 && hours <= 0 && seconds <= 0) {
		return `<1分钟`;
	}
	if (days == 0 && hours == 0) {
		return `${minutes}分钟`;
	}
	if (days > 0 && hours == 0 && minutes > 0) {
		return `${days}天${minutes}分钟`;
	}
	if (days == 0) {
		return `${hours}小时${minutes}分钟`;
	} else {
		return `${days}天${hours}小时`;
	}

}