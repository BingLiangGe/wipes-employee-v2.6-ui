<template>
	<view class="page">
		<view class="uNav">
			<u-navbar ref="uNav" title="货柜管理" :fixed="true" bg-color="#ffffff" leftIconSize="36rpx" :placeholder="true"
				:titleStyle="{ color: '#222', 'font-size': '36rpx', 'font-family': 'PingFangSC', }" :autoBack="true">
			</u-navbar>
		</view>
		<view class="current-box">
			<view class="top-card">
				<view class="top-top">
					<view class="left-box">
						<view class="line-1" @click="isAuth && (showEdit = true)">
							<view style="max-width: 250rpx;">{{ containerObj.containerName || '-' }}</view>
							<image v-if='isAuth' src="../../static/employee/pencil-square-icon.png"></image>
							<view class='type-box'>{{ containerObj.typeName }}</view>
						</view>
						<view class="line-2" @click="onCopy(containerObj.chipImei)">
							IMEI：{{ containerObj.chipImei || '-' }}
							<image src="../../static/img/copy.svg" mode="widthFix"
								style="width: 28rpx;padding-left: 10rpx;" />
						</view>
					</view>
					<view class="right-box" style="position: relative;">
						<view class="show-time" v-if='showOff'>
							<image src='../../static/employee/clock-icon.png'></image><text>最后在线时间：{{showOff}}</text>
						</view>
						<!-- 柜子头像 -->
						<image src="">
						</image>
						<view class="rssi">
							<Rssi :rssi="containerObj.onlineStatus ? containerObj.rssi : 0" />
						</view>
					</view>
				</view>
				<view :class="['top-center']" style="padding-bottom: 0;">
					<view class='line' style="padding-bottom: 10rpx;">
						<image src="../../static/employee/globe-alt.png"></image>
						<text>网点：{{ containerObj.siteName || '-' }}</text>
					</view>
					<view class='line' style="padding-bottom: 10rpx;">
						<image src="../../static/desk/desk-dw.svg"></image>
						<text>点位：{{ containerObj.locationName || '-' }}
						</text>
					</view>
					<view class='line'>
						<image src='../../static/img/map-icon.png'></image>
						<text class="overflow" style="width: calc(100vw - 200rpx);">点位地址：{{ containerObj.locationAddress || '-' }}
						</text>
					</view>
				</view>
			</view>
			<view class="top-bottom" v-if='containerObj.typeCode=="wet-wipe-030-b"'>
				<view class="line-1">剩余电量</view>
				<view class="line-2">
					<image class="line-2-img" src="../../static/img/eng-icon.png" mode="widthFix" />
					<u-line-progress :percentage="containerObj.coulomb.replace(/%/g, '')" inactiveColor="#F4EEEA">
						<view class="p-slot">{{ containerObj.coulomb.replace(/%/g, '') }} <text>%</text></view>
					</u-line-progress>
				</view>
			</view>

			<view class="re-goods">
				<view class="line-1" style="padding:28rpx 0">
					<view class="item">
						<view class="top"><text>{{ productQuantity || 0 }}</text><text style="font-size: 28rpx;font-weight:
								400;">/{{ ceilingQuantity || 0 }}</text></view>
						<view class="bottom">商品数量</view>
					</view>
					<view style="width: 1px;background-color: #999999;height: 72rpx;"></view>
					<view class="item">
						<view class="top"><text>{{ emptyQuantity || 0 }}</text></view>
						<view class="bottom">可补商品</view>
					</view>
				</view>
				<view class='line-2' style="padding:0 30rpx" v-if='containerObj.typeCode == "wet-wipe-030-b"'>
					<view class="item" @click="handleOut">
						<image class="top" src="../../static/img/opern-icon.png" />
						<view class="bottom">开启购物门</view>
					</view>
					<view class="item" @click="handleOpen">
						<image class="top" src="../../static/img/open-r-icon.png" />
						<view class="bottom">开启补货门</view>
					</view>
					<view class="item" @click="handleCabinetFullData(1)">
						<image class="top" src="../../static/img/refresh-icon.png" />
						<view class="bottom">刷新货柜</view>
					</view>
				</view>
			</view>
			<view class="notice">
				<u-notice-bar bgColor='#fafafa' color='#FF6A00' text="温馨提示：开启货柜后；请在商品投放后关闭柜门，以免补货失败！"
					fontSize="22rpx"></u-notice-bar>
			</view>
			<view class="cabient-card">
				<view class="card-item" v-for="(item,index) in cabnietList" :key="item.ordinal">
					<view class="left">
						<image :src="item.imgSrc" mode="widthFix"></image>
						<view class='img-bg' v-if="ceilingQuantity == emptyQuantity">
							<image src='../../static/employee/none-pro.png'></image>
						</view>
						<view class='img-bg' v-else-if=" productQuantity < ceilingQuantity">
							<image src='../../static/employee/lack-pro.png'></image>
						</view>
					</view>
					<view class="center">
						<view class="line" style="color: #333333;font-size: 30rpx;font-weight: 600;"
							v-if="containerObj.typeCode=='hygiene-060'">
							<image src='../../static/img/passage.png' />
							{{item.no}}
						</view>
						<view class="line name">商品：{{item.productName || '-'}}</view>
						<view class="line">售价：￥{{item.now_price || '-'}}
							<text v-if="Number(item.now_price) < Number(item.old_price)"
								style="font-size: 24rpx;color: #999999;text-decoration: line-through;">￥{{item.old_price||' '}}</text>
						</view>
						<view class="line" style="justify-content: space-between;    width: calc(100vw - 276rpx);">
							<view class="flex-center" style="justify-content: space-between;">
								<view class="line" v-if="item.status == 0">
									无货时长：<text style="color:#ff6a00">{{ item.showLackTime || '-' }}</text>
								</view>
								<view class="line" v-else-if="item.productQuantity < item.ceilingQuantity">
									缺货时长：<text style="color:#ff6a00">{{ item.showLackTime || '-' }}</text>
								</view>
								<view class="line" v-else>
									满货时长：<text style="color:#ff6a00">{{item.showLackTime || '-'}}</text>
								</view>
								<view v-else></view>
								<view>
									数量：<text
										style="color:#ff6a00">{{item.productQuantity || 0}}/{{ item.ceilingQuantity || 0}}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="button-box" v-if='maintainCode'>
				<view class="btn-orange" @click="handleFinish">
					<view>完成补货</view>
				</view>
			</view>
			<view class="button-box" v-if="!maintainCode && containerObj.typeCode == 'hygiene-060'">
				<view class="btn-orange" @click="handleStart">
					<view>补货开始</view>
				</view>
			</view>
			<view style="height: 80rpx;"></view>
		</view>

		<u-modal :show="showCargoInfo" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" showCancelButton
			mode="center" @confirm="handleCargoInfoConfirm" @cancel="handleCargoInfoCancel" @close="model1.cargoInfo.fill = false">
			<view class="pop-content">
				<image src="" mode="widthFix">
				</image>
				<view class="title-text">确认补货</view>
				<view>
					<u--form labelPosition="left" :model="model1" :rules="rules" ref="uForm" border="none">
						<u-form-item labelWidth='180' label="本次补货数量" prop="cargoInfo.cargoNums">
							<view class="flex">
								<u-input ref="numsInput" v-model="model1.cargoInfo.cargoNums" color='#333333' type="number" :focus="isFocus"
									border="surround" style="width: 150px;" :disabled='model1.cargoInfo.fill'></u-input>
								<view class="fullCheck" @click="toggleFullCheck">
									<image
										:src="model1.cargoInfo.fill ? '../../static/img/check1.svg' : '../../static/img/check0.svg'"
										mode="widthFix"></image>
										<text>补满</text>
								</view>
							</view>

						</u-form-item>
						<u-form-item labelWidth='180' label="柜内商品总数" prop="cargoInfo.productNums">
							<u--input v-model="inProductNums" color='#333333' type="number" :disabled='true'
								border="bottom"></u--input>
						</u-form-item>
						<u-form-item labelWidth='180' label="是否更换电池" prop="cargoInfo.changeVolt">
							<u-radio-group iconSize='32' v-model="model1.cargoInfo.changeVolt" placement="row"
								@change="groupChange">
								<u-radio iconColor='#ff6a00' activeColor='#ff6a00' :customStyle="{marginBottom: '8px'}"
									v-for="(item, index) in radiolist" :key="index" :label="item.name" :name="item.id">
								</u-radio>
							</u-radio-group>
						</u-form-item>
					</u--form>
				</view>
			</view>
		</u-modal>
		<u-modal :show="showMultiCargoInfo" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" showCancelButton
			mode="center" @confirm="handleCargoInfoMutilConfirm" @cancel="handleCargoInfoMutilCancel">
			<view class="pop-content">
				<image src="" mode="widthFix">
				</image>
				<view class="title-text">补货确认</view>
				<view class='form-box'>
					<u--form labelPosition="left" :model="model2" ref="uForm1" border="none">
						<view class='c-box'>
							<view class="c-1 font-w6">通道</view>
							<view class="c-2 font-w6">总数</view>
							<view class="c-3 font-w6">补货数</view>
						</view>
						<view class="c-box" v-for="(item, index) in model2.preRelList" :key="item.ordinal">
							<view class="c-1" style="color: #888888;">{{ item.ordinal }}</view>
							<view class="c-2" style="color: #0075FF;">{{ item.productNums }}</view>
							<view class="c-3">
								<u-form-item prop="[item]cargoNums">
									<u--input :value="item.cargoNums" @input="handleChangeMutiEmpty($event, item)"
										color="#333333" :fontSize="26" type="number" :max="item.cargoCeilingNums"
										:min="0" border="bottom"></u--input>
								</u-form-item>
							</view>
						</view>
					</u--form>
				</view>
			</view>
		</u-modal>
		<u-modal :show="startReplish" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" mode="center"
			@confirm="handleStartRepliashConfirm">
			<view class="pop-content">
				<image src="" mode="widthFix">
				</image>
				<view class="content-txt normal" style="color: #ff6a00;">补货已开始！</view>
				<view class="content-txt normal">请使用钥匙开启补货门，将商品填充到对应通道内，完成补货并填写数量即可！</view>
			</view>
		</u-modal>
		<u-modal :show="showReplenishmentStatus" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" mode="center"
			@confirm="handleCancel">
			<view v-if="replenishSuccess" class="pop-content">
				<image :src="'../../static/employee/' + (replenishSuccess ? 'm4' : 'm5') + '.png'" mode="widthFix">
				</image>
				<view class="content-txt">{{ replenishSuccess ? '补货成功' : '补货失败' }}</view>
			</view>
			<view v-else class="pop-content"> +
				<image :src="DiglogIcon.del_warn"
					mode="widthFix"></image>
				<view class="content-txt" style="font-size: 30rpx;">{{ replenishFaildReason }}</view>
			</view>
		</u-modal>

		<i-loading ref="iLoading" />
	</view>
