export const ACCESS_TOKEN = 'Access-Token'
export const USER_NAME = 'login_username'
export const USER_INFO = 'login_user_info'

export const DIALOG_TOP_ICON = {
	container: 'https://hge.lcllq.com/profile/upload/2025/12/04/container_20251204153701A009.png',
	submit: 'https://hge.lcllq.com/profile/upload/2025/12/04/submit_20251204153837A010.png',
	empty: 'https://hge.lcllq.com/profile/upload/2025/12/04/empty_20251204144217A008.png',
	del_warn: 'https://hge.lcllq.com/profile/upload/2025/12/04/warnIng_20251204142234A004.png',
	d_warn: 'https://hge.lcllq.com/profile/upload/2025/12/04/d_warn_20251204143042A006.png',
	d_edit: 'https://hge.lcllq.com/profile/upload/2025/12/04/d_edit_20251204142827A005.png',
	chart_bg: 'https://hge.lcllq.com/profile/upload/2025/12/04/chart_bg_20251204161547A012.png',
}


export const SHARE_APP_PARAMS = {
	title: '零零柒卫生柜管理端',
	imageUrl: 'https://hge.lcllq.com/profile/upload/2025/08/08/desk-bg_20250808113423A008.png',
	success: function(res) {
		console.log(res)
	}
}


export const TIPS_OPTIONS = {
	scan: '扫码中', // 扫码提示
}

const STORAGE_OPTIONS = {
	namespace: 'pro__', // key prefix
	name: 'ls', // name variable Vue.[ls] or this.[$ls],
	storage: 'local', // storage name session, local, memory
}



export default STORAGE_OPTIONS;