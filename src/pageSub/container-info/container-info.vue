<template>
	<view class="page">
		<view class="current-box">
			<view class="top-card">
				<view class="top-top">
					<view class="left-box">
						<view class="line-1" @click="isAuth && (showEdit = true)">
							<view style="margin-bottom: 10rpx;">{{ containerName || '-' }}</view>
							<image style="margin-bottom: 10rpx;" v-if='isAuth' src="../../static/employee/pencil-square-icon.png"></image>
							<view class="online_show">
								<view v-if="typeName" class='type-box'>{{typeName}}</view>
								<view v-if="online" class="online">
									<image src="../../static/img/online.svg" mode="widthFix"></image>
									在线
								</view>
								<view v-else class="online off">
									<image src="../../static/img/offline.svg" mode="widthFix"></image>
									离线
								</view>
							</view>
							
						</view>
						<view class="line-2" @click="onCopy(chipImei)">
							IMEI：{{ chipImei || '-' }}
							<image src="../../static/img/copy.svg" mode="widthFix"
								style="width: 28rpx;padding-left: 10rpx;" />
						</view>
					</view>
					<view class="right-box" style="position: relative;">
						<!-- <view class="show-time" v-if='showOff'>
							<image src='../../static/employee/clock-icon.png'></image><text>最后在线时间：{{showOff}}</text>
						</view> -->
						<!-- 柜子头像 -->
						<image :src="DiglogIcon.container">
						</image>
						<view class="rssi">
							<Rssi :rssi="online ? containerObj.rssi : 0" />
						</view>
						<view :class="['repairStatus', { 'repair' : containerObj.repairStatus }]">
							{{ containerObj.repairStatus ? '维修中' : '运营中' }}
						</view>
					</view>
				</view>
				<view class="top-center">
					<view class='line' style="padding-bottom: 10rpx;">
						<image src="../../static/employee/globe-alt.png"></image>
						<text style="width: calc(100% - 42rpx);">网点：{{ containerObj.siteName || '-' }}</text>
					</view>
					<view class='line' style="padding-bottom: 10rpx;">
						<image src="../../static/desk/desk-dw.svg"></image>
						<text style="width: calc(100% - 42rpx);">点位：{{ containerObj.locationName || '-' }}</text>
					</view>
					<view class='line'>
						<image src='../../static/img/map-icon.png'></image>
						<text
							style="width: calc(100% - 42rpx);white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">地址：{{ containerObj.locationAddress||' '}}
						</text>
					</view>
				</view>
				<view class="if-online">
					<view class='item-box' :style="{'background-color': online ? '#edf5ff':'#fff2e8'}">
						<view class='item item-left'>
							<image
								:src="online ? '../../static/employee/ele-def-icon.png' : '../../static/employee/ele-act-icon.png'">
							</image>
							<text
								:style="{'color': online ? '#029E7F' : '#FF6A00'}">{{ online ? '在线':'离线' }}：{{showTime}}</text>
						</view>
						<view class='item' v-if='battleStatus==1&&typeCode=="wet-wipe-030-b"'>
							<image src='../../static/employee/che-blu-icon.png'></image>
							<text style='color: #0075FF;'>足电：{{showVoltTime}}</text>
						</view>
						<view class='item' v-if='battleStatus==0 &&typeCode=="wet-wipe-030-b"'>
							<image src='../../static/employee/che-act-icon.png'></image>
							<text>低电：{{showVoltTime}}</text>
						</view>
					</view>
					<image src='../../static/employee/ele-bg.png' class='bg' />
				</view>
				
			</view>
		</view>
		<view class='cabinet-bg'>
			<view class="re-goods">
				<view class="top-bottom" v-if='typeCode=="wet-wipe-030-b"'>
					<view class="lable">
						<view>剩余电量</view>
						<!-- <view class="right">电压{{volt||'-'}}V</view> -->
					</view>
					<view class="line-2">
						<image class="line-2-img" src="../../static/img/eng-icon.png" mode="widthFix" />
						<u-line-progress :percentage="containerObj.coulomb.replace(/%/g, '')" inactiveColor="#F4EEEA">
							<view class="p-slot">{{ containerObj.coulomb.replace(/%/g, '') }} <text>%</text></view>
						</u-line-progress>
					</view>
				</view>
				<view v-if="isAuth" class="line-1">
					<view class="item" style="padding-right: 8%;">
						<view class="top">{{productQuantity||0}} <text
								style="font-size: 28rpx;font-weight: bold;margin-left: 6rpx;"> / {{ceilingQuantity||0}}</text></view>
						<view class="bottom">商品数量</view>
					</view>
					<view style="width: 1px;background-color: #c2c2c2;height: 72rpx;"></view>
					<view class="item" style="padding-left: 8%;">
						<view class="top"><text>{{ emptyQuantity || 0}}</text></view>
						<view class="bottom">可补商品</view>
					</view>
				</view>
				
				<view v-if="isAuth && isScan">
					<view class='line-2 play' v-if='containerObj.typeCode == "wet-wipe-030-b"'>
						<view class="item" @click="handleOut">
							<view class="c">
								<image class="top" src="../../static/img/open-icon.svg" />
							</view>
							<view class="bottom">开启购物门</view>
						</view>
						<view class="item" @click="handleOpen">
							<view class="c">
								<image class="top" src="../../static/img/open-r-icon.svg" />
							</view>
							<view class="bottom">开启补货门</view>
						</view>
						<view class="item" @click="freshBox">
							<view class="c">
								<image class="top" src="../../static/img/refresh-icon.svg" />
							</view>
							<view class="bottom">刷新货柜</view>
						</view>
					</view>
				</view>
			</view>
			<view class="notice" v-if="isAuth">
				<u-notice-bar bgColor='#f8f6f7' color='#FF6A00' text="温馨提示：开启货柜后；请在商品投放后关闭柜门，以免补货失败！"
					fontSize="22rpx"></u-notice-bar>
			</view>
			<view class="cabient-card">
				<view class="card-item" v-for="(item,index) in containerCells" :key="item.ordinal">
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
						<view class="flex-center" style="justify-content: space-between;width: calc(100vw - 276rpx);">
							<view>
								<view class="line name">商品：{{item.productName || ''}}</view>
								<view class="line channel">
									<!-- <image src="../../static/img/passage.png" mode="widthFix"></image> -->
									通道 {{ item.ordinal }}
								</view>
								<view class="line">售价：￥{{item.now_price || ''}}
									<text v-if="Number(item.now_price) < Number(item.old_price)"
										style="font-size: 24rpx;color: #999999;text-decoration: line-through;">￥{{item.old_price||' '}}</text>
								</view>
							</view>
							<view class='right-button' v-if='typeCode=="hygiene-060"&&isScan && isAuth'>
								<view class="right">
									<view class="button3" @click="openCell(item.ordinal)">
										<view class="button4">
											<view>取货</view>
										</view>
									</view>
								</view>
							</view>
						</view>
						<view style="justify-content: space-between; display: flex;width: calc(100vw - 276rpx);">
							<view class="flex-center">
								<view class="line" v-if="item.productQuantity == 0">
									无货时长：<text style="color:#ff6a00">{{item.showLackTime || '-'}}</text>
								</view>
								<view class="line" v-else-if="item.productQuantity < item.ceilingQuantity">
									缺货时长：<text style="color:#ff6a00">{{item.showLackTime || '-'}}</text>
								</view>
								<view class="line" v-else>
									满货时长：<text style="color:#ff6a00">{{item.showLackTime || '-'}}</text>
								</view>
							</view>
							<!-- <view class="line" style="padding-right: 10rpx;">
								数量：<text style="color:#ff6a00">{{ item.productQuantity || 0 }} /
									{{ item.ceilingQuantity || 0}}</text>
							</view> -->
						</view>
					</view>
				</view>
			</view>
		</view>
		<view v-if="isAuth" class="bottom-btn">
			<view v-if="agentOrSite" class="btn-orange" style="background: #f8e8dc;" @click="showRecord = true">
				<view style="color:#FF6A00;">查看记录</view>
			</view>
			<view v-if="!(isStaff && !isScan)" :class="['btn-orange', { 'box': !agentOrSite }]"
				@click="showPlay = true">
				<view>操 作</view>
			</view>
			<view v-if="isStaff && !isScan" :class="['btn-orange', { 'box': !agentOrSite }]" @click="showPlay = true">
				<view>操 作</view>
			</view>
		</view>
		<u-modal :show="showCargoInfo" my_class="my-modal" ref="uModal" confirmColor="#FF6A00" showCancelButton
			mode="center" @confirm="handleCarConfirm" @cancel="handleCarCancel" @close="model1.cargoInfo.fill = false">
			<view class="pop-content">
				<image :src="DiglogIcon.submit" mode="widthFix">
				</image>
				<view class="title-text">确认补货</view>
				<view>
					<u--form labelPosition="left" :model="model1" :rules="rules" ref="uForm" border="none">
						<u-form-item labelWidth='180' label="本次补货数量" prop="cargoInfo.cargoNums">
							<view class="flex">
								<u-input ref="numsInput" v-model="model1.cargoInfo.cargoNums" color='#333333'
									type="number" border="surround" style="width: 150px;"
									:disabled='model1.cargoInfo.fill'></u-input>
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
						<!-- <u-form-item labelWidth='180' label="是否更换电池" prop="cargoInfo.changeVolt">
							<u-radio-group iconSize='32' v-model="model1.cargoInfo.changeVolt" placement="row"
								@change="groupChange">
								<u-radio iconColor='#ff6a00' activeColor='#ff6a00' :customStyle="{marginBottom: '8px'}"
									v-for="(item, index) in radiolist" :key="index" :label="item.name" :name="item.id">
								</u-radio>
							</u-radio-group>
						</u-form-item> -->
					</u--form>
				</view>
			</view>
		</u-modal>
		<u-modal :show="showEdit" my_class="my-modal refund-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handUpdate" @cancel="cancelEdit">
			<view class="pop-content">
				<image class="top-icon" :src="DiglogIcon.d_edit" mode="widthFix"></image>
				<view class="content-txt">修改名称</view>
				<view class="refund-form">
					<text>货柜名称</text>
					<u-input placeholder="请输入" v-model.trim="new_name" clearable border="bottom" :maxlength="15" />
				</view>
			</view>
		</u-modal>
		<u-modal :show="showOpenCabinetFull" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handleOpenCabinetFull" @cancel="handleCancel">
			<view class="pop-content">
				<image :src="DiglogIcon.d_warn" mode="widthFix">
				</image>
				<view style="margin: 20rpx 0 20rpx 0;font-size: 40rpx;font-weight: 500;">系统提示</view>
				<view class="content-txt normal">确定是否将货柜中商品全部取出？</view>
			</view>
		</u-modal>
		<u-modal :show="showOpenCabinetOne" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="handleOpenCabinetOne" @cancel="handleCancel">
			<view class="pop-content">
				<image :src="DiglogIcon.d_warn" mode="widthFix">
				</image>
				<view class="content-txt normal">确定是否打开 {{ openIndex }} 号通道？</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="content-txt">是否解绑货柜</view>
			</view>
		</u-modal>
		<i-loading ref="iLoading" />
		<u-action-sheet :show="showRecord" title=" " @close="showRecord = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
					<view class="my-sheet-item" @click="toRecord('sm')">售卖记录</view>
					<view class="my-sheet-item" @click="toRecord('bh')">补货记录</view>
					<view class="my-sheet-item" @click="toRecord('qh')">取货记录</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
		<u-action-sheet :show="showPlay" title=" " @close="showPlay = false">
			<slot>
				<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
					<view v-if="isScan" class="my-sheet-item" @click="playHand('allOut')">全部取出</view>
					<view class="my-sheet-item" @click="playHand('edit')">编辑货柜</view>
					<view class="my-sheet-item" @click="playHand('updatePro')">更新商品</view>
					<view class="my-sheet-item" @click="playHand('replace')">更换二维码</view>
					<view v-if="agentOrSite" class="my-sheet-item" @click="playHand('unbind')">解绑</view>
				</scroll-view>
			</slot>
		</u-action-sheet>
	</view>