</template>

<script>
	import {
		http
	} from '@/common/service/service.js'
	import {
		scanCode,
		replenishmentCompleted,
		openCabinet,
		scanCodeCloseContainer,
		openShoppingDoor
	} from '@/api/scan';
	import configService from '@/common/service/config.service.js';
	import {
		getTimeDifference
	} from "@/common/util/vue-py.js"
	import Rssi from '@/components/Rssi/rssi.vue';
	import { DIALOG_TOP_ICON } from "@/common/util/constants"

	export default {
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			Rssi
		},
		onLoad(options) {
			this.getTypeList()
			this.code = options.code
			if (options.code) {
				this.handleCabinetFullData()
			}
		},
		data() {
			return {
				typeList: [],
				radiolist: [{
					name: '是',
					id: 1
				}, {
					name: '否',
					id: 0
				}],
				maintainCode: '',
				startReplish: false,
				isFocus: false,
				showOff: '',
				emptyQuantity: 0,
				ceilingQuantity: 0,
				productQuantity: 0,
				ordinal: '',
				showMultiCargoInfo: false, //多通道补货确认
				showCargoInfo: false, //单通道补货确认
				replenishFaildReason: '', //补货失败的原因
				replenishSuccess: false, //补货成功与否
				containerCellsData: null, //柜子数据
				code: '', //货柜码
				text: '上货提醒：开启货柜后；请在商品投放后关闭柜门，以免补货失败！',
				cabnietList: [],
				showTime: '',
				clickOpen: false,
				containerObj: {},
				model2: {
					preRelList: [{
						cargoNums: 0,
						ordinal: 1,
						productId: 0,
						productNums: 0
					}],
				},
				model1: {
					cargoInfo: {
						cargoNums: '',
						productNums: '',
						changeVolt: 0,
						fill: false,
					},
				},
				rules: {
					'cargoInfo.cargoNums': [{
						type: 'number',
						required: true,
						message: '请填写正确补货数量',
						trigger: ['blur', 'change']
					}, {
						validator: (rule, value, callback) => {
							return value * 1 <= this.emptyQuantity * 1;
						},
						message: `超出最大补货数量`,
						trigger: ['change', 'blur'],
					}, {
						validator: (rule, value, callback) => {
							return value * 1 > 0;
						},
						message: `补货数量不能为 0`,
						trigger: ['change', 'blur'],
					}],
				},
				DiglogIcon: DIALOG_TOP_ICON
			}
		},
		computed: {
			inProductNums() {
				return this.productQuantity * 1 + this.model1.cargoInfo.cargoNums * 1
			},
		},
		methods: {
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
			//点击开始补货按钮
			handleStart() {
				this.startReplish = true
			},
			//开始补货确认
			handleStartRepliashConfirm() {
				this.openCabinetfun([1], 2)
				this.startReplish = false
			},
			toggleFullCheck() {
				this.model1.cargoInfo.fill = !this.model1.cargoInfo.fill
				if (this.model1.cargoInfo.fill) {
					this.model1.cargoInfo.cargoNums = this.emptyQuantity
					this.$refs.uForm.validateField('cargoInfo.cargoNums')
				}
			},
			// 类型
			getTypeList() {
				http.get('/gateway/container/containerType/list').then(res => {
					const rows = res.data
					this.typeList = rows.map(item => {
						return {
							name: item.typeName,
							typeCode: item.typeCode,
							nums: item.nums,
						}
					})
				})
			},
			//点击完成补货按钮
			handleFinish() {
				this.model1.cargoInfo.changeVolt = 0
				this.model1.cargoInfo.cargoNums = ''
				if (this.containerObj.typeCode == 'wet-wipe-030-b') {
					//锂电款
					this.showCargoInfo = true;
					this.$nextTick(() => {
						this.$refs.uForm.setRules(this.rules)
						this.isFocus = true
					})
				} else {
					//多通道款
					this.showMultiCargoInfo = true;
				}
			},
			//打开购物门
			handleOut() {
				this.$refs.iLoading.iShow({
					title: '开柜中'
				})
				openShoppingDoor(this.code).then(res => {
					this.$refs.iLoading.iHide()
				}).catch((err) => {
					this.$refs.iLoading.iHide()
					uni.$u.toast(err.msg)
				})
			},
			handleChangeMutiEmpty(value, item) {
				if (value * 1 > item.cargoCeilingNums) {
					uni.$u.toast('补货数量超出上限')
					for (let i = 0; i <= this.model2.preRelList.length; i++) {
						if (this.model2.preRelList[i].ordinal == item.ordinal) {
							this.model2.preRelList[i].cargoNums = this.model2.preRelList[i].cargoCeilingNums
						}
					}
				} else if (value * 1 <= 0) {
					uni.$u.toast('补货数量须为正数')
					item.cargoNums = 1
				} else {
					item.cargoNums = value * 1;
				}
			},
			groupChange(e) {
				this.model1.cargoInfo.changeVolt = e
			},
			//完成补货确认
			handleCargoInfoConfirm() {
				this.$refs.uForm.validate().then(res => {
					var params = {}
					var relList = [{
						productNums: this.inProductNums,
						cargoNums: this.model1.cargoInfo.cargoNums,
						ordinal: 1,
						productId: this.cabnietList[0]?.productId,
						fill: this.model1.cargoInfo.fill
					}]
					params.qrcode = this.code
					params.dtoList = relList
					params.changeVolt = this.model1.cargoInfo.changeVolt
					replenishmentCompleted(params).then((res) => {
						this.showMultiCargoInfo = false
						this.showCargoInfo = false
						this.maintainCode = ''
						this.handleCabinetFullData()
						uni.showToast({
							title: res.msg,
							icon: "success",
							mask: true,
							duration: 1500
						});
					})
					this.isFocus = false
				}).catch(error => {
					uni.$u.toast('请正确填写补货信息')
				})
			},
			//补货取消
			handleCargoInfoCancel() {
				this.model1.cargoInfo = {
					cargoNums: '',
					productNums: 0,
					changeVolt: 0,
					fill: false,
				}
				this.$refs.uForm.clearValidate()
				this.showCargoInfo = false
				this.isFocus = false
			},
			//多通道
			handleCargoInfoMutilConfirm() {
				let that = this
				let params = {
					qrcode: '',
					dtoList: [],
					changeVolt: '0'
				}
				for (let i = 0; i < that.model2.preRelList.length; i++) {
					if (!that.model2.preRelList[i].cargoNums) {
						uni.$u.toast('补货数量须不为空且为正数')
					} else {
						params.qrcode = that.code
						params.dtoList = that.model2.preRelList
						params.changeVolt = '0'
						replenishmentCompleted(params).then((res) => {
							that.showMultiCargoInfo = false
							that.maintainCode = ''
							that.handleCabinetFullData()
							uni.showToast({
								title: res.msg,
								icon: "success",
								mask: true,
								duration: 1500
							});
						})
					}
				}
			},
			//补货取消
			handleCargoInfoMutilCancel() {
				this.model2.preRelList = [{
						cargoNums: '',
						ordinal: 1,
						productId: 0,
						productNums: 0
					}],
					this.showMultiCargoInfo = false
			},
			//开柜方法
			//ordinal:开柜通道
			//type:柜子类型
			openCabinetfun(ordinal, type) {
				this.$refs.iLoading.iShow({
					title: type > 0 ? "请求中" : '开柜中'
				})
				this.clickOpen = true
				// uni.showLoading({
				// 	title: '开柜中',
				// 	mask: true
				// });
				let code = this.code
				openCabinet(this.code, [1]).then(res => {
					if (res.code == 200) {
						this.$refs.iLoading.iHide()
						uni.hideLoading()
						uni.showToast({
							title: type > 0 ? "请求成功" : '开柜成功',
							icon: "success",
							duration: 1500
						});
						this.handleCabinetFullData()
						this.maintainCode = res.data
					} else {
						this.$refs.iLoading.iHide()
						uni.showToast({
							title: res.msg,
							icon: "none",
							mask: true,
							duration: 1500
						});
					}
				}).catch(err => {
					this.$refs.iLoading.iHide()
				})
			},
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			//开柜
			handleOpen(item) {
				this.openCabinetfun(item.ordinal, -1)
			},
			//页面加载时调用，获取货柜数据
			handleCabinetFullData(e) {
				let platformNum = this.code
				scanCode(platformNum).then(res => {
					if (res.code == 200) {
						if (e) {
							uni.showToast({
								title: '刷新成功',
								icon: "success",
								mask: true,
								duration: 1500
							});
						}
						const {
							emptyQuantity,
							productQuantity,
							ceilingQuantity,
							cells,
							onlineStatus,
							offlineTime,
							onlineTime,
							rssi
						} = res.data
						
						this.containerObj = res.data
						
						this.emptyQuantity = emptyQuantity;
						this.productQuantity = productQuantity;
						this.ceilingQuantity = ceilingQuantity;
						this.showOff = (!!this.containerObj.online ? '' : res.data.offlineTime)
						this.rssi = rssi
						const tiff = (onlineStatus ? onlineTime : offlineTime)
						if (tiff) {
							this.showTime = getTimeDifference(tiff)
						} else {
							this.showTime = '-'
						}
						let cellsData = cells
						cellsData = cellsData.sort((a, b) => a.ordinal - b
							.ordinal);
						this.cabnietList = cellsData.map((item) => {
							if (item.albumPics) {
								item.albumPics = item.albumPics.split(",")
							} else {
								item.albumPics = []
							}
							if (item.lackTime && item.lackStatus == 1 && item.status == 1) {
								item.showLackTime = getTimeDifference(item.lackTime)
							} else if (item.productQuantity < 5 && item.productQuantity != 0) {
								item.showLackTime = getTimeDifference(item.statusUpdateTime)
							} else {
								item.showLackTime = getTimeDifference(item.statusUpdateTime)
							}
							return {
								no: '通道' + item.ordinal,
								status: item.status,
								num: item.unitAmount,
								productId: item.productId,
								productName: item.productName,
								old_price: item.costPrice,
								now_price: item.discountPrice,
								imgSrc: configService.apiUrl + '/prod-api' + item.albumPics[0],
								ordinal: item.ordinal,
								showLackTime: item.showLackTime,
								ceilingQuantity: item.ceilingQuantity,
								productQuantity: item.productQuantity
							}
						})
					} else {
						uni.showToast({
							title: err.msg,
							icon: "none",
							mask: true,
							duration: 1500
						});
					}
				})
			},
			//弹窗的取消
			handleCancel() {
				this.showReplenishmentStatus = false
			}
		}
	}
