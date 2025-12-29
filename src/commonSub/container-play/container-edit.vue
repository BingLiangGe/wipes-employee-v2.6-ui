<template>
	<view class="content">
		<u-navbar title="编辑货柜" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="containerObj" :rules="rules" ref="uForm">
				<u-form-item label="货柜名称" borderBottom prop="containerName" :required="true">
					<u--input v-model.trim="containerObj.containerName" border="none" maxlength="15"></u--input>
					<u-icon slot="right" name="edit-pen" color="#333" size="20"></u-icon>
				</u-form-item>
				<u-form-item label="货柜类型" borderBottom :required="true">
					<u--input v-model="containerObj.typeName" border="none" disabled></u--input>
				</u-form-item>
				<u-form-item label="IMEI" borderBottom :required="true" @click="onCopy(containerObj.chipImei)">
					<u--input v-model="containerObj.chipImei" border="none" disabled></u--input>
					<image slot="right" src="../../static/img/copy.svg" mode="widthFix" style="width: 28rpx;padding-left: 10rpx;" />
				</u-form-item>
				<!-- <u-form-item label="更换模板" borderBottom :required="true" @click="toSetTemp">
					<u--input v-model="containerObj.templateName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item> -->
				<u-form-item v-if="loginRole == 'agent'" label="更换网点" borderBottom :required="true"
					@click="setSiteAndPoint">
					<u--input v-model="containerObj.siteName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<u-form-item label="更换点位" :required="true" borderBottom @click="selectType">
					<u--input v-model="containerObj.locationName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<u-form-item label="柜内商品" borderBottom
					@click="containerObj.empty = !containerObj.empty">
					<u--input v-model="t1" border="none" disabled></u--input>
					<image slot="right"
						:src="containerObj.empty ? '../../static/img/radio.svg' : '../../static/img/radio-1.svg'"
						mode="widthFix" style="width: 36rpx;margin-left: 20rpx;">
					</image>
				</u-form-item>
				<u-form-item label="运营状态" @click="switchRepStatus">
					<u--input v-model="t2" border="none" disabled></u--input>
					<image slot="right"
						:src="containerObj.repairStatus ? '../../static/img/radio.svg' : '../../static/img/radio-1.svg'"
						mode="widthFix" style="width: 36rpx;margin-left: 20rpx;">
					</image>
				</u-form-item>
			</u--form>
			<u-picker :show="show" ref="uPicker" title="修改 网点-点位" :loading="loading" :columns="columns" :visibleItemCount="8" :immediateChange="true" :itemHeight="50"
				@change="changeHandler" @confirm="confirmSiteAndPoint" @cancel="show = false"  keyName="name"></u-picker>
			<u-action-sheet :show="showSheet" title="修改点位" @close="showSheet = false">
				<slot>
					<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
						<view class="my-sheet-item" v-for="(item,index) in sheetList" :key="index"
							@click="confirmPoint(item)">
							{{ item.name }}
						</view>
					</scroll-view>
				</slot>
			</u-action-sheet>
		</view>
		<!-- <view class="bottom-btn">
			<view :class="['btn-orange']" @click="ifshowDel = true">
				<view>解 绑</view>
			</view>
		</view> -->
		<view class="bottom-btn">
			<view :class="['btn-orange']" @click="toOver">
				<view>完 成</view>
			</view>
		</view>
		<u-modal :show="showEdit" my_class="my-modal refund-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handUpdate" @cancel="cancelEdit">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.d_edit"
					mode="widthFix"></image>
				<view class="content-txt">修改名称</view>
				<view class="refund-form">
					<text>货柜名称</text>
					<u-input placeholder="请输入" v-model.trim="new_name" clearable border="bottom" />
				</view>
			</view>
		</u-modal>
		<u-modal :show="editShow" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="editSubmit" @cancel="editShow = false">
			<view class="pop-content">
				<image :src="DiglogIcon.submit" mode="widthFix">
				</image>
				<view class="content-txt">确认修改货柜信息吗</view>
			</view>
		</u-modal>
		<!-- <u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image src="" mode="widthFix">
				</image>
				<view class="content-txt">是否解绑货柜</view>
			</view>
		</u-modal> -->
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex';
	import {
		siteList,
		getlocationType,
		locationList,
		appUpdateContainer
	} from '@/api/commonApi.js'
	import {
		getContainerInfo
	} from '@/api/index';
	import {
		freeCabnite
	} from '@/api/scan';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				showSheet: false,
				ifshowDel: false,
				editShow: false,
				delId: '',
				sheetList: [],
				loginRole: '',
				containerObj: { empty: false },
				new_name: '',
				containerId: '',
				show: false,
				loading: false,
				columns: [[], []],
				columnData: [],
				t1: '清空',
				t2: '维修中',
				rules: {
					'containerName': {
						type: 'string',
						required: true,
						message: '请输入货柜名称'
					},
				},
				DiglogIcon: DIALOG_TOP_ICON
			}
		},
		computed: {
			...mapGetters(['managerName', 'username'])
		},
		onLoad(options) {
			if (options.containerId) {
				this.containerId = options.containerId
			}
			siteList({
				export: true
			}).then(res => {
				this.columns[0] = res.data.map(item => {
					return {
						id: item.id,
						name: item.siteName,
					}
				})
				const s_list = this.columns[0]
				if (s_list.length > 0) {
					// 默认加载第一个
					locationList({ siteId: s_list[0].id }).then(res => {
						this.columns[1] = res.data.map(item => {
							return {
								id: item.locationId,
								name: item.locationName,
							}
						})
					})
				}
			})
			// this.getSiteList()
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
			if (this.containerId) {
				getContainerInfo({
					containerId: this.containerId
				}).then(res => {
					const _c = res.data
					_c.empty = this.containerObj.empty
					this.containerObj = _c
					this.new_name = this.containerObj.containerName
				})
			}
		},
		onReady() {
			this.$refs.uForm.setRules(this.rules)
			uni.hideLoading()
		},
		methods: {
			setSiteAndPoint() {
				this.show = true
			},
			switchRepStatus() {
				if (this.containerObj.repairStatus == 0) {
					this.containerObj.repairStatus = 1
				} else {
					this.containerObj.repairStatus = 0
				}
			},
			onCopy(value) {
				uni.setClipboardData({
					data: value,
					success: () => {
						uni.showToast({
							title: '复制成功',
							icon: 'none'
						});
					}
				});
			},
			changeHandler(e) {
				const {
					columnIndex,
					value,
					// 微信小程序无法将picker实例传出来，只能通过ref操作
					picker = this.$refs.uPicker
				} = e
				if (columnIndex === 0) {
					this.columnData[1] = []
					this.loading = true
					locationList({ siteId: value[0].id }).then(res => {
						this.columns[1] = res.data.map(item => {
							return {
								id: item.locationId,
								name: item.locationName,
							}
						})
						picker.setColumnValues(1, this.columnData[1])
						this.loading = false
					}).catch(() => {
						this.loading = false
					})
				}
			},
			confirmSiteAndPoint(e) {
				const { value } = e
				if (!value[1]) {
					uni.showToast({
						title: '点位不能为空',
						icon: 'none',
						mask: false,
						duration: 1000
					});
					return
				}
				this.containerObj.siteId = value[0].id
				this.containerObj.siteName = value[0].name
				this.containerObj.locationId = value[1].id
				this.containerObj.locationName = value[1].name
				this.show = false
			},
			confirmPoint(e) {
				this.containerObj.locationId = e.id
				this.containerObj.locationName = e.name
				this.showSheet = false
			},
			toSetTemp() {
				const obj = this.containerObj
				uni.navigateTo({
					url: `commonSub/container-play/changeTemp?containerObj=${encodeURIComponent(JSON.stringify(obj))}`
				})
			},
			//选择点位类型
			selectType() {
				locationList({
					export: true,
					siteId: this.containerObj.siteId
				}).then(res => {
					this.sheetList = res.data.map(item => {
						return {
							id: item.locationId,
							name: item.locationName,
						}
					})
					this.showSheet = true;
				})
			},
			toOver() {
				this.$refs.uForm.validate().then(res => {
					this.editShow = true
				}).catch(errors => {
					uni.$u.toast('请将信息补充完整')
				})
			},
			editSubmit() {
				delete this.containerObj.cells
				appUpdateContainer(this.containerObj).then(res => {
					uni.showToast({
						title: '编辑成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					this.editShow = false
					setTimeout(() => {
						uni.navigateBack()
					}, 1500)
				})
			},
			delSubmit() {
				freeCabnite(this.containerObj.qrCode).then(res => {
					uni.showToast({
						title: '解绑成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					setTimeout(() => {
						uni.navigateBack({
							delta: 2
						})
					}, 1500)
				})
			},
		}
	}
</script>

<style lang="scss" scoped>
	.content {
		letter-spacing: 2rpx;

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


		::v-deep .u-form-item {
			.u-form-item__body {
				padding: 30rpx 20rpx;
			}

			.u-form-item__body__right__message {
				text-align: right;
			}

			.u-form-item__body__left__content__label {
				white-space: nowrap;
			}
		}

		::v-deep .u-number-box {

			.u-number-box__input {
				width: 100rpx !important;
				margin: 0 20rpx !important;
			}

			>view {
				width: 50rpx !important;
				height: 50rpx !important;
				border-radius: 50% !important;
				display: flex;
				justify-content: center;
				align-items: center;
				background-color: #FF6A00 !important;

				>view {
					margin: 0;

					.u-icon__icon {
						color: #fff !important;
					}
				}
			}
		}


		height: 100%;
		background-color: #f8f8f8;

		.refund-modal {
			.refund-form {
				margin-top: 40rpx;
				display: flex;
				align-items: center;
				font-size: 28rpx;
				text-align: left !important;

				text {
					display: block;
					width: 150rpx;
					color: #222;
				}

				input {
					width: calc(100% - 170rpx);
					border-bottom: 1px solid #f5f5f5;
					font-weight: normal;
					padding-bottom: 6rpx;
				}

				::v-deep .u-icon__icon {
					font-size: 20rpx !important;
				}

				::v-deep .u-input__content__field-wrapper__field {
					text-align: left !important;
					color: #999 !important;
				}

				::v-deep .u-input__content__clear {
					.u-icon__icon {
						margin-left: -16rpx;
					}
				}
			}
		}

		.info-form {
			margin: 20rpx 20rpx 40rpx 20rpx;
			// margin-top: 100rpx;
			padding: 20rpx 20rpx;
			background-color: #fff;
			border-radius: 16rpx;
			z-index: 2;

			::v-deep .u-line {
				// border-color: #F8F8F8 !important;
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
			padding-bottom: 40rpx;
			z-index: 1;

			.btn-orange {
				width: calc(100%);
				height: 96rpx;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				border-radius: 96rpx;
				font-size: 32rpx;
				color: #FFFFFF;
				line-height: 96rpx;
			}

			.btn-orange.isEdit {
				width: calc(60% - 20rpx);
			}

			.btn-cancel {
				width: calc(40% - 20rpx);
				height: 96rpx;
				background-color: #fff;
				border: 2rpx solid #FF6A00;
				border-radius: 96rpx;
				justify-content: center;
				font-size: 32rpx;
				color: #FF6A00;
				line-height: 96rpx;
			}

		}

	}
</style>