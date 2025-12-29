<template>
	<view class="content">
		<u-navbar title="更换模版" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'36rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm">
				<u-form-item label="选择模版" prop="Temp.templateName" borderBottom :required="true" @click="selectType">
					<u--input v-model="model1.Temp.templateName" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<u-form-item label="通道数" prop="Temp.nums" borderBottom :required="true">
					<u--input v-model="model1.Temp.nums" placeholder="请先选择货柜类型" border="none" :maxlength="50"
						disabled></u--input>
				</u-form-item>
				<u-form-item label="柜内商品" prop="Temp.empty" borderBottom
					@click="model1.Temp.empty = !model1.Temp.empty">
					<u--input v-model="t1" border="none" disabled></u--input>
					<image slot="right"
						:src="model1.Temp.empty ? '../../static/img/radio.svg' : '../../static/img/radio-1.svg'"
						mode="widthFix" style="width: 36rpx;margin-left: 20rpx;">
					</image>
				</u-form-item>
			</u--form>
			<view style="height: 10px;"></view>
			<u-tag text="选择清空选项，货柜需要进行补货操作！" plain shape="circle"></u-tag>
			<scroll-view scroll-y class="item-list">
				<template v-if="pList.length > 0">
					<!-- @click="sProduct(rowIndex)" -->
					<ProductTempRow v-for="(item, rowIndex) in pList" :key="rowIndex" :item="item" :rowIndex="rowIndex" />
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
					<view class="tit" style="height: 80rpx;line-height: 80rpx; font-size: 32rpx;color:#FF6A00;background-color: #f5f5f5;padding-left: 20rpx;">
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
			<view :class="['btn-orange']" @click="toBind">
				<view>确 认</view>
			</view>
		</view>
		<u-modal :show="ifshowBind" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="submit" @cancel="ifshowBind = false">
			<view class="pop-content">
				<image src="../../static/employee/Group150612.png" mode="widthFix"></image>
				<view class="content-txt">是否保存</view>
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
		productTepList,
		appUpdateContainer,
		productList
	} from '@/api/commonApi.js'
	import configService from '@/common/service/config.service.js';
	import ProductTempRow from '../components/product-temp-row/index.vue'
	import { DIALOG_TOP_ICON } from "@/common/util/constants"
	
	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: { ProductTempRow },
		data() {
			return {
				isAdd: true,
				showSheet: false,
				showPro: false,
				ifshowBind: false,
				ifshowDel: false,
				delId: '',
				nowCellId: '',
				sheetTit: '选择',
				t1: '清空',
				proList: [],
				model1: {
					Temp: {
						templateName: '',
						empty: false,
					},
				},
				pList: [],
				sheetList: [],
				rules: {
					'Temp.templateName': {
						type: 'string',
						required: true,
						message: '请选择货柜类型',
						trigger: ['change']
					},
				},
				switchVal: false,
				containerObj: {},
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		computed: {
			...mapGetters(['managerName', 'username', 'userType'])
		},

		onLoad(options) {
			uni.showLoading({
				title: '加载中'
			})
			if (options.containerObj) {
				this.containerObj = JSON.parse(decodeURIComponent(options.containerObj))
				const { cells, templateId, templateName } = this.containerObj
				let _imgArr = []
				cells.forEach(item => {
					if(Array.isArray(item.albumPics)) {
						_imgArr = item.albumPics
					} else {
						_imgArr = item.albumPics.split(',') || []
					}
					item.albumPics = _imgArr.map(img => {
						return configService.apiUrl + '/prod-api' + img
					})
				})
				this.pList = cells
				this.model1.Temp.nums = cells.length
				this.model1.Temp.templateId = templateId
				this.model1.Temp.templateName = templateName
			}
			
			

			productTepList({
				export: true,
				typeCode: this.containerObj.typeCode
			}).then(res => {
				this.sheetList = res.data.map(item => {
					return {
						id: item.templateId,
						name: item.templateName,
						pList: item.list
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
				this.sheetTit = '选择模板'
				this.showSheet = true;
			},
			sheetSelect(e) {
				this.model1.Temp.templateName = e.name
				this.model1.Temp.templateId = e.id
				
				const num = this.model1.Temp.nums
				this.pList = e.pList.slice(0, num)
				this.pList.forEach(item => {
					if(!Array.isArray(item.albumPics)) {
						const _imgArr = item.albumPics.split(',') || []
						item.albumPics = _imgArr.map(img => {
							return configService.apiUrl + '/prod-api' + img
						})
					}
				})
			},
			confirmPro(p) {
				const _i = this.nowCellId
				const newObj = {
					ordinal: _i + 1,
					cellId: _i + 1,
					productId : p.id,
					productName : p.productName,
					productTypeName : p.productTypeName,
					discountPrice : p.discountPrice,
					price : p.price,
					albumPics: p.albumPics
				}
				this.pList.splice(_i, 1, newObj)
				this.showPro = false
			},
			sProduct(i) {
				this.nowCellId = i
				this.showPro = true
			},
			toBind() {
				this.ifshowBind = true
			},
			submit() {
				let that = this
				this.ifshowBind = false
				const params = uni.$u.deepClone(this.model1.Temp)
				this.model1.Temp.containerId = this.containerObj.containerId
				appUpdateContainer(this.model1.Temp).then(res => {
					uni.showToast({
						title: '修改成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					setTimeout(() => {
						uni.navigateBack()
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