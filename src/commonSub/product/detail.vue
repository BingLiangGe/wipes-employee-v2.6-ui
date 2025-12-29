<script>
	import {
		getQueryByIdApi,
		setAgentPrice,
		synSitePrice
	} from '@/api/product.js';

	import configService from '@/common/service/config.service.js';

	export default {
		data() {
			return {
				typeData: [],
				brandList: [],
				formData: {
					minDiscountPrice: 0,
					maxDiscountPrice: 1000,
				},
				detailHtml: '',
				loginRole: '',
				isPriceAuth: '',
				showEdit: false,
				initPrice: '',
				newInitPrice: 0,
			};
		},
		onLoad(options) {
			const iPrice = options.agentPrice * 1
			this.initPrice = iPrice
			this.newInitPrice = iPrice
			const eventChannel = this.getOpenerEventChannel();
			eventChannel.once('passTypeDta', ({
				data,
				list
			}) => {
				this.typeData = data;
				this.brandList = list;

				this.getDetailData(options.id);
			});
		},
		onShow() {
			this.loginRole = uni.getStorageSync('loginRole')
		},
		methods: {
			cancelEdit() {
				this.showEdit = false
			},
			showEditHand() {
				this.showEdit = true
				this.$nextTick(() => {
					this.newInitPrice = this.initPrice
				})
			},
			onChangeType(id) {
				const result = this.typeData.find((item) => item.id == id);

				return result ? result.name : '';
			},
			onChangeBrand(id) {
				const result = this.brandList.find((item) => item.brandId == id);
				return result ? result.brandName : '';
			},
			goSitePrice() {
				uni.navigateTo({
					url: `commonSub/product/set-site-price`,
					success: (res) => {
						res.eventChannel.emit('passProduct', {
							data: this.formData,
							typeData: this.typeData
						}); // 将 item 传过去
					}
				});
			},
			blurHand(e) {
				this.newInitPrice = e.value
			},
			handUpdate() {
				this.showEdit = false
				this.$nextTick(() => {
					
					if (this.loginRole == 'agent') {
						const parmas = {
							agentPrice: this.newInitPrice,
							productId: this.formData.id
						}
						setAgentPrice(parmas).then(() => {
							uni.showToast({
								title: '改价成功',
								icon: "success",
								mask: true,
								duration: 1500
							});
							this.initPrice = this.newInitPrice
							this.formData.agentPrice = this.newInitPrice
							this.formData.discountPrice = this.newInitPrice
						})
					} else {
						const parmas = {
							discountPrice: this.newInitPrice,
							productId: this.formData.id
						}
						// 网点改价
						synSitePrice(parmas).then(() => {
							uni.showToast({
								title: '改价成功',
								icon: "success",
								mask: true,
								duration: 1500
							});
							this.initPrice = this.newInitPrice
							this.formData.agentPrice = this.newInitPrice
							this.formData.discountPrice = this.newInitPrice
						})
					}
				})



			},
			async getDetailData(id) {
				try {
					const res = await getQueryByIdApi(id);
					if (res.code == 200) {
						const {
							data
						} = res;
						const img = data.albumPics.split(',');
						data.image = img.map((item) => configService.apiUrl + item);

						if (data.detailHtml) {
							this.detailHtml = data.detailHtml.replace(
								/<img\s+([^>]*?)src="(\/[^"]+)"([^>]*)>/g,
								`<img $1 src="${configService.apiUrl}$2" style="max-width:98%;height:auto;display:block;" $3>`
							);
						}
						this.formData = res.data;
					}
				} catch (e) {}
			}
		}
	};
</script>

