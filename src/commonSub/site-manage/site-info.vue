<template>
	<view class="content">
		<u-navbar :title="topTit" bgColor="#ffffff" :autoBack="true" :placeholder="true"
			:titleStyle="{ color: '#333333','font-size' :'32rpx'}"></u-navbar>
		<view class="info-form">
			<u--form labelPosition="left" labelWidth="80px" :model="model1" :rules="rules" ref="uForm">
				<u-form-item label="网点名称" prop="siteInfo.siteName" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.siteName }}
					</view>
					<u--input v-else v-model="model1.siteInfo.siteName" placeholder="请填写" border="none"
						:maxlength="20"></u--input>
				</u-form-item>
				<u-form-item label="网点类型" prop="siteInfo.siteTypeName" borderBottom :required="true"
					@click="selectType">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.siteTypeName }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.siteInfo.siteTypeName" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="管理人" prop="siteInfo.siteContacts" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.siteContacts }}
					</view>
					<u--input v-else v-model="model1.siteInfo.siteContacts" placeholder="请填写" border="none"
						:maxlength="15"></u--input>
				</u-form-item>
				<u-form-item label="手机号" prop="siteInfo.siteTel" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.siteTel }}
					</view>
					<u--input v-else v-model="model1.siteInfo.siteTel" placeholder="请填写" border="none"
						:maxlength="11"></u--input>
				</u-form-item>
				<u-form-item label="省市区" prop="siteInfo.pca" borderBottom :required="true" @click="selectPca">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.pca }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.siteInfo.pca" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item label="详细地址" prop="siteInfo.address" borderBottom>
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.address || '' }}
					</view>
					<u--input v-else v-model="model1.siteInfo.address" placeholder="请填写" border="none"
						:maxlength="50"></u--input>
				</u-form-item>
				<u-form-item label="定价权限" prop="siteInfo.customPrice" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.customPrice ? '开启' : '关闭' }}
					</view>
					<view v-else style="display: flex;justify-content: flex-end;">
						<u-switch v-model="model1.siteInfo.customPrice" size="38" inactiveColor="#999"
							activeColor="#FF6A00" :activeValue="1" :inactiveValue="0"></u-switch>
					</view>
				</u-form-item>
				<u-form-item label="状态" prop="siteInfo.status" borderBottom :required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.status ? '停用' : '启用' }}
					</view>
					<view v-else style="display: flex;justify-content: flex-end;">
						{{ model1.siteInfo.status ? '停用' : '启用' }}
						<!-- <u-switch v-model="model1.siteInfo.status" size="38" inactiveColor="#999"
							activeColor="#FF6A00" :activeValue="0" :inactiveValue="1"></u-switch> -->
					</view>
				</u-form-item>
				<u-form-item label="合同年限" prop="siteInfo.siteScaleDate" borderBottom>
					<view v-if="isView" class="view-right">
						{{ `${model1.siteInfo.siteScaleDate[0] || ''} ~ ${model1.siteInfo.siteScaleDate[1] || ''}` }}
					</view>
					<view v-else class="dates" style="display: flex;align-items: center;">
						<view @click="dateHand('s')">
							<u--input v-model="model1.siteInfo.siteScaleDate[0]" placeholder="起始日期" border="none"
								disabled></u--input>
						</view>
						~
						<view @click="dateHand('e')">
							<u--input v-model="model1.siteInfo.siteScaleDate[1]" placeholder="结束日期" border="none"
								disabled></u--input>
						</view>
				
					</view>
				</u-form-item>
				<u-form-item label="分润设置" prop="siteInfo.scaleTypeName" borderBottom :required="true" @click="selectScaleType">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.scaleTypeName }}
					</view>
					<view class="flex" v-else>
						<u--input v-model="model1.siteInfo.scaleTypeName" border="none" disabled></u--input>
						<u-icon slot="right" name="arrow-right" color="#ccc"></u-icon>
					</view>
				</u-form-item>
				<u-form-item v-if="model1.siteInfo.scaleType == 1" label="分润值（%）" prop="siteInfo.scale" borderBottom
					:required="true">
					<view v-if="isView" class="view-right">
						{{ model1.siteInfo.scale }}
					</view>
					<view v-else style="display: flex;justify-content: flex-end;">
						<u-number-box v-model="model1.siteInfo.scale" :integer="false" :min="0" :max="maxScale"
							:decimalLength="1"></u-number-box>
					</view>
				</u-form-item>
				
				<view class="year-scale" v-if="model1.siteInfo.scaleType == 3">
					<view class="year-item">
						<text>第一年</text>
						<view v-if="isView" class="view-right">
							{{ model1.siteInfo.y1 }} %
						</view>
						<u-number-box v-else v-model="model1.siteInfo.y1" :integer="false" :min="0" :max="maxScale"
							:decimalLength="1"></u-number-box>
					</view>
					<view class="year-item">
						<text>第二年</text>
						<view v-if="isView" class="view-right">
							{{ model1.siteInfo.y2 }} %
						</view>
						<u-number-box v-else v-model="model1.siteInfo.y2" :integer="false" :min="0" :max="maxScale"
							:decimalLength="1"></u-number-box>
					</view>
					<view class="year-item">
						<text>第三年</text>
						<view v-if="isView" class="view-right">
							{{ model1.siteInfo.y3 }} %
						</view>
						<u-number-box v-else v-model="model1.siteInfo.y3" :integer="false" :min="0" :max="maxScale"
							:decimalLength="1"></u-number-box>
					</view>
					<view class="year-item">
						<text>三年后</text>
						<view v-if="isView" class="view-right">
							{{ model1.siteInfo.y4 }} %
						</view>
						<u-number-box v-else v-model="model1.siteInfo.y4" :integer="false" :min="0" :max="maxScale"
							:decimalLength="1"></u-number-box>
					</view>
				</view>
			</u--form>
			<u-tag v-if="cooperateWay == 1" :text="`分润最大设置${maxScale}%, 免审范围 ${fminScale} ~ ${fmaxScale} %`" plain shape="circle"></u-tag>
			
		</view>

		<u-action-sheet :show="showSheet" :actions="sheetList" :title="sheetTit" @close="showSheet = false"
			@select="sheetSelect">
		</u-action-sheet>
		<view class="bottom-btn">
			<view v-if="isView" class="btn-cancel" @click="delSite">
				<view>删除</view>
			</view>
			<view v-if="!isEdit" :class="['btn-orange', { 'isEdit': !isAdd }]" @click="toBind">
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
				<view class="content-txt">是否{{ isAdd ? '新增' : '编辑' }}网点</view>
			</view>
		</u-modal>
		<u-modal :show="ifshowDel" my_class="my-modal" confirmColor="#FF6A00" showCancelButton mode="center"
			@confirm="delSubmit" @cancel="ifshowDel = false">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix">
				</image>
				<view class="content-txt">是否删除网点</view>
			</view>
		</u-modal>
		<!-- :minDate="minD" -->
		<u-datetime-picker :show="dateShow" v-model="nowDate" mode="date" :visibleItemCount="8"
			:immediateChange="true" @confirm="confirmDate" @close="dateShow = false" @cancel="dateCancel"
			:closeOnClickOverlay="true" cancelText="清空"></u-datetime-picker>
		<cityPicker :column="column" :default-value="defaultValue" :mask-close-able="maskCloseAble" @confirm="confirm"
			@cancel="visible = false" :visible="visible" />
	</view>
