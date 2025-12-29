<template>
	<view class="page">
		<view class="header-box" style="background-color: #ffffff;">
			<view :style="{
				'padding-top': titleTop + 'px', 'height': titleHeight + 10 + 'px', 'line-height': titleHeight + 'px', 'display': 'flex',
				'align-items': 'center'
			}">
			</view>
			<view class="top-left" @click="handleBack"
				:style="{ 'padding-top': fontTop + 'px', 'height': titleHeight + 'px', 'line-height': titleHeight + 'px' }">
				<image src="../../../static/employee/back.png"></image>
			</view>
			<view class="title-container"
				:style="{ 'padding-top': fontTop + 'px', 'height': titleHeight + 'px', 'line-height': titleHeight + 'px' }">
				货柜绑定
			</view>
		</view>
		<view class="top-step"
			style="width: 100vw;hieght:200rpx; background-color:#fff5ee;height: 180rpx;display: flex;align-items: center;">
			<u-steps :current="current" activeColor='#ff6a00' inactiveColor='#e0d7d0'>
				<u-steps-item :error="error0" title="扫描货柜码"></u-steps-item>
				<u-steps-item :error="error1" title="绑定芯片"></u-steps-item>
				<u-steps-item :error="error2" title="测试开柜"></u-steps-item>
				<u-steps-item :error="error3" title="完成绑定"></u-steps-item>
			</u-steps>
		</view>
		<view class='flexCenter' style="width: 100vw;height: 538rpx; margin: 118rpx 0;">
			<image v-if='current == 0' style="width: 538rpx; height:538rpx; display: block;"
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/qr-code-64 1_20250523161445A002.png">
			</image>
			<image v-if='current == 1' style="width: 538rpx; height:538rpx; display: block;"
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/qr-code-64 1 (1)_20250523161620A003.png">
			</image>
			<image v-if='current == 2' style="width: 538rpx; height:538rpx; display: block;"
				src="https://hge-test.lcllq.com/profile/upload/2025/05/23/Group 1770_20250523161638A004.png">
			</image>
			<template v-if='current == 3'>
				<image v-if="!error3" style="width: 538rpx; height:538rpx; display: block;"
					src="https://hge-test.lcllq.com/profile/upload/2025/05/23/qr-code-64 1 (2)_20250523161658A005.png">
				</image>
				<image v-else style="width: 538rpx; height:538rpx; display: block;"
					src="https://hge.lcllq.com/profile/upload/2025/12/04/bind_err_20251204160741A011.png">
				</image>
			</template>

		</view>
		<!-- 		<view v-if="current == 2" class="shape-box" @click="showShapeList = true">

			<u--form labelPosition="left" :model="model1" ref="uForm" :required="true">
				<u-form-item prop="containerInfo.typeName" @click="showShapeList = true;" ref="item1">
					<u--input v-model="model1.containerInfo.typeName" placeholder="请选择" border="none" disabled
						disabledColor="#ffffff"></u--input>
					<u-icon slot="right" name="arrow-down" color="#ccc"></u-icon>
				</u-form-item>
			</u--form>
		</view> -->
		<view class="scan-btn" @click="handleScanTest" v-if="current == 0">
			<view>扫描货柜码</view>
		</view>
		<view class="scan-btn" @click="handleConfirmScan" v-if="current == 1">
			<view>扫描芯片码</view>
		</view>
		<view clas="popModel-box">
			<view class="flexCenter" style='font-size: 32rpx; margin: -100rpx 0 45rpx 0;'>
				<view v-if="current == 0" style='color: #333333;  margin: -150rpx 0 0 0;'>货柜码在柜子身上</view>
				<view v-if="current == 1" style='color: #333333;  margin: -150rpx 0 0 0;'>请打开柜门，芯片码在柜门后面</view>
				<view v-if="current == 2" style='color: #333333;'>扫码成功，点击按钮进行开柜测试</view>
				<view v-if="current == 3" style='color:#ff6a00;'>{{ bindResults }}</view>
			</view>
		</view>
		<view class="scan-btn" @click="handleOpenChooseType" v-if="current == 2"
			style="background: linear-gradient(270deg, #00C3FF 0%, #00E1FF 100%);">
			<view>一键测试</view>
		</view>
		<!-- checkError1==false&&checkError3 == false&&current== 2&&checkError2==false -->
		<view class="scan-btn" v-if="ifShowBind && current == 2" style="margin-top: 20px;"
			@click="handleConfirmBindCabnite">
			<view>确认绑定</view>
		</view>
		<view class="scan-btn" @click="handleReset" v-if="current == 4">
			<view>开始下一个</view>
		</view>
		<view class="scan-btn" v-if="current == 3 && model1.containerInfo.typeCode == 'wet-wipe-030-b'"
			style="margin-top: 20px;" @click="handleOpen()">
			<view>开启补货门</view>
		</view>
		<view class="scan-btn" style="margin-top: 20px; color: #333; background: transparent; " @click="handleReset"
			v-if="current != 0">
			<view>重置流程</view>
		</view>
		<u-modal :show="chipShow" @confirm="chipConfirm" :cancelText="cancelText" showCancelButton confirmText="扫码"
			@cancel="chipCancel" :title="chipTit" @close="chipShow = false" :closeOnClickOverlay="true"></u-modal>
		<u-modal my_class="my-modal" :show="openShow" showCancelButton :confirmText="confirmText" @confirm="popBind"
			@cancel="checkConfirm">
			<view class="pop-content" style="width: 67vw;">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="title-text" style="margin-bottom: 30rpx;">货柜检测</view>
				<view class="u-demo-block__content" style="width: 100vw;hieght:400rpx;position: relative">
					<u-steps :current="checkCurrent" direction="column">
						<!-- 1.天线检测 -->
						<StepsItem :error="checkError0" :index="0" :current="checkCurrent">
							<!-- icon -->
							<template slot="icon" style="display: flex;">
								<template v-if='checkCurrent > 0'>
									<u-icon name="close-circle-fill" color="#ff6a00" size="28"
										v-if='checkError0'></u-icon>
									<u-icon name="checkmark-circle-fill" color="#2979ff" size="28" v-else></u-icon>
								</template>
								<view v-else class='dot'></view>
							</template>
							<!-- title -->
							<template slot="title" class="flex-center">
								<text class="title-font"
									:style="{ color: checkCurrent > 0 ? (checkError0 ? '#ff6a00' : '#0075ff') : '' }">
									{{ title0 }}
								</text>
								<view class="desc-loading" v-if='loading0'>
									<u-loading-icon color="#0075ff"></u-loading-icon>
								</view>
								<view class="riss-box">
									<u--image style="top: 10px;" width="18px" height="18px"
										:src="'/static/rssi/rssi-' + rssi + '.png'" mode="heightFix"></u--image>
								</view>
								<text class="title-dir-font"
									:style="{ color: checkError0 ? '#ff6a00' : '#0075ff' }">{{ titleDir0 }}</text>
							</template>
							<!-- desc -->
							<template slot="desc" style="display: flex;">
								<view class="desc-font">
									检测天线和信号强度(自动检测)</view>
							</template>
						</StepsItem>
						<!-- 	<StepsItem :error="checkError1" :index="1" :current="checkCurrent">
							<template slot="icon" style="display: flex;">
								<template v-if='checkCurrent > 1 && !checkError0'>
									<u-icon name="close-circle-fill" color="#ff6a00" size="28"
										v-if='checkError1'></u-icon>
									<u-icon name="checkmark-circle-fill" color="#2979ff" size="28" v-else></u-icon>
								</template>
								<view v-else class='dot'></view>
							</template>
							<template slot="desc" style="display: flex;">
								<view class="desc-font">
									红外检测(误差±3mm为正常)</view>
							</template>
							<template slot="title" class="flex-title">
								<text class="title-font" :style="{ color: checkError1 ? '#ff6a00' : '#0075ff' }">
									{{ title1 }}
								</text>
								<view class="desc-loading" v-if='loading1'>
									<u-loading-icon color="#0075ff"></u-loading-icon>
								</view>
								<view style="display: flex;align-items: center;flex-wrap: wrap;width: 100%;">
									<view class="title-dir-font" style="margin-left: 4px;font-size:26rpx ;"
										v-for="(item, index) in infraredList" :key='index'
										:style="{ color: item.num > 3 || item.num < -3 ? '#ff6a00' : '#0075ff' }">{{ item.text }}
									</view>
								</view>
							</template>
						</StepsItem> -->
						<StepsItem :error="checkError2" :index="2" :current="checkCurrent">
							<!-- icon -->
							<template slot="icon" style="display: flex;">
								<template v-if='checkCurrent > 2 && !checkError1 && !checkError0'>
									<u-icon name="close-circle-fill" color="#ff6a00" size="28"
										v-if='checkError2'></u-icon>
									<u-icon name="checkmark-circle-fill" color="#2979ff" size="28" v-else></u-icon>
								</template>
								<view v-else class='dot'></view>
							</template>
							<template slot="desc" style="display: flex;">
								<view class="desc-font">
									补货仓开/关检测（需放入一包商品并关柜）</view>
							</template>
							<template slot="title" class="flex-center">
								<text class="title-font" :style="{ color: checkError2 ? '#ff6a00' : '#0075ff' }">
									{{ title2 }}
								</text>
								<view class="desc-loading" v-if='loading2'>
									<u-loading-icon color="#0075ff"></u-loading-icon>
								</view>
								<text class="title-dir-font"
									:style="{ color: checkError2 ? '#ff6a00' : '#0075ff' }">{{ titleDir2 }}</text>
							</template>
						</StepsItem>
						<StepsItem :error="checkError3" :index="3" :current="checkCurrent">
							<!-- icon -->
							<template slot="icon" style="display: flex;">
								<template v-if='checkCurrent > 3 && !checkError2 && !checkError0 && !checkError1'>
									<u-icon name="close-circle-fill" color="#ff6a00" size="28"
										v-if='checkError3'></u-icon>
									<u-icon name="checkmark-circle-fill" color="#2979ff" size="28" v-else></u-icon>
								</template>
								<view v-else class='dot'></view>
							</template>
							<template slot="desc" style="display: flex;">
								<view class="desc-font">
									出货仓开/关检测（取出商品三秒后自动关闭）</view>
							</template>
							<template slot="title" class="flex-center">
								<text class="title-font" :style="{ color: checkError3 ? '#ff6a00' : '#0075ff' }">
									{{ title3 }}
								</text>
								<view class="desc-loading" v-if='loading3'>
									<u-loading-icon color="#0075ff"></u-loading-icon>
								</view>
								<text class="title-dir-font"
									:style="{ color: checkError3 ? '#ff6a00' : '#0075ff' }">{{ titleDir3 }}</text>
							</template>
						</StepsItem>
						<StepsItem :error="checkError4" :index="4" :current="checkCurrent">
							<!-- icon -->
							<template slot="icon" style="display: flex;">
								<template v-if='checkCurrent > 4'>
									<u-icon name="close-circle-fill" color="#ff6a00" size="28"
										v-if='checkError4'></u-icon>
									<u-icon name="checkmark-circle-fill" color="#2979ff" size="28" v-else></u-icon>
								</template>
								<view v-else class='dot'></view>
							</template>
							<template slot="title" class="flex-center">
								<text class="title-font"
									:style="{ color: checkCurrent > 4 ? (checkError4 ? '#ff6a00' : '#0075ff') : '' }">
									{{ title4 }}
								</text>
								<view class="desc-loading" v-if='loading4'>
									<u-loading-icon color="#0075ff"></u-loading-icon>
								</view>
								<!-- 重新检测 -->
								<view class="riss-box re-test" style="width: 72px;" @click="testZero">
									<u--image width="72px" height="18px" src="/static/rssi/test-again.png"
										mode="heightFix"></u--image>
								</view>
								<text class="title-dir-font"
									:style="{ color: checkError4 ? '#ff6a00' : '#0075ff' }">{{ titleDir4 }}</text>

							</template>
							<!-- desc -->
							<template slot="desc" style="display: flex;">
								<view class="desc-font">
									检测结果，若检测异常则无法完成绑定</view>
							</template>
						</StepsItem>
					</u-steps>
				</view>
			</view>
		</u-modal>
		<u-action-sheet :show="openChoose" :actions="typeList" title="请选择货柜类型" @close="closeSheet" @select="typeSelect">
		</u-action-sheet>
	</view>