<template>
	<view class="detail-container">
		<view class="detail-item-value-image">
			<view class="detail-image" v-for="(img, imgIndex) in formData.image" :key="imgIndex">
				<u--image :showLoading="true" :src="img" width="100%" height="50vh" />
			</view>
		</view>
		<view class="detail-content">
			<view class="detail-content-price">
				销售价
				<span>￥{{ formData.discountPrice }}</span>
			</view>
			<view class="detail-content-title">
				{{ formData.productName }}
			</view>
			<view class="detail-content-item">
				<view class="item">
					<span class="gradient-border">SKU</span>
					{{ formData.sku }}
				</view>
				<view class="item">
					<span class="gradient-border">类型</span>
					{{ onChangeType(formData.productType) }}
				</view>
				<view class="item">
					<span class="gradient-border">状态</span>
					{{ formData.publishStatus == 0 ? '下架' : '上架' }}
				</view>
				<view class="item">
					<span class="gradient-border">厚度</span>
					{{ formData.productHeight }}
				</view>
				<view class="item">
					<span class="gradient-border">品牌</span>
					{{ onChangeBrand(formData.brandId) }}
				</view>
				<view class="item">
					<span class="gradient-border">平台价</span>
					{{ formData.platformPrice || '-' }}
				</view>
			</view>
		</view>

		<view class="detail">
			<view class="detail-label">商品详情页</view>
			<rich-text :nodes="detailHtml" class="detail-html"></rich-text>
		</view>
		<view v-if="loginRole == 'agent'" class="bottom-btn">
			<view class="btn-orange" style="background: #f8e8dc;" @click="showEditHand">
				<view style="color:#FF6A00;">初 始 价</view>
			</view>
			<view class="btn-orange" @click="goSitePrice">
				<view>网点定价</view>
			</view>
		</view>
		<view v-if="loginRole == 'site'" class="bottom-btn" @click="showEditHand">
			<view class="btn-orange" style="width: calc(100% - 40rpx);">
				<view>定 价</view>
			</view>
		</view>
		<u-modal :show="showEdit" my_class="my-modal refund-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handUpdate" @cancel="cancelEdit">
			<view class="pop-content">
				<image class="top-icon" src="https://hge.lcllq.com/profile/upload/2025/12/04/d_edit_20251204142827A005.png"
					mode="widthFix"></image>
				<view class="content-title">{{ (loginRole == 'site') ? '商品定价' : '初始价' }}</view>
				<view class="refund-form">
					<u-number-box v-model="newInitPrice" @blur="blurHand" :integer="false"
						:min="formData.minDiscountPrice" :max="formData.maxDiscountPrice"
						:decimalLength="2"></u-number-box>
				</view>

				<view class="min-max">
					定价区间：{{ `￥${formData.minDiscountPrice} ~ ￥${formData.maxDiscountPrice}` }}
				</view>
			</view>
		</u-modal>
	</view>
</template>

<style scoped lang="scss">
	.detail-container {
		padding: 12px;
		padding-bottom: 220rpx;

		.detail-item {
			height: 48px;
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 0 12px;
			border-bottom: 1px solid #eee;

			.detail-item-value-image {
				display: flex;

				.detail-image {
					margin-right: 8px;
				}

				.detail-image:last-child {
					margin-right: 0;
				}
			}
		}

		.detail-content {
			font-size: 24rpx;

			.detail-content-price {
				color: #ff6a00;
				margin-top: 24rpx;

				span {
					font-size: 40rpx;
				}
			}

			.detail-content-title {
				font-size: 36rpx;
				font-weight: 600;
				color: #333333;
				margin: 24rpx 0;
			}

			.detail-content-item {
				display: flex;
				flex-wrap: wrap;
				padding: 24rpx;
				border-radius: 6rpx;
				background: #fffaf6;

				.item {
					width: 33%;
					margin-bottom: 24rpx;

					span {
						color: #666666;
						margin-right: 16rpx;
					}

					.gradient-border {
						width: 40px;
						position: relative;
						font-size: 28rpx;
						z-index: 1;
					}

					.gradient-border::after {
						content: '';
						position: absolute;
						left: 0;
						top: 26rpx;
						width: 100%;
						height: 8rpx;
						/* 线条高度 */
						border-radius: 6rpx;
						background: linear-gradient(to right, #ff730f, #ffe9d9);
						opacity: 0.8;
						z-index: -1;
						/* 关键：线条在文字下方 */
					}
				}
			}
		}

		.detail {
			font-size: 36rpx;
			font-weight: 600;

			.detail-label {
				margin: 24rpx 0;
			}

			img {
				max-width: 80% !important;
				height: auto !important;
				display: block;
			}
		}

		::v-deep .refund-modal {
			.content-title {
				color: #FF6A00;
				font-size: 36rpx;
			}

			.refund-form {
				margin-top: 40rpx;
				display: flex;
				align-items: center;
				font-size: 28rpx;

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

			.min-max {
				font-size: 26rpx;
				padding-top: 20rpx;
				text-align: left;
				color: #999;
			}
		}

		::v-deep .u-number-box {

			.u-number-box__input {
				width: 100rpx !important;
				margin: 0 20rpx !important;
			}

			>view {
				width: 40rpx !important;
				height: 40rpx !important;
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
				width: calc(50% - 20rpx);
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