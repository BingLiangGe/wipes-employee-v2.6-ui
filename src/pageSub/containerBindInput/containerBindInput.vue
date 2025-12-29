<template>
	<view class="content" v-if="over">
		<view class="top-img">
			<image
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1725_20250523163027A014.png"
				mode="widthFix"></image>
		</view>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm" :required="true">
				<u-form-item label="货柜名称" prop="containerInfo.containerName" borderBottom ref="item1">
					<u--input v-model="model1.containerInfo.containerName" placeholder="请填写货柜名称" border="none"
						:maxlength="15"></u--input>
				</u-form-item>
				<u-form-item label="Code" prop="containerInfo.qrcode" borderBottom>
					<u--input v-model="model1.containerInfo.qrcode" border="none" disabled></u--input>
				</u-form-item>
				<u-form-item v-if="loginRole != 'agent'" label="网点名称" prop="containerInfo.managerName" borderBottom>
					<u--input v-model="model1.containerInfo.managerName" border="none" disabled></u--input>
				</u-form-item>
				<u-form-item v-else label="选择网点" prop="containerInfo.siteName" borderBottom @click="showSheet = true">
					<u--input v-model="model1.containerInfo.siteName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<u-form-item label="选择点位" prop="containerInfo.locationName" borderBottom @click="clickPoint">
					<u--input v-model="model1.containerInfo.locationName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<u-form-item label="选择模板" prop="containerInfo.templateName" borderBottom @click="clickTemp" ref="item1">
					<u--input v-model="model1.containerInfo.templateName" disabled disabledColor="#ffffff"
						placeholder="请选择" border="none"></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
			</u--form>
			<u-action-sheet :show="showTemplate" :actions="templateList" title="请选择模版" @close="showTemplate = false"
				@select="templateSelect">
			</u-action-sheet>
			<u-action-sheet :show="showPoint" title="请选择点位" @close="showPoint = false">
				<slot>
					<scroll-view scroll-y style="min-height: 40rpx; max-height: 60vh">
						<view class="my-sheet-item" v-for="(item, index) in pointList" :key="index" @click="pointSelect(item)">
							{{ item.name }}
						</view>
					</scroll-view>
				</slot>
			</u-action-sheet>
		</view>
		<view class="bottom-btn">
			<view class="btn-cancel" @click="ifshowCancel = true">
				<view>取消</view>
			</view>
			<view class="btn-orange" @click="toBind">
				<view>绑定</view>
			</view>
		</view>
		<view class="product-list">
			<view :class="['product-item', { 'noAuth': item.paStatus }]" v-for="(item, index) in productList"
				:key="item.ordinal">
				<view class="numNo">
					<view style="display: flex;align-items: center;">
						<image src='../../static/img/passage.png' mode="widthFix"></image>
						通道{{ item.ordinal }}
					</view>
					<text v-if="item.paStatus">未授权商品</text>
					<text v-else style='color: #666666;'>容量上限：{{ item.ceilingQuantity }}</text>
				</view>
				<view class="cont">
					<view class="img">
						<image :src="item.img" mode="widthFix"></image>
					</view>
					<view class="info">
						<view class="info-1">
							<label>商品名称：{{ item.productName || '-' }}</label>
						</view>
						<view class="info-2">
							<label>商品类型：{{ item.typeName }}</label>
						</view>
						<view class="info-3">
							<view class="tag">原价 {{ item.price || '-' }}</view>
							<view class="tag">销售价 {{ item.discountPrice || '-' }}</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<u-action-sheet :show="showSheet" title="选择网点" @close="showSheet = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
					<view class="my-sheet-item" v-for="(item,index) in sheetList" :key="index" @click="sheetSelect(item)">
						{{ item.name }}
					</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
		<u-modal :show="ifshowBind" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="ifshowBind = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt">是否绑定</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowCancel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="cancel" @cancel="ifshowCancel = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt">是否退出绑定</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		http
	} from '@/common/service/service.js'
	import configService from '@/common/service/config.service.js';
	import {
		mapGetters
	} from 'vuex';
	import {
		siteList,
		locationList,
		getLocationList
	} from '@/api/commonApi.js'
	import {
		scanBind,
		containerByCode
	} from '@/api/scan';
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				over: false,
				bindCode: '',
				showType: false,
				showShape: false,
				showSite: false,
				showTemplate: false,
				showPoint: false,
				ifshowBind: false,
				ifshowCancel: false,
				showSheet: false,
				loginRole: '',
				initInfo: {},
				model1: {
					containerInfo: {
						containerName: '',
						typeCode: '',
						typeName: '',
						siteName: '',
						shapeName: '',
						templateName: '',
						locationName: '',
						nums: 0,
					},
				},
				sheetList: [],
				productList: [],
				typeList: [],
				shapeList: [],
				// siteList: [],
				templateList: [],
				proTypeList: [],
				pointList: [],
				rules: {
					'containerInfo.containerName': {
						type: 'string',
						required: true,
						message: '请填写货柜名称',
						trigger: ['blur', 'change']
					},
					// 'containerInfo.typeName': {
					// 	type: 'string',
					// 	required: true,
					// 	message: '请选择货柜类型',
					// 	trigger: ['blur', 'change']
					// },
					'containerInfo.siteName': {
						type: 'string',
						required: true,
						message: '请选择网点',
						trigger: ['blur', 'change']
					},
					'containerInfo.templateName': {
						type: 'string',
						required: true,
						message: '请选择模版',
						trigger: ['blur', 'change']
					},
					'containerInfo.locationName': {
						type: 'string',
						required: true,
						message: '请选择点位',
						trigger: ['blur', 'change']
					},
				},
				radio: '',
				switchVal: false
			};
		},
		computed: {
			...mapGetters(['username'])
		},

		onLoad(options) {
			uni.showLoading({
				title: '加载中'
			})
			// this.getTypeList()
			this.getProTypeList()
			this.bindCode = options.code.replace('=', '_')
			this.model1.containerInfo.qrcode = this.getSubstringAfter(this.bindCode, 'code_')
			const user = uni.getStorageSync('login_user_info')
			this.model1.containerInfo.managerName = user.belongName
			this.getContainer()
			this.getTemplateList()
			this.loginRole = uni.getStorageSync('loginRole')
			if (this.loginRole == 'agent') {
				return this.getSiteList()
			}
			this.getLocationListFun()
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		onReady() {
			this.over = true
			uni.hideLoading()
			//如果需要兼容微信小程序，并且校验规则中含有方法等，只能通过setRules方法设置规则。
			// this.$refs.uForm.setRules(this.rules)
		},
		methods: {
			getSiteList() {
				siteList({ export: true }).then(res => {
					this.sheetList = res.data.map(item => {
						return {
							id: item.id,
							name: item.siteName,
						}
					})
					if (this.sheetList.length > 0) {
						this.model1.containerInfo.siteName = this.sheetList[0].name
						this.model1.containerInfo.siteId = this.sheetList[0].id
						this.getLocationListFun()
					}
				})
				
			},
			getSubstringAfter(originalString, searchString) {
				const index = originalString.indexOf(searchString);
				if (index !== -1) {
					return originalString.substring(index + searchString.length);
				} else {
					return originalString;
				}
			},
			sheetSelect(e) {
				this.model1.containerInfo.locationId = ''
				this.model1.containerInfo.locationName = ''
				this.model1.containerInfo.siteId = e.id
				this.model1.containerInfo.siteName = e.name
				this.showSheet = false
				this.$nextTick(() => {
					this.$refs.uForm.validateField('containerInfo.siteName')
				})
				this.getLocationListFun()
			},
			//选择模板
			clickTemp() {
				this.showTemplate = true;
			},
			//选择点位
			clickPoint() {
				this.showPoint = true;
			},
			//获取点位列表
			getLocationListFun() {
				let _that = this
				getLocationList({
					export: true,
					siteId: this.model1.containerInfo.siteId
				}).then((res) => {
					const rows = res.data
					_that.pointList = rows.map(item => {
						return {
							name: item.locationName,
							locationId: item.locationId,
						}
					})
					if(_that.pointList.length > 0) {
						_that.model1.containerInfo.locationName = _that.pointList[0].name
						_that.model1.containerInfo.locationId = _that.pointList[0].locationId
					}
				})
			},
			// 商品类型
			getProTypeList() {
				http.get('/gateway/product/productTypeList').then(res => {
					const rows = res.data
					this.proTypeList = rows.map(item => {
						return {
							name: item.name,
							id: item.id,
						}
					})
				})
			},
			// 获取货柜基本信息
			getContainer() {
				containerByCode(this.model1.containerInfo.qrcode).then(res => {
					const info = res.data
					this.initInfo = info
				})
			},
			//查询商品
			handleSearchGoods(templateId) {
				let list = []
				http.get(`/gateway/template/getInfo/${templateId}`).then(res => {
					list = res.data.list
					this.productList = []
					const _list = uni.$u.deepClone(list.sort((a, b) => a.cellId - b.cellId))
					_list.forEach((item, index) => {
						const typeItem = this.proTypeList.find(el => el.id == item.productType) || {
							id: 0 - index,
							name: '-'
						}
						item.typeName = typeItem.name || '-'
						item.albumPics = item.albumPics ? item.albumPics.split(",") : ''
						item.img = configService.apiUrl + '/prod-api' + item.albumPics[0]
						this.productList[index] = item
					})
				})
			},
			// 模版
			getTemplateList() {
				let _that = this
				http.get('/gateway/template/list?qrcode=' + _that.model1.containerInfo.qrcode).then(res => {
					const rows = res.data
					_that.templateList = rows.map(item => {
						return {
							name: item.templateName,
							templateId: item.templateId,
							list: item.list,
						}
					})
					_that.model1.containerInfo.templateName = _that.templateList[0].name
					_that.model1.containerInfo.templateId = _that.templateList[0].templateId
					_that.handleSearchGoods(_that.model1.containerInfo.templateId)
				})
			},
			templateSelect(e) {
				this.model1.containerInfo.templateName = e.name
				this.model1.containerInfo.templateId = e.templateId
				this.$refs.uForm.validateField('containerInfo.templateName')
				this.handleSearchGoods(e.templateId)
			},
			pointSelect(e) {
				this.model1.containerInfo.locationName = e.name
				this.model1.containerInfo.locationId = e.locationId
				this.$refs.uForm.validateField('containerInfo.locationName')
				this.showPoint = false
			},
			toBind() {
				if (this.productList && this.productList.some(item => item.paStatus == 1)) {
					return uni.$u.toast('存在未授权商品')
				}
				this.$refs.uForm.validate().then(res => {
					this.ifshowBind = true
				}).catch(errors => {
					uni.$u.toast('请将信息补充完整')
				})
			},
			submit() {
				let that = this
				this.ifshowBind = false
				let params = {}
				params.containerName = this.model1.containerInfo.containerName;
				params.locationId = this.model1.containerInfo.locationId;
				params.qrcode = this.model1.containerInfo.qrcode;
				params.templateId = this.model1.containerInfo.templateId;
				// params.typeCode = this.model1.containerInfo.typeCode;
				scanBind(params).then(res => {
					uni.showToast({
						title: '绑定成功',
						icon: "success",
						mask: true,
						duration: 1000
					});
					// setTimeout(() => {}, 2000)
					setTimeout(() => {
						uni.redirectTo({
							url: `/pageSub/container-info/container-info?isScan=y&qrCode=${that.model1.containerInfo.qrcode}`
						})
					}, 1000)
				})
			},
			cancel() {
				uni.switchTab({
					url: '/pages/replenishGoods/replenishGoods'
				});
			},
		}
	}