</template>

<script>
	import StepsItem from './components/steps-item/steps-item.vue'
	import {
		http
	} from '@/common/service/service.js'
	import {
		openRestock,
		getFacContainer,
		onlineContainer,
		getRssi
	} from '@/api/scan';
	import { TIPS_OPTIONS, DIALOG_TOP_ICON } from "@/common/util/constants"
	import {
		meaningless
	} from '@/api/commonApi.js'
	export default {
		components: {
			StepsItem
		},
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		data() {
			return {
				bindResults: '绑定成功',
				showShapeList: false,
				chipShow: false,
				openShow: false,
				titleHeight: 0,
				titleTop: 0,
				fontTop: 0,
				rssi: 0,
				error0: false,
				error1: false,
				error2: false,
				error3: false,
				checkError0: false,
				checkError1: false,
				checkError2: false,
				checkError3: false,
				checkError4: false,
				title0: '进行中',
				title1: '未开始',
				title2: '未开始',
				title3: '未开始',
				title4: '未开始',
				titleDir0: '',
				titleDir1: '',
				titleDir2: '',
				titleDir3: '',
				titleDir4: '',
				infraredList: [],
				openChoose: false,
				loading0: false,
				loading1: false,
				loading2: false,
				loading3: false,
				loading4: false,
				checkCurrent: 0,
				current: 0,
				ifShowBind: false,
				params: {
					randomCode: '',
					imeiCode: ''
				},
				typeList: [],
				model1: {
					containerInfo: {
						typeName: '',
						nums: '',
						typeCode: ''
					},
				},
				scanCabinetInfo: null,
				isBinded: false,
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onLoad() {
			let titleInfo = uni.getMenuButtonBoundingClientRect();
			this.titleTop = titleInfo.top;
			this.titleHeight = titleInfo.height;
			this.fontTop = this.titleTop - this.titleHeight / 2 + 5
			this.getTypeList();
		},
		computed: {
			isCheckLoading() {
				return this.loading0 || this.loading2 || this.loading3 || this.loading4
			},
			isCheckErr() {
				return this.checkError0 || this.checkError2 || this.checkError3 || this.checkError4
			},
			confirmText() {
				if (this.isCheckLoading || this.isCheckErr) {
					return '重新检测'
				} else if (!this.isCheckLoading && !this.isCheckErr) {
					return '绑定'
				}
			},
			cancelText() {
				if (this.isBinded && this.scanCabinetInfo.typeCode == 'wet-wipe-030-b') {
					return '开启补货门'
				} else {
					return '取消'
				}
			},
			chipTit() {
				if (this.isBinded) {
					return '【货柜已绑定】，是否继续扫描芯片码'
				} else {
					return '扫描成功, 请继续扫描芯片码'
				}
			},
		},
		methods: {
			//关闭货柜检测弹窗
			checkConfirm() {
				if (this.isCheckLoading) {
					uni.showToast({
						title: "检测中，请等待",
						icon: 'none',
						duration: 1000
					})
					return
				}
				this.openShow = false
				this.checkError0 = false
				this.checkError2 = false
				this.checkError3 = false
				this.checkError4 = false
				this.title0 = '进行中'
				this.title1 = '未开始'
				this.title2 = '未开始'
				this.title3 = '未开始'
				this.title4 = '未开始'
				this.checkCurrent = 0
				this.titleDir0 = '';
				this.titleDir1 = '';
				this.titleDir2 = '';
				this.titleDir3 = '';
				this.titleDir4 = '';
				this.loading0 = false;
				this.loading1 = false;
				this.loading2 = false;
				this.loading3 = false;
				this.loading4 = false;
				this.infraredList = []
			},
			handleBack() {
				uni.navigateBack({
					delta: 1
				})
			},
			popBind() {
				if (this.isCheckLoading) {
					uni.showToast({
						title: "检测中，请等待",
						icon: 'none',
						duration: 1000
					})
					return
				}
				if (this.isCheckErr) {
					this.testZero()
					// uni.showToast({
					// 	title: "检测异常, 请重试",
					// 	icon: 'none',
					// 	duration: 1000
					// })
					return
				}
				this.checkConfirm()
				this.handleConfirmBindCabnite()
			},
			chipCancel() {
				if (this.isBinded && this.scanCabinetInfo.typeCode == 'wet-wipe-030-b') {
					this.handleOpen('steping')
				}
				this.chipShow = false
			},
			chipConfirm() {
				this.ifShowBind = false
				this.chipShow = false
				this.handleConfirmScan()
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
					if (this.typeList.length < 1) {
						uni.showModal({
							title: '没有货柜类型可供选择',
							showCancel: false,
							success: function success() {
								uni.navigateBack({
									delta: 1
								})
							},
						})
						this.model1.containerInfo.typeName = ''
					}
				})
			},
			//货柜类型的选择事件
			typeSelect(e) {
				this.model1.containerInfo.typeName = e.name
				this.model1.containerInfo.typeCode = e.typeCode
				this.model1.containerInfo.nums = e.nums
				// this.closeSheet()
			},
			closeSheet() {
				if (this.model1.containerInfo.typeCode) {
					this.openChoose = false
					this.handleOpenCheck()
				} else {
					uni.showModal({
						title: '请选择货柜类型',
					})
				}
			},
			//扫机柜码
			async handleScanTest() {
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				var _that = this
				await meaningless()
				uni.scanCode({
					success: (res) => {
						if (res.result.indexOf('code=') > 0) {
							var position = res.result.indexOf('=')
							_that.params.randomCode = res.result.slice(position + 1).replace(/\s*/g, '')
							this.error0 = false
							getFacContainer(_that.params.randomCode).then(cb => {
								if (cb.data) {
									this.scanCabinetInfo = cb.data
									this.isBinded = true
								} else {
									this.isBinded = false
								}
								_that.current = 1;
								this.chipShow = true
							})
						} else {
							uni.showToast({
								title: "请扫描正确二维码",
								icon: 'none',
								position: 'center'
							})
							this.error0 = true
						}
						uni.hideLoading();
					},
					fail() {
						uni.hideLoading();
						uni.showToast({
							title: "取消扫码",
							icon: 'none',
							position: 'center',
							duration: 500
						})
					},
				});
			},
			//扫芯片码
			async handleConfirmScan() {
				var _that = this
				uni.showLoading({
					title: TIPS_OPTIONS.scan,
					mask: true,
				})
				await meaningless()
				uni.scanCode({
					success: (res) => {
						if (res.result) {
							console.log('res.result', res.result)
							var position = ''
							var chipImei = ''
							var chipSn = ''
							var position2 = ''
							let codeArr = []
							var fillImeiCode = res.result
							if (fillImeiCode.indexOf(';') > 0) {
								codeArr = fillImeiCode.split(";");
								if (codeArr.length == 2) {
									chipImei = codeArr[0]
									chipSn = codeArr[1]
								} else if (codeArr.length == 3) {
									chipImei = codeArr[0]
									chipSn = codeArr[1]
								}

							} else {
								position = fillImeiCode.indexOf(' ')
								chipSn = fillImeiCode.slice(0, position).replace(/\s*/g, '')
								chipImei = fillImeiCode.slice(position).replace(/\s*/g, '')
							}
							if (chipImei.length < 15) {
								return uni.showToast({
									title: "请扫描正确芯片码",
									icon: 'none',
									position: 'center'
								})
							}
							_that.params.imeiCode = chipImei
							_that.params.chipSn = chipSn
							_that.$http.post(
								`/gateway/device/bindCode`, {
									qrCode: _that.params.randomCode,
									imei: chipImei,
									sn: chipSn,
								}, {loading: true}
							).then(res => {
								if (res.code == 200) {
									_that.current = 2;
									this.error1 = false
									this.openChoose = true
									// uni.showToast({
									// 	title: res.msg,
									// 	icon: "success",
									// 	mask: true,
									// 	duration: 500
									// });
								} else {
									this.error1 = true
									uni.showToast({
										title: '请扫描正确的二维码',
										icon: 'none',
										mask: true,
										duration: 1000
									});
								}
							})
						} else {
							this.error1 = true
							uni.showToast({
								title: "请扫描正确的二维码",
								icon: 'none',
								position: 'center',
								duration: 300
							})
						}
					}
				});
			},
			openConfirm() {
				this.openShow = false
			},
			handleOpen(t) {
				uni.showLoading({
					title: '开柜中',
					mask: true
				});

				let imei = ''
				let typeCode = ''
				// 第二部
				if (t == 'steping') {
					imei = this.scanCabinetInfo.chipImei
					typeCode = this.scanCabinetInfo.typeCode
				} else {
					// 绑定后
					imei = this.params.imeiCode
					typeCode = this.model1.containerInfo.typeCode
				}

				onlineContainer({
					imei
				}).then(online => {
					// 等5秒 唤醒
					setTimeout(() => {

						openRestock(imei, typeCode).then(res => {
							if (res.code == 200) {
								uni.showToast({
									title: '已执行',
									icon: "success",
									mask: true,
									duration: 1500
								});
							} else {
								uni.showToast({
									title: res.msg,
									icon: "none",
									mask: true,
									duration: 1500
								});
							}
						})
					}, 5000)
				})

			},
			handleOpenChooseType() {
				this.openChoose = true
			},
			handleOpenCheck() {
				this.openShow = true
				this.loading0 = true
				var _that = this
				this.checkCurrent = 0
				_that.checkError0 = false
				_that.checkError1 = false
				_that.checkError2 = false
				_that.checkError3 = false
				_that.checkError4 = false
				_that.throttle(_that.testZero(), 2000)
			},
			//节流函数
			throttle(func, wait) {
				let lastCallTime = 0;
				return function() {
					const context = this;
					const args = arguments;
					const now = Date.now();
					if (now - lastCallTime > wait) {
						func.apply(context, args);
						lastCallTime = now;
					}
				};
			},
			//第一步检测信号
			testZero() {
				let _that = this
				_that.loading0 = true
				_that.titleDir0 = ''
				getRssi(_that.params.imeiCode, _that.model1.containerInfo.typeCode).then(res => {
					_that.checkCurrent = 1
					_that.loading0 = false
					_that.title1 = '进行中'
					_that.rssi = res.data ? res.data : 0
					if (res.data > 2) {
						_that.title0 = '有天线，信号强度'
						_that.checkError0 = false
						_that.throttle(_that.testOne(), 2000)
					} else {
						_that.title0 = '无天线，信号强度'
						_that.checkError0 = true
					}
				}).catch(err => {
					_that.checkCurrent = 1
					_that.checkError0 = true
					_that.title0 = '检测失败'
					_that.loading0 = false
					_that.rssi = 0
					_that.titleDir0 = err.msg ? err.msg : '检测失败'
					_that.testFive()
				})
			},
			formatArrayToObjects(arr) {
				// 定义序号符号数组
				const ordinalSymbols = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
				return arr.map((num, index) => {
					// 获取序号符号
					const symbol = ordinalSymbols[index] || `(${index + 1})`;
					// 格式化文本
					const text = `${symbol}${num}mm`;
					return {
						num: num,
						text: text
					};
				});
			},
			//第2步检测红外
			testOne() {
				let _that = this
				_that.testTwo()
				_that.checkCurrent = 2
				_that.loading1 = false
				_that.title1 = '已完成'
				_that.title2 = '进行中'
				_that.checkError1 = false

				// _that.infraredList = []
				// _that.$http.get(
				// 	`/gateway/device/topInfraredTest?imei=${_that.params.imeiCode}&typeCode=${_that.model1.containerInfo.typeCode}`
				// ).then(res => {
				// 	_that.checkCurrent = 1
				// 	_that.loading1 = false
				// 	_that.title1 = '已完成'
				// 	_that.title2 = '进行中'
				// 	_that.infraredList = res.data || []
				// 	let ififr = false
				// 	for (let element of _that.infraredList) {
				// 		if (element <= -3 || element >= 3) {
				// 			ififr = true;
				// 		}
				// 	}
				// 	_that.infraredList = _that.formatArrayToObjects(_that.infraredList)
				// 	_that.throttle(_that.testTwo(), 2000)
				// 	if (res.code == 200 && !ififr) {
				// 		_that.checkError1 = false
				// 	} else if (res.code == 200 && ififr) {
				// 		_that.title1 = '红外异常'
				// 		_that.checkError1 = true
				// 	} else {
				// 		_that.titleDir1 = res.msg
				// 		_that.checkError1 = true
				// 	}
				// }).catch(err => {
				// 	_that.checkCurrent = 2
				// 	_that.titleDir1 = err.msg
				// 	_that.checkError1 = true
				// 	_that.title1 = '检测失败'
				// 	_that.loading1 = false
				// 	_that.testFive()
				// })
			},
			//第3步检测
			testTwo() {
				let _that = this
				try {
					_that.loading2 = true
					_that.$http.get(
						`/gateway/device/restockTest?imei=${_that.params.imeiCode}&typeCode=${_that.model1.containerInfo.typeCode}`
					).then(res => {
						_that.checkCurrent = 3
						_that.title2 = '已完成'
						_that.loading2 = false
						if (res.code == 200) {
							_that.titleDir2 = '补货仓正常'
							_that.checkError2 = false
						} else {
							_that.titleDir2 = res.msg
							_that.checkError2 = true
						}
						_that.throttle(_that.testThree(), 2000)
					}).catch(err => {
						_that.checkCurrent = 3
						_that.title2 = '已完成'
						_that.titleDir2 = err.msg
						_that.checkError2 = true
						_that.loading2 = false
						_that.testFive()
					})
				} catch (e) {
					_that.checkCurrent = 3
					_that.title2 = '已完成'
					_that.titleDir2 = err.msg
					_that.checkError2 = true
					_that.loading2 = false
					_that.testFive()
				}
				
			},
			//第4步检测
			testThree() {
				let _that = this
				this.loading3 = true
				_that.title3 = '进行中'
				_that.$http.get(
					`/gateway/device/shippingTest/?imei=${_that.params.imeiCode}&typeCode=${_that.model1.containerInfo.typeCode}`
				).then(res => {
					_that.title3 = '已完成'
					_that.checkCurrent = 5
					this.loading3 = false
					if (res.code == 200) {
						_that.titleDir3 = '出货仓正常'
						_that.checkError3 = false
						_that.titleDir4 = '测试结果正常'
						_that.ifShowBind = true
						_that.checkError4 = false
					} else {
						_that.titleDir3 = res.msg
						_that.checkError3 = true
						_that.testFive()
					}
					_that.title4 = '已完成'
				}).catch(err => {
					_that.testFive()
					_that.title3 = '已完成'
					_that.checkCurrent = 5
					_that.titleDir3 = err.msg || '未知异常'
					_that.checkError3 = true
					this.loading3 = false
				})
				
			},
			//第5步检测
			testFive() {
				//展示检测结果
				if (this.checkError0 || this.checkError1 || this.checkError2 || this.checkError3) {
					this.checkCurrent = 5
					this.checkError4 = true
					this.title4 = '检测中断'
					this.titleDir4 = '测试结果异常'
				}
			},
			//确认绑定，创建货柜
			handleConfirmBindCabnite() {
				uni.showLoading({
					title: '绑定中',
					mask: true
				});
				var _that = this
				if (_that.params.imeiCode && _that.params.randomCode) {
					_that.$http.post(
						`/gateway/device/createCabinet`, {
							qrCode: _that.params.randomCode,
							typeCode: _that.model1.containerInfo.typeCode,
						}
					).then(res => {
						_that.current = 3;
						uni.hideLoading()
						uni.showToast({
							title: res.msg,
							icon: "success",
							mask: true,
							duration: 1500
						});
						_that.error3 = false
					}).catch(err => {
						uni.hideLoading()
						_that.current = 3;
						_that.bindResults = err.msg
						_that.error3 = true
						// uni.showToast({
						// 	title: '请重新测试扫码绑定',
						// 	icon: 'none',
						// 	mask: true,
						// 	duration: 1000
						// });
					})
				} else {
					uni.hideLoading()
					_that.error3 = true
					uni.showToast({
						title: '请重新测试扫码绑定',
						icon: 'none',
						mask: true,
						duration: 1000
					});
				}
			},
			handleReset() {
				uni.showToast({
					title: '已重置',
					icon: "success",
					mask: false,
					duration: 1500
				});
				this.current = 0;
				this.error0 = false;
				this.model1.containerInfo.typeCode = '';
				this.error1 = false;
				this.error2 = false;
				this.error3 = false;
				this.params.randomCode = '';
				this.params.imeiCode = '';
				// 重新开启扫码
				this.handleScanTest()
			},
		},
	}
