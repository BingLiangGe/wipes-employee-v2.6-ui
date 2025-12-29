import Vue from 'vue';
import Vuex from 'vuex';
import api from '@/api/api';
import {
	switchUserType
} from '@/api/index.js'
import MinCache from '@/common/util/MinCache.js';
import {
	ACCESS_TOKEN,
	USER_INFO,
	USER_NAME
} from '@/common/util/constants';
import {
	http
} from '@/common/service/service.js';
Vue.use(Vuex);

 const loginAfter = (result, commit) => {
	 const _userInfo = result.userInfo;
	 uni.removeStorageSync(USER_INFO)
	 uni.setStorageSync(`${ACCESS_TOKEN}header`, result.tokenHead);
	 uni.setStorageSync(ACCESS_TOKEN, result.token);
	 uni.setStorageSync(USER_INFO, _userInfo);
	 commit('SET_TOKEN', {
	 	token: result.token,
	 	header: result.tokenHead
	 });
	 commit('SET_AVATAR', _userInfo.avatar);
	 commit('SET_NAME', {
	 	username: _userInfo.userId,
	 	realname: _userInfo.nickname,
	 	phone: _userInfo.phone,
		managerName: _userInfo.belongName,
	 });
 }

export default new Vuex.Store({
	state: {
		token: '',
		userid: '',
		username: '',
		realname: '',
		phone: '',
		avatar: '',
		tokenHead: '',
		managerName: '',
		belongId: '',
	},
	mutations: {
		SET_TOKEN: (state, data) => {
			state.token = data.token;
			state.tokenHead = data.tokenHead;
		},
		SET_NAME: (state, {
			username,
			realname,
			phone
		}) => {
			state.username = username;
			state.realname = realname;
			state.phone = phone;
		},
		SET_AVATAR: (state, avatar) => {
			state.avatar = avatar;
		},
	},
	actions: {
		// 最新微信登录
		mLogin({
			commit
		}, userInfo) {
			return new Promise((resolve, reject) => {
				api
					.login(userInfo)
					.then((res) => {
						const result = res.data;
						loginAfter(result, commit)
						resolve(result);
					})
					.catch((error) => {
						console.log('catch===>response', error);
						reject(error);
					});
			});
		},
		// 最新微信登录
		toggleLogin({
			commit
		}, userInfo) {
			return new Promise((resolve, reject) => {
				switchUserType(userInfo)
					.then((res) => {
						const result = res.data;
						loginAfter(result, commit)
						resolve(result);
					})
					.catch((error) => {
						console.log('catch===>response', error);
						reject(error);
					});
			});
		},
		// 旧版本账号登录
		oldLogin({
			commit
		}, userInfo) {
			return new Promise((resolve, reject) => {
				api
					.oldLogin(userInfo)
					.then((res) => {
						const result = res.data;
						// console.log('result', result)
						const _userInfo = result.userInfo;
						uni.setStorageSync(`${ACCESS_TOKEN}header`, result.tokenHead);
						uni.setStorageSync(ACCESS_TOKEN, result.token);
						uni.setStorageSync(USER_INFO, _userInfo);
						commit('SET_TOKEN', {
							token: result.token,
							header: result.tokenHead
						});
						commit('SET_AVATAR', _userInfo.avatar);
						commit('SET_NAME', {
							username: _userInfo.staffId,
							realname: _userInfo.staffName,
							phone: _userInfo.staffTel,
						});
						resolve(result);
					})
					.catch((error) => {
						console.log('catch===>response', error);
						reject(error);
					});
			});
		},
		// 手机号登录
		PhoneLogin({
			commit
		}, userInfo) {
			return new Promise((resolve, reject) => {
				api
					.phoneNoLogin(userInfo)
					.then((response) => {
						if (response.data.code == 200) {
							const result = response.data.result;
							const userInfo = result.userInfo;
							uni.setStorageSync(ACCESS_TOKEN, result.token);
							uni.setStorageSync(USER_INFO, userInfo);
							commit('SET_TOKEN', result.token);
							commit('SET_NAME', {
								username: userInfo.username,
								realname: userInfo.realname,
							});
							commit('SET_AVATAR', userInfo.avatar);
							resolve(response);
						} else {
							reject(response);
						}
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		// 登出
		Logout({
			commit,
			state
		}) {
			return new Promise((resolve) => {
				const logoutToken = state.token;
				commit('SET_TOKEN', {
					token: '',
					tokenHead: ''
				});
				uni.removeStorageSync(ACCESS_TOKEN);
				uni.removeStorageSync(USER_INFO);
				uni.removeStorageSync('loginRole');
				uni.reLaunch({
					url: '/commonSub/login/login',
				});
				//     api
				//       .logout(logoutToken)
				//       .then(() => {
				//  uni.reLaunch({
				// url: '/commonSub/login/login',
				//  });
				//         resolve();
				//       })
				//       .catch(() => {
				//         resolve();
				//       });
				resolve();
			});
		},
	},
	getters: {
		token: (state) => state.token || uni.getStorageSync(ACCESS_TOKEN),
		tokenHead: (state) => state.tokenHead || uni.getStorageSync(`${ACCESS_TOKEN}header`),
		username: (state) => {
			return state.username || uni.getStorageSync(USER_INFO).userId;
		},
		belongId: (state) => {
			return state.belongId || uni.getStorageSync(USER_INFO).belongId;
		},
		managerName: (state) => {
			return state.managerName || uni.getStorageSync(USER_INFO).belongName;
		},
		nickname: (state) => {
			return state.realname || uni.getStorageSync(USER_INFO).nickname;
		},
		phone: (state) => {
			return state.phone || uni.getStorageSync(USER_INFO).phone;
		},
		avatar: (state) => {
			//   state.userid = uni.getStorageSync(USER_INFO).avatar;
			return state.avatar || uni.getStorageSync(USER_INFO).avatar;
		},
		userid: (state) => {
			// state.userid = uni.getStorageSync(USER_INFO).id;
			return state.userid || uni.getStorageSync(USER_INFO).id;
		},
	},
});