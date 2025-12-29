<template>
	<view class="content">
		<u-navbar :title="topTit" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'32rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm">
				<u-form-item label="子账户名称" prop="sub.nickName" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.sub.nickName }}
					</view>
					<u--input v-else v-model="model1.sub.nickName" placeholder="请填写" border="none"
						:maxlength="20"></u--input>
				</u-form-item>
				<u-form-item label="手机号" prop="sub.phonenumber" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.sub.phonenumber || '' }}
					</view>
					<u--input v-else v-model="model1.sub.phonenumber" placeholder="请填写" border="none"
						:maxlength="50"></u--input>
				</u-form-item>
				<u-form-item label="状态" prop="sub.status" :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.sub.status ? '停用' : '启用' }}
					</view>
					<view v-else style="display: flex;justify-content: flex-end;">
						<u-switch v-model="model1.sub.status" size="38" inactiveColor="#999"
							activeColor="#FF6A00" :activeValue="0" :inactiveValue="1"></u-switch>
					</view>
				</u-form-item>
			</u--form>
		</view>
		<view class="bottom-btn">
			<view v-if="isView" class="btn-cancel" @click="delLocation">
				<view>删除</view>
			</view>
			<view  v-if="!isEdit" :class="['btn-orange', { 'isEdit': !isAdd }]" @click="toBind">
				<view>{{ isAdd ? '完 成' : '编 辑' }}</view>
			</view>
			<view v-else :class="['btn-orange']" @click="toSave">
				<view>完 成</view>
			</view>
		</view>
		<u-modal :show="ifshowBind" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="ifshowBind = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt">是否{{ isAdd ? '新增' : '编辑' }}子账户</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix"></image>
				<view class="content-txt">是否删除子账户</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import {
		mapGetters
	} from 'vuex';
	import {
		scanBind
	} from '@/api/scan';
	import {
		addSubAct,
		detailSub,
		editSub,
		delSub,
	} from '@/api/commonApi.js'
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				isAdd: true,
				isEdit: false, // 为了区分 看 和 编辑 
				ifshowBind: false,
				ifshowDel: false,
				delId: '',
				sheetTit: '选择',
				model1: {
					sub: {
						nickName: '',
						status: 0,
					},
				},
				rules: {
					'sub.nickName': {
						type: 'string',
						required: true,
						message: '请填写子账户',
						trigger: ['blur', 'change']
					},
					'sub.phonenumber': [{
							type: 'string',
							required: true,
							message: '请填写手机号',
							trigger: ['blur', 'change']
						},
						{
							validator: (rule, value, callback) => {
								return uni.$u.test.mobile(value);
							},
							message: '手机号码不正确',
							trigger: ['change', 'blur'],
						}
					],
				},
				switchVal: false,
				loginRole: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		computed: {
			...mapGetters(['managerName', 'username']),
			// 看 非增加 非编辑
			isView() {
				return !this.isAdd && !this.isEdit
			},
			topTit() {
				if (this.isAdd) {
					return '新增子账户'
				} else if (this.isEdit) {
					return '编辑子账户'
				} else if (this.isView) {
					return '子账户详情'
				}
			},
		},
		
		onLoad(options) {
			uni.showLoading({
				title: '加载中'
			})
			this.isAdd = (options.add == '1' ? true : false)
			if (options.add == '0') {
				this.delId = options.sid
				detailSub(options.sid).then(res => {
					const _result = res.data
					this.model1.sub = _result.user
				})
			}
			// this.getSiteList()
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		onReady() {
			uni.hideLoading()
			this.$refs.uForm.setRules(this.rules)
		},
		methods: {
			toSave() {
				this.$refs.uForm.validate().then(res => {
					this.ifshowBind = true
				}).catch(errors => {
					uni.$u.toast('请将信息补充完整')
				})
			},
			toBind() {
				if (this.isAdd) {
					this.toSave()
				} else {
					this.isEdit = true
				}
			},
			delLocation() {
				this.ifshowDel = true
			},
			delSubmit () {
				delSub(this.delId).then(res => {
					uni.showToast({
						title: '删除成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					setTimeout(() => {
						uni.navigateBack()
					}, 1500)
				})
			},
			submit() {
				let that = this
				this.ifshowBind = false
				const params = uni.$u.deepClone(this.model1.sub)
				if (this.isAdd) {
					addSubAct(params).then(res => {
						uni.showToast({
							title: '添加成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					})
				} else {
					const { nickName, phonenumber, status, userId } = params
					console.log('status', status)
					editSub({ nickName, phonenumber, status, userId }).then(res => {
						uni.showToast({
							title: '编辑成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
						this.isEdit = false
					})
				}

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
			.view-right {
				text-align: right;
			}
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