</script>

<style lang="scss" scoped>
	::v-deep .u-line-progress {
		.u-line-progress__background {
			height: 80rpx !important;
		}

		.u-line-progress__line {
			height: 80rpx !important;
			background: linear-gradient(270deg, #FFBF00 0%, #FF6A00 100%) !important;
			justify-content: flex-start !important;

			.p-slot {
				padding-left: 30rpx;
				font-size: 48rpx;

				text {
					font-size: 30rpx;
					padding-left: 4rpx;
				}
			}
		}

	}

	.page {
		width: 100vw;
		background-color: #fafafa;
		font-family: PingFangSC;
		overflow-x: hidden;

		.flex-center {
			display: flex;
			align-items: center;
		}

		.c-box {
			display: flex;
			justify-content: space-between;
			align-items: center;
			color: #222222;
			font-size: 26rpx;
		}

		.font-w6 {
			font-weight: 600;
		}

		.c-1 {
			width: 160rpx;
		}

		.c-2 {
			width: 160rpx;
		}

		.c-3 {
			flex: 1;
		}

		.notice {
			position: relative;
			z-index: 10;

			::v-deep .u-icon__icon {
				font-size: 32rpx !important;
			}
		}
		
		::v-deep .u-radio-group {
			justify-content: center;
			align-items: center;
			.u-radio__icon-wrap--circle {
				width: 18px !important;
				height: 18px !important;
			}
			.u-radio__text {
				font-size: 13px !important;
			}
			.u-radio {
				margin-right: 30px;
				margin-bottom: 0 !important;
			}
		}


		::v-deep .uv-notice-bar {
			overflow: hidden;
			padding: 9px 0px !important;
			flex: 1;
			background-color: #fafafa !important;
		}

		.title-text {
			font-size: 40rpx;
			font-weight: 600;
			text-align: center;
			color: #333333;
			margin: 20rpx 0 40rpx 0;
		}

		::v-deep .u-form-item {
			height: 120rpx !important;

			.u-input {
				border-width: 2rpx !important;
				padding-top: 2px !important;
				padding-bottom: 2px !important;
				.u-input__content__field-wrapper__field {
					text-align: center !important;
				}
			}
			
			.fullCheck {
				margin-left: 40rpx;
				display: flex;
				align-items: center;
				color: #333;
				text {
					margin-left: 10rpx;
				}
				image {
					width: 40rpx;
				}
			}
		}

		::v-deep .uv-notice__content__text>text {
			color: #FF6A00 !important;
			font-size: 22rpx !important;
		}


		::v-deep .u-form-item__body__left__content__label {
			font-size: 13px !important;
			font-weight: 400 !important;
			color: #222222 !important;
		}

		.current-box {
			padding: 20rpx;
			width: calc(100vw - 40rpx);

			.top-card {
				display: flex;
				align-items: center;
				flex-direction: column;
				width: calc(100% - 40rpx);
				padding: 20rpx;
				background-color: #fff;
				background: linear-gradient(191deg, #f5d7c299 8%, #FFFFFF 33.99%);
				border-radius: 12rpx;

				.type-box {
					border-radius: 32rpx;
					color: #0075FF;
					font-size: 22rpx;
					background-color: #d7eaff;
					font-weight: 400;
					padding: 4rpx 12rpx;
					margin-left: 6rpx;
				}

				.top-top {
					width: calc(100% - 0rpx);
					border-bottom: 1px solid #F8F8F8;
					display: flex;
					justify-content: space-between;
					align-items: center;

					.status {
						display: inline-block;
						margin-left: 20rpx;
						font-size: 26rpx;
					}

					.right-box {
						width: 116rpx;
						height: 116rpx;
						border-radius: 50%;
						padding-right: 10px;
						.rssi {
							position: absolute;
							top: -6px;
							right: -5px;
						}
						image {
							width: 100%;
							height: 100%;
							display: block;
							border-radius: 50%;
						}

						.show-time {
							position: absolute;
							background: linear-gradient(270deg, #A3673C 0%, #A98A73 100%);
							width: 400rpx;
							height: 20px;
							top: -38rpx;
							z-index: 10;
							left: -348rpx;
							border-radius: 38px 73px 0 38px;
							color: #fff;
							font-size: 20rpx;
							font-weight: 400;
							display: flex;
							align-items: center;
							padding-left: 10rpx;

							image {
								margin-right: 6rpx;
								width: 24rpx;
								height: 24rpx;
								display: block;
							}
						}
					}

					.left-box {
						.line-1 {
							color: #333333;
							font-size: 36rpx;
							font-weight: 600;
							margin-bottom: 14rpx;
							display: flex;
							align-items: center;

							image {
								width: 19px;
								height: 19px;
								display: block;
								margin-left: 6rpx;
							}
						}

						.line-2 {
							color: #999999;
							font-size: 28rpx;
							font-weight: 400;
						}

					}
				}

				.border {
					border-bottom: 1px solid #F8F8F8;
				}

				.top-center {
					width: calc(100% - 0rpx);
					padding: 20rpx 0rpx;

					.overflow {
						width: 30vw;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
					}

					.line {
						display: flex;
						align-items: center;
						flex-wrap: wrap;
						letter-spacing: 2rpx;

						image {
							width: 32rpx;
							height: 32rpx;
							display: block;
							margin-right: 10rpx;
						}
					}
				}
			}

			.top-bottom {
				padding: 20rpx;
				margin: 20rpx 0;
				background-color: #fff;
				border-radius: 10rpx;

				.line-1 {
					color: #333333;
					font-size: 30rpx;
					font-weight: 600;
					margin-bottom: 18rpx;
				}

				.line-2 {
					margin-top: 20rpx;
					display: flex;

					.line-2-img {
						width: 80rpx;
						margin-right: 20rpx;
					}
				}

			}

			.reminder {
				width: 100%;
			}

			.re-goods {
				width: calc(100vw - 40rpx);

				.line-1 {
					display: flex;
					align-items: center;
					background-color: #fff;
					padding: 28rpx;
					margin-top: 20rpx;
					border-radius: 12rpx;
					margin-bottom: 20rpx;

					.item {
						width: 50%;
						display: flex;
						flex-direction: column;
						align-items: center;

						.top {
							color: #513E31;
							font-size: 48rpx;
							font-weight: 600;
							line-height: 66rpx;
							text-align: left;
						}

						.bottom {
							font-weight: 500;
							line-height: 40rpx;
							font-size: 28rpx;
							color: #666666;
							margin-top: 10rpx;
						}
					}
				}

				.line-2 {
					background-color: #fff;
					display: flex;
					border-radius: 12rpx;
					align-items: center;
					justify-content: space-around;
					padding: 0 50px;

					.item {
						width: 180rpx;
						display: flex;
						flex-direction: column;
						align-items: center;
						margin: 15px 0px;

						.top {
							width: 48rpx;
							height: 48rpx;
							display: block;
						}

						.bottom {
							font-weight: 500;
							line-height: 40rpx;
							font-size: 26rpx;
							color: #333333;
							margin-top: 20rpx;
						}
					}
				}
			}

			.cabient-card {
				width: 100%;
				padding-bottom: 56rpx;

				.card-item {
					padding: 20rpx;
					background-color: #fff;
					border-radius: 12rpx;
					display: flex;
					align-items: center;
					margin-bottom: 20rpx;

					.left {
						width: 176rpx;
						height: 176rpx;
						border-radius: 6rpx;
						overflow: hidden;
						background-color: #f5f5f5;
						position: relative;

						image {
							width: 100%;
							height: 100%;
							display: block;
							border-radius: 6rpx;
							margin: 0 auto;
						}

						.img-bg {
							position: absolute;
							top: 0;
							left: 0;
							width: 100%;
							height: 100%;
							background-color: rgb(113 112 112 / 48%);
							display: flex;
							align-items: center;
							justify-content: space-around;

							image {
								width: 116rpx;
								height: 116rpx;
								display: block;
							}
						}
					}

					.left-sold {
						position: absolute;
						width: 176rpx;
						height: 176rpx;
						border-radius: 6rpx;
						background-color: #666666;
						opacity: 0.5;
						display: flex;
						align-items: center;
						justify-content: center;

						image {
							margin-left: 10rpx;
							width: 96rpx;
							height: 96rpx;
							display: block;
						}
					}

					.center {
						margin-left: 20rpx;
						width: calc(100vw - 276rpx);
						height: 176rpx;
						display: flex;
						flex-direction: column;
						justify-content: space-around;

						.line {
							color: #666666;
							font-size: 26rpx;
							max-width: calc(100vw - 276rpx);
							white-space: nowrap;
							text-overflow: ellipsis;
							overflow: hidden;
						}

						.name {
							font-size: 28rpx;
							color: #333;
							margin-bottom: 10rpx;
						}
					}

					.right {
						.button1 {
							position: relative;
							width: 116rpx;
							height: 116rpx;
							border-radius: 116rpx;
							background: linear-gradient(to top, #eee6e2, #fffdfd);
							display: flex;
							justify-content: center;
							align-items: center;
						}

						.button2 {
							position: absolute;
							width: 85%;
							height: 85%;
							border-radius: 50%;
							background: linear-gradient(#fdc08f99, #fffdfd);
							display: flex;
							justify-content: center;
							align-items: center;
							color: #fe7310;
							font-size: 24rpx;
						}

						.button3 {
							position: relative;
							width: 116rpx;
							height: 116rpx;
							border-radius: 116rpx;
							background: linear-gradient(to top, #eee6e2, #fffdfd);
							display: flex;
							justify-content: center;
							align-items: center;
						}

						.button4 {
							position: absolute;
							width: 85%;
							height: 85%;
							border-radius: 50%;
							background: linear-gradient(#dedddd, #fffdfd);
							display: flex;
							justify-content: center;
							align-items: center;
							color: #fe7310;
							font-size: 24rpx;
						}
					}
				}
			}

			.button-box {
				width: 100vw;
				position: fixed;
				bottom: 0;
				left: 0;
				padding-top: 30rpx;
				padding-bottom: 60rpx;
				display: flex;
				justify-content: space-around;

				.btn-orange {
					display: flex;
					flex-direction: row;
					align-items: center;
					width: calc(100% - 40rpx);
					height: 96rpx;
					background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
					border-radius: 96rpx;
					justify-content: center;
					font-size: 32rpx;
					font-family: PingFang SC;
					font-weight: 400;
					color: #FFFFFF;
					line-height: 32rpx;
				}
			}
		}
	}
</style>