</script>

<style lang="scss" scoped>
	.content {
		::v-deep .u-input {
			background-color: #fff !important;
		}

		::v-deep .u-input__content__field-wrapper__field {
			text-align: right !important;
			color: #999 !important;
		}

		::v-deep .u-icon {
			margin-left: 20rpx;
		}

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}

		::v-deep .u-form-item__body__right__message {
			text-align: right;
		}

		// 加载时太丑
		::v-deep .u-form-item__body__left__content__label {
			white-space: nowrap;
		}

		height: 100%;
		background-color: #f8f8f8;

		.top-img {
			width: 100vw;
			position: absolute;
			top: 0;
			left: 0;

			image {
				width: 100%;
			}
		}

		.info-form {
			position: relative;
			top: 100rpx;
			margin: 0rpx 20rpx 40rpx 20rpx;
			// margin-top: 100rpx;
			padding: 20rpx 50rpx;
			background-color: #fff;
			border-radius: 16rpx;
			z-index: 2;

			::v-deep .u-line {
				border-color: #F8F8F8 !important;
			}
		}

		.product-list {
			margin-top: 140rpx;
			background-color: #f8f8f8;
			padding: 0 20rpx;
			padding-bottom: 200rpx;

			.product-item.noAuth {

				background-color: #ddd !important;
			}

			.product-item {
				margin-bottom: 20rpx;
				background-color: #fff;
				padding: 20rpx 40rpx;
				padding-bottom: 40rpx;
				border-radius: 12rpx;
				padding-top: 30rpx;

				.numNo {
					display: flex;
					justify-content: space-between;
					margin-bottom: 30rpx;
					padding-bottom: 20rpx;
					border-bottom: 1px solid #f8f8f8;
					font-size: 24rpx;

					text {
						color: #FF6A00;
					}

					image {
						width: 32rpx;
						vertical-align: middle;
						margin-right: 14rpx;
					}
				}

				.cont {
					display: flex;
					justify-content: flex-start;

					.img {
						width: 150rpx;
						margin-right: 40rpx;
						background-color: #f5f5f5;

						image {
							width: 100%;
							border-radius: 12rpx;
						}
					}

					.info {
						font-size: 28rpx;
						color: #666666;

						.info-1 {
							margin-bottom: 20rpx;
							margin-top: -4rpx;
							white-space: nowrap;
							width: calc(100vw - 180px);
							overflow: hidden;
							text-overflow: ellipsis;
						}

						.info-2 {
							margin-bottom: 20rpx;
							white-space: nowrap;
							width: calc(100vw - 180px);
							overflow: hidden;
							text-overflow: ellipsis;
						}

						.info-3 {
							display: flex;

							.tag {
								font-size: 24rpx;
								color: #FF6A00;
								border: 2rpx solid #FF6A00;
								border-radius: 12rpx;
								padding: 4rpx 18rpx;
								margin-right: 10rpx;
							}
						}
					}
				}
			}
		}

		.bottom-btn {
			display: flex;
			justify-content: space-between;
			padding: 0 40rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			width: calc(100vw - 80rpx);
			text-align: center;
			background-color: #fff;
			padding-top: 30rpx;
			padding-bottom: 60rpx;
			z-index: 1;

			.btn-cancel {
				width: calc(40% - 20rpx);
				height: 96rpx;
				background-color: #fff;
				border: 2rpx solid #eee;
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				color: #bbb;
				line-height: 96rpx;
			}

			.btn-orange {
				width: calc(60% - 10rpx);
				height: 96rpx;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				border-radius: 96rpx;
				font-size: 32rpx;
				color: #FFFFFF;
				line-height: 96rpx;
			}

		}

	}
</style>