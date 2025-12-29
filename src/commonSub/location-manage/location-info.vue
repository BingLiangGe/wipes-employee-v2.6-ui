<template>
	<view class="content">
		<u-navbar :title="topTit" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm">
				<u-form-item v-if="loginRole == 'agent'" label="所属网点" prop="local.siteName" borderBottom :required="true" @click="selectSite">
					<view v-if="isView" class="view-right">
						{{ model1.local.siteName }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.local.siteName" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="点位名称" prop="local.locationName" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.local.locationName }}
					</view>
					<u--input v-else v-model="model1.local.locationName" placeholder="请填写" border="none"
						:maxlength="20"></u--input>
				</u-form-item>
				<u-form-item label="点位类型" prop="local.locationTypeName" borderBottom :required="true"
					@click="selectType">
					<view v-if="isView" class="view-right">
						{{ model1.local.locationTypeName }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.local.locationTypeName" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="省市区" prop="local.pca" borderBottom :required="true" @click="selectPca">
					<view v-if="isView" class="view-right">
						{{ model1.local.pca }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.local.pca" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="详细地址" prop="local.address">
					<view v-if="isView" class="view-right">
						{{ model1.local.address || '' }}
					</view>
					<u--input v-else v-model="model1.local.address" placeholder="请填写" border="none"
						:maxlength="50"></u--input>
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
		<u-action-sheet :show="showSheet" :title="sheetTit" @close="showSheet = false">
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
				<view class="content-txt">是否{{ isAdd ? '新增' : '编辑' }}点位</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix"></image>
				<view class="content-txt">是否删除点位</view>
			</view>
		</u-modal>
		<cityPicker :column="column" :default-value="defaultValue" :mask-close-able="maskCloseAble" @confirm="confirm"
			@cancel="visible = false" :visible="visible" />
	</view>
</template>

<script>
	import cityPicker from '../components/piaoyi-cityPicker/components/piaoyi-cityPicker/piaoyi-cityPicker'
	import {
		mapGetters
	} from 'vuex';
	import {
		scanBind
	} from '@/api/scan';
	import {
		siteList,
		getlocationType,
		addLocation,
		editLocation,
		detailLocation,
		delLocation,
		locationList
	} from '@/api/commonApi.js'
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			cityPicker
		},
		data() {
			return {
				isAdd: true,
				isEdit: false, // 为了区分 看 和 编辑 
				showSheet: false,
				ifshowBind: false,
				ifshowDel: false,
				delId: '',
				sheetTit: '选择',
				model1: {
					local: {
						locationName: '',
					},
				},
				visible: false,
				maskCloseAble: true,
				defaultValue: '440103',
				column: 3,
				sheetList: [],
				rules: {
					'local.locationName': {
						type: 'string',
						required: true,
						message: '请填写点位',
						trigger: ['blur', 'change']
					},
					'local.siteContacts': {
						type: 'string',
						required: true,
						message: '请填写管理人',
						trigger: ['blur', 'change']
					},
					'local.siteTel': [{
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
					'local.pca': {
						type: 'string',
						required: true,
						message: '请选择省市区',
						trigger: ['blur', 'change']
					},
					// 'local.address': {
					// 	type: 'string',
					// 	required: true,
					// 	message: '请选择详细地址',
					// 	trigger: ['blur', 'change']
					// },
					'local.locationTypeName': {
						type: 'string',
						required: true,
						message: '请选择点位类型',
						trigger: ['change']
					},
					'local.siteName': {
						type: 'string',
						required: true,
						message: '请选择网点',
						trigger: ['change']
					},
				},
				switchVal: false,
				loginRole: '',
				prevPage: '',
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
					return '新增点位'
				} else if (this.isEdit) {
					return '编辑点位'
				} else if (this.isView) {
					return '点位详情'
				}
			},
		},
		
		onLoad(options) {
			uni.showLoading({
				title: '加载中'
			})
			let pages = getCurrentPages();
			this.prevPage = pages[pages.length - 2];
			this.isAdd = (options.add == '1' ? true : false)
			if (options.add == '0') {
				this.delId = options.sid
				detailLocation(options.sid).then(res => {
					this.model1.local = res.data
					const {
						provinceName,
						cityName,
						countyName
					} = res.data
					this.model1.local.pca = `${provinceName} / ${cityName} / ${countyName}`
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
			selectPca() {
				if (this.isView) return
				this.visible = true
			},
			confirm(val) {
				const {
					areaName,
					cityName,
					provinceName,
					code,
					name
				} = val
				// areaName: "江汉区"
				// cityName: "武汉市"
				// code: "420103"
				// name: "湖北省武汉市江汉区"
				// provinceName: "湖北省"
				this.model1.local.provinceName = provinceName
				this.model1.local.provinceCode = code.slice(0, 2)
				this.model1.local.cityName = cityName
				this.model1.local.cityCode = code.slice(0, 4)
				this.model1.local.countyName = areaName
				this.model1.local.countyCode = code
				this.model1.local.pca = `${provinceName} / ${cityName} / ${areaName}`
				this.$nextTick(() => {
					this.$refs.uForm.validateField('local.pca')
				})
				this.visible = false
			},
			//选择点位类型
			selectType() {
				if (this.isView) return
				this.sheetTit = '点位类型'
				getlocationType({ export: true }).then(res => {
					this.sheetList = res.data.map(item => {
						return {
							id: item.locationTypeId,
							name: item.locationTypeName,
						}
					})
					this.showSheet = true;
				})
			},
			selectSite() {
				if (this.isView) return
				this.sheetTit = '网点'
				siteList({ export: true }).then(res => {
					this.sheetList = res.data.map(item => {
						return {
							id: item.id,
							name: item.siteName,
						}
					})
					this.showSheet = true;
				})
			},
			sheetSelect(e) {
				if (this.isView) return
				if (this.sheetTit == '点位类型') {
					this.model1.local.locationTypeName = e.name
					this.model1.local.locationTypeId = e.id
					this.$nextTick(() => {
						this.$refs.uForm.validateField('local.locationTypeName')
					})
				} else {
					this.model1.local.siteName = e.name
					this.model1.local.siteId = e.id
					this.$nextTick(() => {
						this.$refs.uForm.validateField('local.siteId')
					})
				}
				this.showSheet = false

			},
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
				delLocation(this.delId).then(res => {
					this.prevPage.$vm.pList.forEach((item, index) => {
						if (item.locationId == this.delId) {
							this.prevPage.$vm.pList.splice(index, 1)
						}
					}); // 修改上一个页面的数据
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
				const params = uni.$u.deepClone(this.model1.local)
				if (this.isAdd) {
					addLocation(params).then(res => {
						// 修改列表页数据
						const sid = res.data
						locationList({ locationId: sid }).then(res1 => {
							this.prevPage.$vm.pList.unshift(res1.data[0]) // 修改上一个页面的数据
						})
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
					editLocation(params).then(res => {
						// 修改列表页数据
						locationList({ locationId: this.delId }).then(res1 => {
							this.prevPage.$vm.pList.forEach((item, index) => {
								if (item.locationId == this.delId) {
									this.prevPage.$vm.pList.splice(index, 1, res1.data[0]);
								}
							});
						})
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