</template>

<script>
	import {
		http
	} from '@/common/service/service.js'
	import {
		scanCode,
		openCabinet,
		takeOutAllProduct,
		takeOutOneProduct,
		freeCabnite,
		scanViewContainer,
		openShoppingDoor,
		replenishmentCompleted
	} from '@/api/scan';
	import {
		appUpdateContainer,
		listContainer
	} from '@/api/commonApi.js'
	import {
		getTimeDifference
	} from "@/common/util/vue-py.js"

	import MescrollMixin from "@/components/mescroll-uni/mescroll-mixins.js";
	import configService from '@/common/service/config.service.js';
	import Rssi from '@/components/Rssi/rssi.vue';
	import {
		DIALOG_TOP_ICON
	} from "@/common/util/constants"

	export default {
		mixins: [MescrollMixin],
		options: {
			styleIsolation: 'shared', // 解除样式隔离
		},
		components: {
			Rssi
		},
		data() {
			return {
				typeName: '',
				typeList: [],
				containerId: '',
				containerName: '',
				typeCode: '',
				showOff: '',
				volt: '',
				ceilingQuantity: 0,
				productQuantity: 0,
				emptyQuantity: 0,
				containerCells: [],
				isAuth: false,
				showEdit: false,
				isScan: false,
				showOpenCabinetFull: false,
				showOpenCabinetOne: false,
				showRecord: false,
				showPlay: false,
				showCargoInfo: false, //单通道补货确认
				ifshowDel: false,
				new_name: '',
				code: '',
				chipImei: '',
				openIndex: '',
				showTime: '',
				showVoltTime: '',
				battleStatus: '',
				online: false,
				containerObj: null,
				query_id: '',
				query_code: '',
				prevPage: '',
				radiolist: [{
					name: '是',
					id: 1
				}, {
					name: '否',
					id: 0
				}],
				model1: {
					cargoInfo: {
						cargoNums: '',
						productNums: '',
						// changeVolt: 0,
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
			};
		},
		onLoad(options) {
			let pages = getCurrentPages();
			this.prevPage = pages[pages.length - 2];


			let _query = options
			if (_query.query) {
				_query = _query.query
			}
			const {
				isScan,
				containerId,
				qrCode,
			} = _query
			if (isScan == 'y') {
				this.isScan = true
			} else {
				this.isScan = false
			}
			this.query_id = containerId
			this.query_code = qrCode

		},
		onShow() {
			http.get('/gateway/container/containerType/list').then(res => {
				const rows = res.data
				this.typeList = rows.map(item => {
					return {
						name: item.typeName,
						typeCode: item.typeCode,
						nums: item.nums,
					}
				})
				if (!this.isScan) {
					scanViewContainer(this.query_id).then(res => {
						const _container = res.data
						_container.accreditStatus = 1
						this.containerObj = _container
						this.initInfo(_container, true)
						if (this.prevPage.route == 'pageSub/my-container/my-container') {
							listContainer({
								containerId: this.containerId
							}).then(res1 => {
								this.prevPage.$vm.pList.forEach((item, index) => {
									if (item.containerId == this.containerId) {
										this.prevPage.$vm.pList.splice(index, 1, res1.data[
											0]);
									}
								});
							})
						}
					})
				} else {
					if (this.query_code) {
						scanViewContainer(this.query_code).then(res => {
							const _container = res.data
							this.initInfo(_container)
							this.containerObj = _container
						})
					}
				}
			})
		},
		computed: {
			agentOrSite() {
				const roleType = uni.getStorageSync('loginRole')
				return roleType == 'agent' || roleType == 'site'
			},
			isStaff() {
				const roleType = uni.getStorageSync('loginRole')
				return roleType == 'staff'
			},
			inProductNums() {
				return this.productQuantity * 1 + this.model1.cargoInfo.cargoNums * 1
			},
		},
		methods: {
			freshBox() {
				scanViewContainer(this.query_code).then(res => {
					const _container = res.data
					this.initInfo(_container)
					this.containerObj = _container
					uni.showToast({
						title: '刷新成功',
						icon: "success",
						mask: true,
						duration: 1500
					});
				})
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
			groupChange(e) {
				// this.model1.cargoInfo.changeVolt = e
			},
			toRecord(type) {
				const containerId = this.containerObj.containerId
				uni.navigateTo({
					url: `commonSub/container-play/record-list?containerId=${containerId}&recordTy=${type}`
				})
				this.showRecord = false
			},
			toSetTemp() {
				const obj = this.containerObj
				uni.navigateTo({
					url: `commonSub/container-play/changeTemp?containerObj=${encodeURIComponent(JSON.stringify(obj))}`
				})
			},
			//补货取消
			handleCarCancel() {
				this.model1.cargoInfo = {
					cargoNums: '',
					productNums: 0,
					// changeVolt: 0,
					fill: false,
				}
				this.$refs.uForm.clearValidate()
				this.showCargoInfo = false
			},
			//完成补货确认
			handleCarConfirm() {
				this.$refs.uForm.validate().then(res => {
					var params = {}
					var relList = [{
						productNums: this.inProductNums,
						cargoNums: this.model1.cargoInfo.cargoNums,
						ordinal: 1,
						productId: this.containerCells[0]?.productId,
						fill: this.model1.cargoInfo.fill
					}]
					params.qrcode = this.code
					params.dtoList = relList
					// params.changeVolt = this.model1.cargoInfo.changeVolt
					replenishmentCompleted(params).then((res) => {
						uni.showToast({
							title: res.msg,
							icon: "success",
							mask: true,
							duration: 1500
						});
						this.handleCarCancel()
						setTimeout(() => {
							this.freshInfo()
						}, 1000)
					})
				}).catch(error => {
					uni.$u.toast('请正确填写补货信息')
				})
			},
			toggleFullCheck() {
				this.model1.cargoInfo.fill = !this.model1.cargoInfo.fill
				if (this.model1.cargoInfo.fill) {
					this.model1.cargoInfo.cargoNums = this.emptyQuantity
					this.$refs.uForm.validateField('cargoInfo.cargoNums')
				} else {
					this.model1.cargoInfo.cargoNums = ''
				}
			},
			playHand(type) {
				switch (type) {
					case 'replace':
						// const obj = this.containerObj
						uni.redirectTo({
							url: `commonSub/replace-code/replace-code?code=${this.query_code}`
						})
						// this.toRestock()
						break;
					case 'allOut':
						if (!this.online) {
							return this.$tip.alert('离线状态，请稍后再试');
						}
						this.showOpenCabinetFull = true
						break;
					case 'edit':
						this.toPlay('container-edit')
						break
					case 'updatePro':
						this.toSetTemp()
						break
					case 'unbind':
						this.ifshowDel = true
						break
				}
				this.showPlay = false
			},
			viewImg(imgs) {
				uni.previewImage({
					urls: imgs
				})
			},
			toPlay(url) {
				const obj = this.containerObj
				uni.navigateTo({
					url: `commonSub/container-play/${url}?containerId=${obj.containerId}`
				})
			},
			//刷新货柜信息
			freshInfo() {
				scanViewContainer(this.query_id || this.query_code).then(res => {
					const _container = res.data
					_container.accreditStatus = 1
					this.initInfo(_container)
				})
			},
			//弹窗的取消
			handleCancel() {
				this.showOpenCabinetFull = false
				this.showOpenCabinetOne = false
			},
			//打开购物门
			handleOut() {
				if (!this.online) {
					return this.$tip.alert('离线状态，请稍后再试');
				}
				this.$refs.iLoading.iShow({
					title: '开柜中'
				})
				openShoppingDoor(this.code).then(res => {
					this.$refs.iLoading.iHide()
				}).catch((err) => {
					this.$refs.iLoading.iHide()
					// uni.$u.toast(err.msg)
				})
			},
			//开补货门
			async handleOpen() {
				if (!this.online) {
					return this.$tip.alert('离线状态，请稍后再试');
				}
				this.$refs.iLoading.iShow({
					title: '开柜中'
				})
				try {
					const res = await openCabinet(this.code, [1]);
					if (res.code == 200) {
						this.$refs.iLoading.iHide()
						this.showCargoInfo = true
						this.$nextTick(() => {
							this.$refs.uForm.setRules(this.rules)
						})
					} else {
						this.$refs.iLoading.iHide()
						uni.showToast({
							title: res.msg,
							icon: "none",
							mask: true,
							duration: 1500
						});
					}
				} catch (e) {
					this.$refs.iLoading.iHide()
				}

			},
			handleOpenCabinetFull() {
				this.handleCancel()
				this.$refs.iLoading.iShow({
					title: '开柜中'
				})
				takeOutAllProduct(this.containerId).then(res => {
					if (res.code == 200) {
						this.$refs.iLoading.iHide()
						this.containerCells.forEach((item, index) => {
							item.status = 0
						})
						this.freshInfo()
						uni.showToast({
							title: '取出成功',
							icon: 'success',
							duration: 1000
						});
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
			handleOpenCabinetOne() {
				takeOutOneProduct(this.containerId, this.openIndex).then(res => {
					uni.showToast({
						title: '取出成功',
						icon: 'none',
						mask: false,
						duration: 1000
					});
					this.freshInfo()
					this.containerCells.forEach((item, index) => {
						if (item.ordinal == this.openIndex) {
							item.status = 0
						}
					})
					this.handleCancel()
				})
			},
			openCell(ordinals) {
				this.openIndex = ordinals
				this.showOpenCabinetOne = true
			},
			handUpdate() {
				if (!this.new_name) {
					uni.showToast({
						title: '名称不能为空',
						icon: 'none',
						mask: false,
						duration: 1000
					});
					return
				}
				const _containerInfo = {
					containerId: this.containerId,
					containerName: this.new_name,
				}
				appUpdateContainer(_containerInfo).then(res => {
					this.containerName = this.new_name
					if (this.prevPage.route == 'pageSub/my-container/my-container') {
						listContainer({
							containerId: this.containerId
						}).then(res1 => {
							this.prevPage.$vm.pList.forEach((item, index) => {
								if (item.containerId == this.containerId) {
									item.containerName = res1?.data[0]?.containerName
								}
							});
						})
					}

					uni.showToast({
						title: '修改成功',
						icon: 'none',
						mask: false,
						duration: 1000
					});
					this.showEdit = false
				}).catch(err => {
					this.showEdit = false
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
			cancelEdit() {
				this.showEdit = false
				this.new_name = this.containerName
			},
			findNameById(arr, id) {
				for (let i = 0; i < arr.length; i++) {
					if (arr[i].typeCode === id) {
						return arr[i].name;
					}
				}
				return '123'; // 如果没有找到，返回null
			},
			async initInfo(containerInfo) {
				if (containerInfo) {
					let _containerInfo = ''
					_containerInfo = containerInfo
					const {
						cells,
						qrCode,
						containerId,
						containerName,
						typeCode,
						productQuantity,
						ceilingQuantity,
						accreditStatus, // 是否有权限
						onlineStatus,
						volt,
						battleStatus,
						chipImei,
						emptyQuantity,
						typeName
					} = _containerInfo
					this.typeCode = typeCode || [];
					this.chipImei = chipImei;
					this.battleStatus = battleStatus;
					this.productQuantity = productQuantity;
					this.ceilingQuantity = ceilingQuantity;
					this.emptyQuantity = emptyQuantity;
					this.containerId = containerId
					this.containerName = containerName
					this.code = qrCode
					this.query_code = qrCode
					this.new_name = containerName
					this.isAuth = !!accreditStatus
					this.online = !!onlineStatus
					this.volt = volt
					this.typeName = typeName
					this.showOff = (this.online ? '' : _containerInfo.offlineTime)
					const tiff = (this.online ? _containerInfo.onlineTime : _containerInfo.offlineTime)
					if (tiff) {
						this.showTime = getTimeDifference(tiff)
					} else {
						this.showTime = '-'
					}
					if (_containerInfo.updateBattleTime) {
						this.showVoltTime = getTimeDifference(_containerInfo.updateBattleTime)
					} else {
						this.showVoltTime = '-'
					}
					if (!this.isAuth) {
						uni.hideLoading()
						return
					}
					this.containerCells = cells
					let _imgArr = []
					// this.containerCells.forEach(item => {
					// 	if (item.albumPics) {
					// 		_imgArr = item.albumPics.split(',')
					// 		item.albumPics = _imgArr.map(img => {
					// 			return configService.apiUrl + '/prod-api' + img
					// 		})
					// 	}
					// })
					this.containerCells = cells.map((item) => {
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
							productId: item.productId,
							num: item.unitAmount,
							ifSold: !item.status,
							ifOpen: !item.unlock,
							productName: item.productName,
							old_price: item.price,
							now_price: item.discountPrice,
							imgSrc: configService.apiUrl + '/prod-api' + item.albumPics[0],
							ordinal: item.ordinal,
							showLackTime: item.showLackTime,
							ceilingQuantity: item.ceilingQuantity,
							productQuantity: item.productQuantity
						}
					})
					uni.hideLoading()
				}
			},
			upCallback(page) {
				this.totalSize = this.containerCells.length;
				let pageSize = page.size;
				this.mescroll.endBySize(pageSize, this.totalSize);
			}
		},
	}
</script>

<style lang="scss" scoped>
	::v-deep {
		.u-action-sheet__header {
			display: none !important;
		}

		.my-sheet-item {
			height: 120rpx;
			line-height: 120rpx;
		}
	}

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

		.u-form-item__body__left__content__label {
			font-size: 26rpx !important;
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

	.title-text {
		font-size: 40rpx;
		font-weight: 600;
		text-align: center;
		color: #333333;
		margin: 20rpx 0 40rpx 0;
	}

	.page {
		.notice {
			position: relative;
			z-index: 10;

			::v-deep .u-icon__icon {
				font-size: 32rpx !important;
			}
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
			color: #999999;
			font-size: 24rpx;
		}

		.flex-center {
			display: flex;
			align-items: center;
		}

		.if-online {
			width: calc(100vw - 40rpx);
			background-color: #fff2e8;
			height: 70rpx;
			position: relative;

			.bg {
				width: 90%;
				height: 70rpx;
				display: block;
			}

			.item-box {
				position: absolute;
				display: flex;
				width: calc(100vw - 80rpx);
				align-items: center;
				padding: 0 20rpx;
				height: 70rpx;
				top: 0;
				overflow: hidden;

				.item {
					display: flex;
					align-items: center;
					color: #FF6A00;
					font-size: 26rpx;
					font-weight: 400;
					min-width: 50%;

					image {
						width: 32rpx;
						height: 32rpx;
						display: block;
						margin-right: 10rpx;
					}
				}
			}
		}

		.current-box {
			padding: 20rpx;
			padding-bottom: 0;
			width: calc(100vw - 40rpx);
			position: relative;
			z-index: 2;
			overflow: hidden;

			::v-deep .u-radio__icon-wrap--circle {
				width: 18px !important;
				height: 18px !important;
			}

			::v-deep .u-radio__text {
				font-size: 13px !important;
			}

			::v-deep .u-radio {
				margin-right: 20px;
			}

			::v-deep .uv-notice-bar {
				overflow: hidden;
				padding: 9px 0px !important;
				flex: 1;
				background-color: #fafafa !important;
			}

			.top-card {
				display: flex;
				align-items: center;
				flex-direction: column;
				width: calc(100% - 40rpx);
				padding: 20rpx;
				padding-bottom: 0;
				background-color: #fff;
				background: linear-gradient(191deg, #f5d7c299 8%, #FFFFFF 33.99%);
				border-radius: 12rpx;

				.type-box {
					border-radius: 32rpx;
					color: #0075FF;
					font-size: 22rpx;
					background-color: #d7eaff;
					font-weight: 400;
					padding: 6rpx 12rpx;
					margin-left: 6rpx;
					margin-bottom: 10rpx;
				}

				.top-top {
					width: calc(100% - 0rpx);
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin-bottom: 10rpx;

					.status {
						display: inline-block;
						margin-left: 20rpx;
						font-size: 26rpx;
					}

					.right-box {
						width: 116rpx;
						height: 116rpx;
						border-radius: 50%;

						.rssi {
							position: absolute;
							top: -10px;
							right: -10px;
							transform: scale(.8);
						}

						.repairStatus {
							position: absolute;
							left: 50%;
							transform: translateX(-50%);
							bottom: -34rpx;
							z-index: 2;
							background-color: #029E7F;
							padding: 0 10rpx;
							font-size: 26rpx;
							color: #fff;
							white-space: nowrap;
							border-radius: 30rpx;
						}

						.repair {
							background-color: #F56C6C;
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
							display: flex;
							align-items: center;
							flex-wrap: wrap;

							> image {
								width: 19px;
								height: 19px;
								display: block;
								margin-left: 6rpx;
							}
							.online_show {
								display: flex;
								flex-wrap: wrap;
								align-items: center;
								.online {
									font-size: 20rpx;
									background-color: #029E7F;
									color: #FFF;
									padding: 4rpx 14rpx;
									border-radius: 20rpx;
									font-weight: normal;
									margin-left: 10rpx;
									display: flex;
									align-items: center;
									margin-bottom: 10rpx;
									
									image {
										width: 30rpx;
										margin-right: 4rpx;
									}
								}
								.off {
									background-color: #ACA5A5;
								}
							}
						}

						.line-2 {
							color: #999999;
							font-size: 26rpx;
							font-weight: 400;
						}

					}
				}

				.top-center {
					width: calc(100% - 0rpx);
					// border-bottom: 1px solid #F8F8F8;
					padding-bottom: 20rpx;
					font-size: 28rpx;

					.line {
						display: flex;
						align-items: center;

						image {
							width: 32rpx;
							height: 32rpx;
							display: block;
							margin-right: 10rpx;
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

			.btn-orange {
				width: calc(50% - 20rpx);
				height: 96rpx;
				background: linear-gradient(270deg, #FF6A00 0%, #FF9900 100%);
				border-radius: 96rpx;
				font-size: 32rpx;
				color: #FFFFFF;
				line-height: 96rpx;
			}

			.box {
				width: 100%;
			}

		}

		.refund-modal {
			.refund-form {
				margin-top: 40rpx;
				display: flex;
				align-items: center;
				font-size: 28rpx;
				text-align: left;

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
			}
		}

		.cabient-card {
			width: 100%;
			padding-bottom: 220rpx;

			.card-item {
				padding: 20rpx;
				background-color: #fff;
				border-radius: 12rpx;
				display: flex;
				align-items: center;
				margin: 0 20rpx;
				margin-bottom: 24rpx;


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
					width: 340rpx;
					height: 176rpx;
					display: flex;
					flex-direction: column;
					justify-content: space-around;

					.line {
						color: #666666;
						font-size: 26rpx;
						white-space: nowrap;
						text-overflow: ellipsis;
						overflow: hidden;
						display: flex;
						align-items: center;
						margin-bottom: 10rpx;
					}
					.channel {
						display: inline-block;
						background-color: #FF6A00;
						padding: 2rpx 14rpx;
						border-radius: 20rpx;
						color: #fff;
						margin-bottom: 0;
					}

					.name {
						font-size: 30rpx;
						color: #333;
					}
				}

			}
		}
		.top-bottom {
			padding: 10rpx 20rpx;
		
			.lable {
				color: #333333;
				font-size: 30rpx;
				font-weight: 600;
				margin-bottom: 14rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
		
				.right {
					font-size: 24rpx;
					font-weight: 400;
					color: #6A1111;
				}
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
		.re-goods {
			background-color: #fff;
			border-radius: 6px;
			margin: 10px;
			margin-bottom: 0;
			padding: 10px 0;

			.line-1 {
				display: flex;
				align-items: center;
				margin-top: 40rpx;

				.item {
					width: 50%;
					display: flex;
					flex-direction: column;
					align-items: center;

					.top {
						color: #513E31;
						font-size: 40rpx;
						font-weight: bold;
						line-height: 48rpx;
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

				.item {
					width: 180rpx;
					display: flex;
					flex-direction: column;
					align-items: center;
					margin-bottom: 6px;

					.top {
						width: 48rpx;
						height: 48rpx;
						display: block;
					}

					.bottom {
						font-weight: 500;
						line-height: 30rpx;
						font-size: 26rpx;
						color: #666;
						margin-top: 20rpx;
					}

					.c {
						width: 90rpx;
						height: 90rpx;
						display: flex;
						align-items: center;
						justify-content: center;
						border-radius: 50%;
						background-color: #FFF2E5;
					}
				}
			}
			.play {
				padding: 0 20rpx;
				margin-top: 40rpx;
			}
		}

	}
</style>