</template>

<script>
	import cityPicker from '../components/piaoyi-cityPicker/components/piaoyi-cityPicker/piaoyi-cityPicker'
	import dayjs from 'dayjs';
	import {
		mapGetters
	} from 'vuex';
	import {
		scanBind
	} from '@/api/scan';
	import {
		getSiteType,
		getScaleType,
		giveAwayLimit,
		addSite,
		editSite,
		detailSite,
		delSite,
		siteMaxPrice,
		getCurrentMsg,
		freeMinScale,
		freeMaxScale,
		siteList,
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
				over: false,
				isAdd: true,
				isEdit: false, // 为了区分 看 和 编辑 
				showSheet: false,
				ifshowBind: false,
				ifshowDel: false,
				dateShow: false,
				delId: '',
				sheetTit: '选择',
				nowDate: Number(new Date()),
				minD: Number(new Date()),
				model1: {
					siteInfo: {
						siteName: '',
						siteContacts: '',
						customPrice: 0,
						scale: 0,
						scaleType: 0,
						siteScaleDate: [],
						y1: 0,
						y2: 0,
						y3: 0,
						y4: 0,
						status: 0,
					},
				},
				maxScale: 100,
				visible: false,
				maskCloseAble: true,
				defaultValue: '440103',
				column: 3,
				sheetList: [],
				rules: {
					'siteInfo.siteName': {
						type: 'string',
						required: true,
						message: '请选择网点',
						trigger: ['blur', 'change']
					},
					'siteInfo.siteContacts': {
						type: 'string',
						required: true,
						message: '请填写管理人',
						trigger: ['blur', 'change']
					},
					'siteInfo.siteTel': [{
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
					'siteInfo.siteScaleDate': [{
							validator: (rule, value, callback) => {
								return value.length == 2 || value.length == 0;
							},
							message: '合同年限不完整',
							trigger: ['change', 'blur'],
						},
						{
							validator: (rule, value, callback) => {
								const _s = dayjs(value[0])
								const _e = dayjs(value[1])
								return  value.length == 0 || _s.isBefore(_e)
							},
							message: '结束日期应大于起始日期',
							trigger: ['change', 'blur'],
						}
					],

					'siteInfo.pca': {
						type: 'string',
						required: true,
						message: '请选择省市区',
						trigger: ['blur', 'change']
					},
					'siteInfo.siteTypeName': {
						type: 'string',
						required: true,
						message: '请选择网点类型',
						trigger: ['change']
					},
					'siteInfo.scaleTypeName': {
						type: 'string',
						required: true,
						message: '请选择分润方式',
						trigger: ['blur', 'change']
					},
					'siteInfo.scale': {
						type: 'number',
						required: true,
						message: '请选择分润值',
						trigger: ['blur', 'change']
					},
				},
				switchVal: false,
				sDate: '',
				fminScale: 0,
				fmaxScale: 0,
				cooperateWay: 0,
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
					return '新增网点'
				} else if (this.isEdit) {
					return '编辑网点'
				} else if (this.isView) {
					return '网点详情'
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
				this.model1.siteInfo.siteScaleDate = []
				detailSite(options.sid).then(res => {
					const _result = res.data
					// 必须啊先赋值  才能触发校验
					_result.siteScaleDate = []
					this.model1.siteInfo = _result
					const {
						provinceName,
						cityName,
						countyName,
						siteScaleDates,
						siteScaleDatee,
						scaleType,
						siteScaleList
					} = res.data
					this.model1.siteInfo.pca = `${provinceName} / ${cityName} / ${countyName}`

					if (scaleType == 3) {
						if (siteScaleDates && siteScaleDatee) {
							this.model1.siteInfo.siteScaleDate = [dayjs(siteScaleDates).format('YYYY-MM-DD'),
								dayjs(siteScaleDatee).format('YYYY-MM-DD')
							]
						}
						this.model1.siteInfo.y1 = siteScaleList[0].scaleRatio
						this.model1.siteInfo.y2 = siteScaleList[1].scaleRatio
						this.model1.siteInfo.y3 = siteScaleList[2].scaleRatio
						this.model1.siteInfo.y4 = siteScaleList[3].scaleRatio
					}

				})
			}

			getCurrentMsg().then(res => {
				const userMsg = res.data
				this.cooperateWay = userMsg.cooperateWay
				if (userMsg.cooperateWay == 1) {
					siteMaxPrice().then(res => {
						this.maxScale = res.data * 1
					})
					freeMinScale().then(res => {
						this.fminScale = res.data * 1
					})
					freeMaxScale().then(res => {
						this.fmaxScale = res.data * 1
					})
				} else {
					giveAwayLimit().then(res => {
						this.maxScale = res.data
					})
				}
			})


			// this.getSiteList()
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
			dateCancel() {
				this.model1.siteInfo.siteScaleDate = []
				if(this.model1.siteInfo.scaleType == 3) {
					this.model1.siteInfo.scaleTypeName = ''
					this.model1.siteInfo.scaleType = ''
				}
				this.dateShow = false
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
				this.model1.siteInfo.provinceName = provinceName
				this.model1.siteInfo.provinceCode = code.slice(0, 2)
				this.model1.siteInfo.cityName = cityName
				this.model1.siteInfo.cityCode = code.slice(0, 4)
				this.model1.siteInfo.countyName = areaName
				this.model1.siteInfo.countyCode = code
				this.model1.siteInfo.pca = `${provinceName} / ${cityName} / ${areaName}`
				this.$nextTick(() => {
					this.$refs.uForm.validateField('siteInfo.pca')
				})
				this.visible = false
			},
			dateHand(tag) {
				this.dateShow = true
				this.sDate = tag
			},
			confirmDate(e) {
				const _d = dayjs(e.value).format('YYYY-MM-DD')
				if (this.sDate == 's') {
					this.model1.siteInfo.siteScaleDate[0] = _d
				} else {
					this.model1.siteInfo.siteScaleDate[1] = _d
				}
				this.$nextTick(() => {
					this.$refs.uForm.validateField('siteInfo.siteScaleDate')
				})
				this.dateShow = false
			},
			//选择网点类型
			selectType() {
				if (this.isView) return
				this.sheetTit = '网点类型'
				getSiteType().then(res => {
					this.sheetList = res.data.map(item => {
						return {
							id: item.dictValue,
							name: item.dictLabel,
						}
					})
					this.showSheet = true;
				})
			},
			selectScaleType() {
				if (this.isView) return
				this.sheetTit = '分润方式'
				getScaleType().then(res => {
					// 先不显示按年限
					// const _arr = res.data.filter(item => item.dictValue != 3)
					const _arr = res.data
					this.sheetList = _arr.map(item => {
						return {
							id: item.dictValue,
							name: item.dictLabel,
						}
					})
					this.showSheet = true;
				})
			},
			sheetSelect(e) {
				if (this.sheetTit == '网点类型') {
					this.model1.siteInfo.siteTypeName = e.name
					this.model1.siteInfo.siteType = e.id
					this.$nextTick(() => {
						this.$refs.uForm.validateField('siteInfo.siteTypeName')
					})
				} else {
					if (this.model1.siteInfo.siteScaleDate.length == 0 && e.id == 3) {
						return uni.$u.toast('请补充合同年限')
					}
					this.model1.siteInfo.scaleTypeName = e.name
					this.model1.siteInfo.scaleType = e.id
					if (this.model1.siteInfo.scaleType == 0) {
						this.model1.siteInfo.scale = 0
					}
					
					
					this.$nextTick(() => {
						this.$refs.uForm.validateField('siteInfo.scaleTypeName')
					})
				}

			},
			toBind() {
				if (this.isAdd) {
					this.toSave()
				} else {
					this.isEdit = true
				}
			},
			toSave() {
				this.$refs.uForm.validate().then(res => {
					this.ifshowBind = true
				}).catch(errors => {
					uni.$u.toast('请将信息补充完整')
				})
			},
			delSite() {
				this.ifshowDel = true
			},
			delSubmit() {
				delSite(this.delId).then(res => {
					this.prevPage.$vm.pList.forEach((item, index) => {
						if (item.id == this.delId) {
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
				const params = uni.$u.deepClone(this.model1.siteInfo)
				params.scaleType = params.scaleType * 1
				if (params.scaleType != 3) {
					delete params.siteScaleList
				} else {
					params.siteScaleList = [{
							scaleRatio: params.y1,
							scaleYear: 1
						},
						{
							scaleRatio: params.y2,
							scaleYear: 2
						},
						{
							scaleRatio: params.y3,
							scaleYear: 3
						},
						{
							scaleRatio: params.y4,
							scaleYear: 4
						},
					]
					params.siteScaleDates = dayjs(params.siteScaleDate[0]).format('YYYY-MM-DD HH:mm:ss')
					params.siteScaleDatee = dayjs(params.siteScaleDate[1]).format('YYYY-MM-DD HH:mm:ss')
				}
				
				 // 获取上一个页面的实例
				if (this.isAdd) {
					addSite(params).then(res => {
						let msg = '添加成功'
						// 判断自营增加网点 是否进入审核
						if (this.cooperateWay == 1) {
							const scaleType = params.scaleType
							if (scaleType == 1) {
								if(params.scale * 1 > this.fmaxScale) {
									msg = '请等待平台审核'
								}
							} else if(scaleType == 3) {
								if(params.siteScaleList.some(s => s.scaleRatio * 1 > this.fmaxScale)) {
									msg = '请等待平台审核'
								}
							}
						}
						
						// 修改列表页数据
						const { createId, success } = res.data
						siteList({ id: createId }).then(res1 => {
							this.prevPage.$vm.pList.unshift(res1.data[0]) // 修改上一个页面的数据
						})
						
						uni.showToast({
							title: msg + `, ${ success ? '自动创建点位成功' : '自动创建点位失败' }`,
							icon: "success",
							mask: true,
							duration: 1500
						});
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					})
				} else {
					editSite(params).then(res => {

						let msg = '编辑成功'
						// 判断自营增加网点 是否进入审核
						if (this.cooperateWay == 1) {
							const scaleType = params.scaleType
							if (scaleType == 1) {
								if(params.scale * 1 > this.fmaxScale) {
									msg = '请等待平台审核'
								}
							} else if(scaleType == 3) {
								if(params.siteScaleList.some(s => s.scaleRatio * 1 > this.fmaxScale)) {
									msg = '请等待平台审核'
								}
							}
						}
						// 修改列表页数据
						siteList({ id: this.delId }).then(res1 => {
							this.prevPage.$vm.pList.forEach((item, index) => {
								if (item.id == this.delId) {
									this.prevPage.$vm.pList.splice(index, 1, res1.data[0]);
								}
							});
						})
						uni.showToast({
							title: msg,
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

		.dates {
			::v-deep .u-input__content {
				// width: 26vw !important;
			}

			::v-deep .u-input__content__field-wrapper__field {
				text-align: center !important;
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
				border: 2rpx solid #999;
				display: flex;
				justify-content: center;
				align-items: center;
				background-color: transparent !important;

				>view {
					margin: 0;

					.u-icon__icon {
						color: #999 !important;
						font-size: 28rpx !important;
					}
				}
			}

			.u-number-box__plus {
				border-color: #FF6A00 !important;

				.u-icon__icon {
					color: #FF6A00 !important;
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
			max-height: calc(100vh - 460rpx);
			overflow-y: auto;

			::v-deep .u-line {
				// border-color: #F8F8F8 !important;
			}

			.year-scale {
				margin-top: 20rpx;
				margin-bottom: 20rpx;
				display: grid;
				grid-template-columns: 1fr 1fr;
				row-gap: 10px;
				color: #303133;
				font-size: 24rpx;
				.year-item {
					display: flex;
					align-items: center;
					justify-content: center;

					text {
						padding-right: 8rpx;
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