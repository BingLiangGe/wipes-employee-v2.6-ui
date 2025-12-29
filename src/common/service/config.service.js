let BASE_URL = '';

const accountInfo = uni.getAccountInfoSync();
const env = accountInfo.miniProgram.envVersion;

// 体验版 || 开发版
if (env === 'trial' || env === 'develop') {
	BASE_URL = 'https://hge-test.lcllq.com/';// 测试
	// BASE_URL = 'https://hge.lcllq.com/'; // 生产环境
} else {
	BASE_URL = 'https://hge.lcllq.com/'; // 生产环境
}
const staticDomainURL = `${BASE_URL}/sys/common/static`;

const configService = {
	apiUrl: BASE_URL,
	staticDomainURL,
};

export default configService;