</script>

<style lang="scss" scoped>
	.page {
		display: flex;
		flex-direction: column;
		align-items: center;
		background-color: #FFFFFF;

		.top-step {
			::v-deep .u-steps-item__wrapper {
				background: #fff5ee !important;
			}
		}

		.dot {
			width: 18rpx;
			height: 18rpx;
			border-radius: 50%;
			background-color: #999999;
		}

		.riss-box {
			width: 36rpx;
			height: 36rpx;
			padding: 0 20rpx 0 0;
		}

		.title-text {
			font-size: 40rpx;
			font-weight: 600;
			line-height: 32rpx;
			text-align: center;
			color: #333333;
			margin: 20rpx 0;
		}

		.shape-box {
			z-index: 10;
			width: 240rpx;
			height: 50rpx;
			padding: 10rpx 20rpx;
			position: absolute;
			top: 190px;
			right: 40rpx;
			background-color: #fff;
			border: solid #cfcfcf 1px;
			border-radius: 10rpx;

			::v-deep .u-form-item__body__right__message {
				margin-left: 0rpx !important;
			}

			::v-deep .u-form-item__body {
				padding: 0rpx !important;
			}
		}

		.header-box {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			position: sticky;
			top: 0rpx;
			z-index: 10000;

			.title-container {
				position: relative;
				z-index: 10;
				color: #333333;
				font-family: PingFangSC;
				font-size: 36rpx;
				margin-left: 24rpx;
				font-size: 600;
			}

			.top-left {
				position: absolute;
				left: 30rpx;
				width: 80rpx;
				height: 30rpx;

				image {
					width: 18rpx;
					height: 30rpx;
				}
			}
		}

		::v-deep .u-icon__icon {
			font-size: 32rpx !important;
		}

		::v-deep.u-text__value--main {
			color: #303133;
			font-size: 12px !important;
			margin-top: 10rpx !important;
		}

		::v-deep .u-text__value--tips {
			font-size: 12px !important;
		}


		::v-deep .u-text__value--content {
			font-size: 12px !important;
			margin-top: 10rpx !important;
		}

		::v-deep .steps-item {
			align-items: baseline;

			.u-steps-item__wrapper__circle {
				width: 60rpx !important;
				height: 60rpx !important;
			}

			.u-steps-item__wrapper__circle__text {
				font-size: 30rpx !important;
			}
		}

		.scan-btn {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 40rpx);
			height: 48px;
			background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 32rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #FFFFFF;
			line-height: 32rpx;
		}

		.desc-font {
			color: #909193;
			font-size: 12px;
			width: 460rpx;
			text-align: left;
		}

		.flex-title {
			width: 60%;
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			align-items: start;
		}

		.flex-center {
			display: flex;
			align-items: center;
			width: 480rpx;
		}

		.title-font {
			color: #333333;
			font-size: 28rpx;
			font-weight: 600;
			min-width: 115rpx;
			margin-right: 16rpx;
		}

		.title-dir-font {
			color: #0075FF;
			font-size: 22rpx;
			text-align: left;
		}

		.desc-loading {
			margin: 0 16rpx 0 0;
		}

		.scan-btn-reset {
			display: flex;
			flex-direction: row;
			align-items: center;
			width: calc(100% - 40rpx);
			height: 81rpx;
			border-radius: 108rpx 108rpx 108rpx 108rpx;
			justify-content: center;
			font-size: 32rpx;
			font-family: PingFang SC;
			font-weight: 400;
			color: #333333;
			line-height: 32rpx;
			margin-top: 20rpx;
		}

		.popModel-box {
			width: 100vw;
			display: flex;
			align-items: center;
			font-size: 28rpx;
			font-weight: 400;
		}

		.popModel {
			width: 80vw;
			display: flex;
			flex-wrap: wrap;
			justify-content: center;
			margin-top: -40rpx;
			margin-bottom: 30rpx;

			::v-deep .u-button--square {
				border-radius: 20px;
				width: 60px;
				font-size: 32rpx;
				height: 48px;
				margin: 10px 7px;
				background: linear-gradient(270deg, #0075ff 0%, #009dff 100%);
				color: #FFFFFF !important;
				white-space: nowrap;
			}
		}
	}
</style>