// myMixin.js
import {
	unread
} from '@/api/commonApi.js'
export default {
	data() {
		return {
			loginRole: '',
			m_dot: false,
		}
	},
	methods: {
		Mixin_staff_news() {
			this.loginRole = uni.getStorageSync('loginRole')
			unread().then(res => {
				if (this.loginRole == 'staff') {
					if (res.data > 0) {
						uni.showTabBarRedDot({
							index: 3, // 底部菜单栏的索引（从0开始）
						});
					} else {
						uni.hideTabBarRedDot()
					}
				} else {
					this.m_dot = res.data > 0
				}
				
			})
			
		}
	}
}