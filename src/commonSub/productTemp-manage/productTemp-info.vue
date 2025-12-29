<template>
	<view class="content">
		<u-navbar :title="topTit" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'32rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm">
				<u-form-item label="模板名称" prop="Temp.templateName" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.Temp.templateName }}
					</view>
					<u--input v-else v-model="model1.Temp.templateName" placeholder="请填写" border="none"
						:maxlength="20"></u--input>
				</u-form-item>
				<u-form-item label="货柜类型" prop="Temp.typeCodeName" borderBottom :required="true" @click="selectType">
					<view v-if="isView" class="view-right">
						{{ model1.Temp.typeCodeName }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.Temp.typeCodeName" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="通道数" prop="Temp.nums" borderBottom :required="true">
					<u--input v-model="model1.Temp.nums" placeholder="请先选择货柜类型" border="none" :maxlength="50"
						disabled></u--input>
				</u-form-item>
			</u--form>
			<scroll-view scroll-y class="item-list">
				<template v-if="pList.length > 0">
					<ProductTempRow v-for="(item, rowIndex) in pList" :key="rowIndex" :item="item" :rowIndex="rowIndex"
						@rowClick="isMyTemp && sProduct(rowIndex)" />
				</template>
				<view v-else class="empty" style="display: flex;justify-content: center;margin-top: 5vh;">
					<image
						:src="DiglogIcon.empty"
						mode="widthFix" style="width: 30vw;"></image>
				</view>
			</scroll-view>
			<u-action-sheet :show="showSheet" :actions="sheetList" :title="sheetTit" @close="showSheet = false"
				@select="sheetSelect">
			</u-action-sheet>

			<u-popup :show="showPro" @close="showPro = false">
				<view class="u-page">
					<view class="tit"
						style="height: 80rpx;line-height: 80rpx; font-size: 32rpx;color:#FF6A00;background-color: #f5f5f5;padding-left: 20rpx;">
						选择商品 (通道{{ nowCellId + 1 }})
					</view>
					<u-list>
						<u-list-item v-for="(item, index) in proList" :key="index">
							<view class="item-row" @click="confirmPro(item)">
								<view class="cell name">
									{{ item.productName }}
								</view>
								<view class="cell">
									{{ item.productTypeName || '-' }}
								</view>
								<view class="cell">
									<u-image :src="item.albumPics[0]" width="40px" height="40px" />
								</view>
								<view class="cell">
									￥{{ item.discountPrice }}
								</view>
							</view>
						</u-list-item>
					</u-list>
				</view>
			</u-popup>
		</view>
		<view class="bottom-btn">
			<view v-if="isView && isMyTemp" class="btn-cancel" @click="delProductTep">
				<view>删除</view>
			</view>
			<view v-if="!isEdit && isMyTemp" :class="['btn-orange', { 'isEdit': !isAdd }]" @click="toBind">
				<view>{{ isAdd ? '完 成' : '编 辑' }}</view>
			</view>
			<view v-else-if="isMyTemp" :class="['btn-orange']" @click="toSave">
				<view>完 成</view>
			</view>
		</view>
		<u-modal :show="ifshowBind" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="ifshowBind = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt">是否{{ isAdd ? '新增' : '编辑' }}模板</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="content-txt">是否删除模板</view>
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
		addProductTep,
		editProductTep,
		detailProductTep,
		delProductTep,
		getContainerType,
		productList
	} from '@/api/commonApi.js'
	import configService from '@/common/service/config.service.js';
	import ProductTempRow from '../components/product-temp-row/index.vue'
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			ProductTempRow
		},
		data() {
			return {
				isAdd: true,
				isEdit: false,
				showSheet: false,
				showPro: false,
				ifshowBind: false,
				ifshowDel: false,
				delId: '',
				nowCellId: '',
				sheetTit: '选择',
				proList: [],
				model1: {
					Temp: {
						templateName: '',
					},
				},
				pList: [],
				sheetList: [],
				rules: {
					'Temp.templateName': {
						type: 'string',
						required: true,
						message: '请填写模板',
						trigger: ['blur', 'change']
					},
					'Temp.typeCodeName': {
						type: 'string',
						required: true,
						message: '请选择货柜类型',
						trigger: ['change']
					},
				},
				switchVal: false,
				isMyTemp: true,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		computed: {
			...mapGetters(['managerName', 'username', 'userType']),
			// 看 非增加 非编辑
			isView() {
				return !this.isAdd && !this.isEdit
			},
			topTit() {
				if (this.isAdd) {
					return '新增模板'
				} else if (this.isEdit) {
					return '编辑模板'
				} else if (this.isView) {
					return '模板详情'
				}
			},
		},

		onLoad(options) {
			uni.showLoading({
				title: '加载中'
			})
			this.isAdd = (options.add == '1' ? true : false)
			// 非自己创建模板不能删
			const user = uni.getStorageSync('login_user_info')
			this.isMyTemp = (options.uType == user.userType ? true : false)
			if (options.add == '0') {
				this.delId = options.sid
				detailProductTep(options.sid).then(res => {
					const result = res.data
					this.model1.Temp = result
					this.model1.Temp.nums = result.list.length
					// this.model1.Temp.typeCodeName =  '-'
					this.pList = result.list.map(item => {
						const _imgArr = item.albumPics.split(',') || []
						item.albumPics = _imgArr.map(img => {
							return configService.apiUrl + '/prod-api' + img
						})
						return {
							ordinal: item.ordinal,
							cellId: item.ordinal,
							productId: item.productId,
							productName: item.productName,
							productTypeName: item.productTypeName,
							discountPrice: item.discountPrice,
							ceilingQuantity: item.ceilingQuantity,
							price: item.price,
							albumPics: item.albumPics
						}
					})
				})
			} else {
				this.isMyTemp = true
			}

			getContainerType({
				export: true
			}).then(res => {
				this.sheetList = res.data.map(item => {
					return {
						id: item.typeCode,
						name: item.typeName,
						nums: item.nums
					}
				})
			})
			productList({
				export: true
			}).then(res => {
				const arr = res.data.map(item => {
					const _imgArr = item.albumPics.split(',') || []
					item.albumPics = _imgArr.map(img => {
						return configService.apiUrl + '/prod-api' + img
					})
					return {
						name: item.productName,
						...item
					}
				})
				this.proList = arr
			})
		},
		onReady() {
			uni.hideLoading()
			this.$refs.uForm.setRules(this.rules)
		},
		methods: {
			selectPca() {
				this.visible = true
			},
			selectType() {
				if (this.isView) return
				this.sheetTit = '货柜类型'
				this.showSheet = true;
			},
			sheetSelect(e) {
				this.model1.Temp.typeCodeName = e.name
				this.model1.Temp.typeCode = e.id
				this.model1.Temp.nums = e.nums

				this.pList = []
				for (var i = 0; i < e.nums; i++) {
					this.pList.push({
						cellId: i + 1,
						productName: '请选择商品',
						productTypeName: '',
						albumPics: [],
						discountPrice: '-'
					})
				}
				this.$nextTick(() => {
					this.$refs.uForm.validateField('Temp.typeCodeName')
				})
			},
			confirmPro(p) {
				const _i = this.nowCellId
				const ty = p.limitVOList.find(t => t.typeCode == this.model1.Temp.typeCode)
				
				const newObj = {
					ordinal: _i + 1,
					cellId: _i + 1,
					productId: p.id,
					productName: p.productName,
					productTypeName: p.productTypeName,
					discountPrice: p.discountPrice,
					price: p.price,
					albumPics: p.albumPics,
					ceilingQuantity : ty ? ty.ceilingQuantity : '-'
				}
				this.pList.splice(_i, 1, newObj)
				this.showPro = false
			},
			sProduct(i) {
				if (this.isView) return
				this.nowCellId = i
				this.showPro = true
			},
			toSave() {
				this.$refs.uForm.validate().then(res => {
					if (this.pList.some(item => !item.productId)) {
						return uni.$u.toast('商品信息不完整')
					}
					this.ifshowBind = true
					this.model1.Temp.list = this.pList.map(item => item)
					console.log(this.model1.Temp)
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
			delProductTep() {
				this.ifshowDel = true
			},
			delSubmit() {
				delProductTep(this.delId).then(res => {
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
				const params = uni.$u.deepClone(this.model1.Temp)
				if (this.isAdd) {
					addProductTep(params).then(res => {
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
					editProductTep(params).then(res => {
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

		::v-deep .u-page {

			padding: 20rpx;

			.u-list {
				padding-bottom: 50rpx;
				height: 50vh !important;
			}

			.u-list-item {
				.item-row {
					display: grid;
					grid-template-columns: 2fr 1fr 1fr 1fr;
					row-gap: 20px;
					border-bottom: 1px solid #eee;
					padding: 10rpx 0;
					color: #333;
					font-size: 28rpx;

					.cell {
						overflow: hidden;
						white-space: nowrap;
						text-overflow: ellipsis;
						display: flex;
						align-items: center;
					}

					.name {
						margin-right: 20rpx;
					}
				}
			}



		}


		height: 100%;
		background-color: #f8f8f8;

		.item-list {
			// background-color: #fafafa;
			margin-top: 20rpx;
			height: 52vh;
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