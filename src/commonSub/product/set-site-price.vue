<template>
	<view class="page-content">
		<u-navbar title="网点定价" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'32rpx'}"></u-navbar>
		<view class="content-card" :key="productInfo.id">
			<view class="card-main Bborder">
				<u--image :src="productInfo.albumPics" :customStyle="{
						borderRadius: '6rpx',
						overflow: 'hidden'
					}" width="124rpx" height="124rpx" :show-loading="true" />
				<view class="card-main-item">
					<view class="">{{ productInfo.productName || '-' }}</view>
					<view class="gray">类型：{{ onChangeType(productInfo.productType) }}</view>
					<view style="color: #FF6A00;">销售价：{{ productInfo.discountPrice || '-' }}</view>
				</view>
			</view>
			<u--form labelPosition="left" labelWidth="80px" :model="form" :rules="rules" ref="uForm">
				<u-form-item label="定价设置" prop="siteName" borderBottom :required="true">
					<u-radio-group v-model="form.grandType" :size="36" activeColor="#FF6A00" @change="grandTypeChange">
						<u-radio shape="circle" label="指定网点" name="0"></u-radio>
						<u-radio shape="circle" label="全部网点" name="1"></u-radio>
					</u-radio-group>
				</u-form-item>
				<u-form-item label="选择网点" prop="managerIdsNums" borderBottom :required="true" @click="toSelectSite">
					<u--input v-model="form.managerIdsNums" border="none" disabled></u--input>
					<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
				</u-form-item>
				<!-- :min="productInfo.minDiscountPrice" -->
				<u-form-item label="销售价" prop="discountPrice" :required="true">
					<u--input class="setPic" v-model="form.discountPrice" type="digit" 
						:max="productInfo.maxDiscountPrice" :decimalLength="2" :placeholder="productInfo.minDiscountPrice + '~' + productInfo.maxDiscountPrice"></u--input>

					<view slot="right">
						<view class="flex" style="align-items: center;">
							<!-- <text
								style="color: #999;padding-right: 20rpx;">({{ productInfo.minDiscountPrice + '~' + productInfo.maxDiscountPrice }}之间)</text> -->
							<view class="btn-orange" @click="synPrice"
								style="width: 150rpx;text-align: center;height: 50rpx;line-height: 50rpx;border-radius: 30rpx;background: #FFE9D9;color: #FF6A00;margin-bottom: 0;">
								<view>同 步</view>
							</view>
						</view>

					</view>
				</u-form-item>
			</u--form>
		</view>
		<u-notice-bar bgColor='#fafafa' color='#FF6A00' text="温馨提示：仅对无定价权限的网点生效!" fontSize="22rpx"></u-notice-bar>
		<scroll-view scroll-y class="item-list">
			<template v-if="pList.length > 0">
				<!-- @click="sProduct(rowIndex)" -->
				<view class="table-row" v-for="(item, rowIndex) in pList" :key="rowIndex">
					<view class="top">
						<view class="right">
							<view class="name">
								<view style="display: flex;align-items: center;">
									<image src="../../static/desk/desk-wd.svg" mode="widthFix"></image>
									{{ item.siteName }}
								</view>
							</view>
							<view>
								<view class="price">
									平台销售价 <text>￥{{ item.platformPrice }}</text>
								</view>
								<view class="price">
									网点销售价
									<b class="flex" @click="toSetOnePrice(item)">
										￥{{ item.managerPrice }}
										<u-icon slot="right" name="edit-pen" color="#FF6A00"
											:size="40"></u-icon>
									</b>
									<!-- <b class="flex" @click="!item.customPrice && toSetOnePrice(item)">
										￥{{ item.managerPrice }}
										<u-icon v-if="!item.customPrice" slot="right" name="edit-pen" color="#FF6A00"
											:size="40"></u-icon>
									</b> -->
								</view>
								<view class="price">
									定价权限 <text>{{ item.customPrice ? '开启' : '关闭' }}</text>
								</view>
							</view>


						</view>
					</view>
					<!-- <view class="edit-icon"  @click="toSetOnePrice(item)">
						
						更改
					</view> -->
				</view>
			</template>
			<view v-else class="empty"
				style="display: flex;flex-direction: column;justify-content: center;align-items:center;padding-top: 5vh;">
				<image
					:src="DiglogIcon.empty"
					mode="widthFix" style="width: 30vw;"></image>
				<text style="color: #999;padding-top: 10rpx;">暂 无 网 点</text>
			</view>
		</scroll-view>
		<u-modal :show="showEdit" my_class="my-modal refund-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handSitePriceUpdate" @cancel="showEdit = false">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.d_edit"
					mode="widthFix"></image>
				<view class="content-title">网点销售价</view>
				<view class="refund-form">
					<u-number-box v-model="newSitePrice" @blur="blurHand" :integer="false" :min="productInfo.minDiscountPrice"
						:max="productInfo.maxDiscountPrice" :decimalLength="2"></u-number-box>
				</view>

				<!-- <view class="min-max">
					定价区间：{{ `￥${productInfo.minDiscountPrice} ~ ￥${productInfo.maxDiscountPrice}` }}
				</view> -->
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal refund-modal" confirmColor="#FF6A00" showCancelButton
			mode="center" @confirm="synSubmit" @cancel="ifshowDel = false">
			<view class="pop-content" style="font-size: 26rpx;color: #666;">
				<image :src="DiglogIcon.submit" mode="widthFix"></image>
				<view class="content-title">确认定价</view>
				<view class="refund-form">
					<view v-if="form.grandType == 0" class="content-txt">确认修改{{ form.managerIds.length }}个 网点的商品价格吗
					</view>
					<view v-else class="content-txt">确认修改全部网点的商品价格吗？ </view>
				</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	import configService from '@/common/service/config.service.js';
	import {
		managerPricingList,
		synSitePrice
	} from '@/api/product.js';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		data() {
			return {
				loginRole: '',
				productInfo: {
					minDiscountPrice: 0,
					maxDiscountPrice: 1000,
				},
				typeData: [],
				form: {
					grandType: '0',
					managerIds: [],
					managerIdsNums: '已选 0 个网点',
					discountPrice: '',
				},
				pList: [],
				rules: [],
				showEdit: false,
				ifshowDel: false,
				newSitePrice: '',
				newSiteId: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad(options) {
			const eventChannel = this.getOpenerEventChannel();
			eventChannel.once('passProduct', ({
				data,
				typeData
			}) => {
				this.productInfo = data
				this.form.productId = data.id
				// this.form.discountPrice = data.minDiscountPrice
				if (!Array.isArray(data.albumPics)) {
					const img = data.albumPics.split(',');
					this.productInfo.albumPics = img.map((item) => configService.apiUrl + item);
				}
				managerPricingList(this.productInfo.id).then(res => {
					this.pList = res.data
				})

				this.typeData = typeData
			});
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
			const managerIds = uni.getStorageSync('selectSiteIds')
			if (managerIds) {
				this.form.managerIds = managerIds
				this.form.managerIdsNums = `已选 ${managerIds.length} 个网点`
			}
		},
		beforeDestroy() {
			uni.removeStorageSync('selectSiteIds')
		},

		methods: {
			toSelectSite() {
				if (this.form.grandType == '1') {
					return
				}
				uni.navigateTo({
					url: `commonSub/product/select-site-list`,
					success: (res) => {}
				});
			},
			handSitePriceUpdate() {
				const params = uni.$u.deepClone(this.form)
				params.managerIds = [this.newSiteId]
				params.grandType = 0
				this.showEdit = false
				// 延迟处理 否则输入值不会及时变更
				this.$nextTick(() => {
					params.discountPrice = this.newSitePrice
					synSitePrice(params).then(res => {
						uni.showToast({
							title: '修改成功',
							icon: "success",
							mask: true,
							duration: 1500
						});
						managerPricingList(this.productInfo.id).then(res => {
							this.pList = res.data
						})
					})
				})
				

			},
			toSetOnePrice(row) {
				this.newSitePrice = row.managerPrice
				this.newSiteId = row.managerId
				this.showEdit = true
			},
			cancelEdit() {},
			blurHand(e) {
				this.newSitePrice = e.value
			},
			synPrice() {
				if (this.form.grandType == '0' && this.form.managerIds.length == 0) {
					uni.showToast({
						title: '未选择网点',
						icon: "none",
						duration: 1500
					});
					return
				}
				if (!this.form.discountPrice) {
					uni.showToast({
						title: '请输入销售价',
						icon: "none",
						duration: 1500
					});
					return
				}
				const _pc = this.form.discountPrice
				// this.form.discountPrice = this.form.discountPrice * 1
				if (!/^\d+(\.\d{1,2})?$/.test(_pc.toString())) {
					uni.showToast({
						title: '最多保留两位小数',
						icon: "none",
						duration: 1500
					});
					return
				}
				this.form.discountPrice = this.form.discountPrice * 1
				if (this.form.discountPrice < this.productInfo.minDiscountPrice || this.form.discountPrice > this.productInfo.maxDiscountPrice) {
					uni.showToast({
						title: '价格不在规定范围内',
						icon: "none",
						duration: 1500
					});
					this.form.discountPrice = ''
					return
				}
				this.ifshowDel = true
			},
			synSubmit() {
				synSitePrice(this.form).then(res => {
					uni.showToast({
						title: '同步成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
					this.ifshowDel = false
					managerPricingList(this.productInfo.id).then(res => {
						this.pList = res.data
					})
				})
			},
			grandTypeChange(e) {
				uni.removeStorageSync('selectSiteIds')
				this.form.managerIds = []
				if (e == 1) {
					this.form.managerIdsNums = '已选全部网点'
				} else {
					this.form.managerIdsNums = `已选 ${this.form.managerIds.length} 个网点`
				}
			},
			onChangeType(id) {
				const result = this.typeData.find((item) => item.id == id);

				return result ? result.name : '';
			},
		}
	};
</script>

<style lang="scss" scoped>
	.Bborder {
		border-bottom: 1px solid #f5f5f5;
	}

	::v-deep .u-input__content__field-wrapper__field {
		text-align: right !important;
		background-color: #fff !important;
		color: #999999 !important;
	}
	.content-card {
		::v-deep .u-input {
			border: none !important;
		}
	}


	::v-deep .u-notice-bar {
		.u-icon__icon {
			font-size: 30rpx !important;
		}
	}

	::v-deep .refund-modal {
		.content-title {
			color: #FF6A00;
			font-size: 36rpx;
		}

		.refund-form {
			margin-top: 30rpx;
			display: flex;
			align-items: center;
			font-size: 28rpx;
			letter-spacing: 2rpx;

		}

		.min-max {
			font-size: 26rpx;
			padding-top: 20rpx;
			text-align: left;
			color: #0075FF;
		}

		.u-number-box {

			.u-number-box__input {
				width: 250rpx !important;
				margin: 0 20rpx !important;
				background-color: #f8f8f8 !important;
				border: 2rpx solid #d1d1d1;
				border-radius: 8rpx;
				text-align: center;
			}

			>view {
				display: none;

				>view {
					margin: 0;

					.u-icon__icon {
						color: #fff !important;
					}
				}
			}
		}
	}

	.page-content {
		height: 100vh;
		padding: 0 20rpx;
		background-color: #f8f8f8;

		.item-list {
			height: 52vh;
		}



		.table-row {
			background-color: #fff;
			border-radius: 12rpx;
			padding: 10rpx 20rpx;
			position: relative;
			margin-bottom: 20rpx;

			.top {
				// padding-bottom: 20rpx;

				.right {
					.name {
						color: #333;
						display: flex;
						align-items: center;
						justify-content: space-between;
						border-bottom: 1px solid #f8f8f8;
						padding: 10rpx 0;

						image {
							width: 32rpx;
							margin-right: 8rpx;
						}
					}

					.phone,
					.price {
						font-size: 26rpx;
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-right: 20rpx;
						margin-top: 18rpx;
						color: #333;

						b {
							color: #FF6A00;
							display: flex;
							align-items: center;
							padding-left: 40rpx;
						}
					}
				}
			}

			.edit-icon {
				position: absolute;
				right: 10rpx;
				top: 64rpx;
				display: flex;
				color: #007aff;
				font-size: 24rpx;
			}
		}

		.content-card {
			font-size: 28rpx;
			padding: 10rpx 24rpx;
			border-radius: 12rpx;
			background: #ffffff;
			overflow: hidden;
			margin-top: 24rpx;


			.card-main {
				display: flex;
				padding: 30rpx 0;
				margin-bottom: 10rpx;

				.card-main-item {
					margin-left: 24rpx;
					display: flex;
					flex-direction: column;
					justify-content: center;

					.gray {
						margin: 10rpx 0;
						color: #999999;
					}

					.manageRegion {
						font-size: 12px;
					}
				}
			}



			::v-deep .u-radio-group {
				flex: none !important;
				padding-right: 20rpx;
				justify-content: flex-end;

				.u-radio {
					margin-left: 40rpx;
				}

				.u-radio__icon-wrap {
					width: 34rpx !important;
					height: 34rpx !important;
				}

				.u-radio__text {
					line-height: 16rpx;
					font-size: 16px !important;
					color: #999999 !important;
				}

				.u-icon__icon {
					font-size: 32rpx !important;
				}
			}
		}
	}
</style>