<script>
	import {
		addStaffApi,
		editStaffApi,
		delStaffApi,
		getListApi
	} from '@/api/staff.js';
	import {
		getSiteListApi
	} from '@/api/site.js';
	import {
		DIALOG_TOP_ICON
	} from "@/common/util/constants"

	export default {
		data() {
			return {
				currentType: 'create',
				formList: [{
						key: 'siteName',
						label: '网点',
						type: 'select',
						required: true
					},
					{
						key: 'staffName',
						label: '姓名',
						required: true
					},
					{
						key: 'sex',
						label: '性别',
						type: 'radio',
						list: [{
								value: 0,
								label: '男'
							},
							{
								value: 1,
								label: '女'
							}
						],
						required: true
					},
					{
						key: 'age',
						label: '年龄',
						required: false
					},
					{
						key: 'staffId',
						label: '手机号',
						required: true
					},
					{
						key: 'manageRegion',
						label: '负责区域',
						required: true
					},
					{
						key: 'scaleRatio',
						label: '分润值',
						type: 'numberBox',
						required: true,
						desc: '(可设置0%~100%之间)'
					},
					{
						key: 'status',
						type: 'switch',
						label: '状态',
						required: true
					},
				],
				formData: {
					sex: 0,
					scaleRatio: 0,
					status: 0,
				},
				currentSelectKey: null,
				show: false,
				deleteShow: false,
				actions: [],
				loginRole: '',
				rules: {
					siteName: {
						type: 'string',
						required: true,
						message: '请选择',
						trigger: ['change']
					},
					staffName: {
						type: 'string',
						required: true,
						message: '请输入',
						trigger: ['blur', 'change']
					},
					staffId: {
						type: 'string',
						required: true,
						pattern: /^1[3-9]\d{9}$/, // 中国大陆手机号正则
						message: '请输入正确的手机号',
						trigger: ['blur', 'change']
					},
					manageRegion: {
						type: 'string',
						required: true,
						message: '请输入',
						trigger: ['blur', 'change']
					},
					age: [{
							required: false,
							message: '请输入正确的数值'
						},
						{
							validator: (rule, value, callback) => {
								if (value === undefined || value === null || value === '') {
									callback();
								} else if (Number.isInteger(Number(value))) {
									callback();
								} else {
									callback(new Error('请输入正确的数值'));
								}
							}
						}
					]
				},

				prevPage: '',
				preSid: '',
				DiglogIcon: DIALOG_TOP_ICON
			};
		},
		onReady() {
			this.$refs.uForm.setRules(this.rules);
		},
		onShow() {
			// 网点角色隐藏
			this.loginRole = uni.getStorageSync('loginRole');
			if (this.loginRole == 'site') {
				this.formList.shift();
				delete this.rules.siteName;
			}
		},
		onLoad(options) {
			let pages = getCurrentPages();
			this.prevPage = pages[pages.length - 2];

			const {
				title,
				type,
				sid
			} = options;
			this.preSid = sid
			this.currentType = type;
			uni.setNavigationBarTitle({
				title
			});

			const eventChannel = this.getOpenerEventChannel();
			console.log(this.preSid);
			this.getSiteList();
			if (this.currentType == 'create') return
			eventChannel.once('passItem', (item) => {
				this.formData = {
					...item
				}; // 或其他逻辑
			});


		},

		methods: {
			async getSiteList() {
				try {
					const params = {
						pageNum: 1,
						pageSize: 9999
					};
					const res = await getSiteListApi(params);
					if (res.code == 200) {
						this.actions = res.data.map((item) => {
							if (this.preSid == item.id) {
								this.formData.siteName = item.siteName;
							}
							return {
								id: item.id,
								name: item.siteName
							};
						});
						if (this.preSid) {
							this.formData.siteId = this.preSid;
						}
					}
				} catch (e) {}
			},
			onSelect(val) {
				this.formData[this.currentSelectKey] = val.name;
				this.formData.siteId = val.id;
				this.show = false;
				this.$nextTick(() => {
					this.$refs.uForm.validateField(this.currentSelectKey);
				});
			},
			handleSelect(item) {
				this.currentSelectKey = item.key;
				this.show = true;
			},
			onEdit() {
				this.currentType = 'create';
				uni.setNavigationBarTitle({
					title: '编辑员工'
				});
			},
			emitToParent() {
				const eventChannel = this.getOpenerEventChannel();
				eventChannel.emit('submitBack', {
					result: this.currentType === 'create'
				});
				uni.navigateBack();
			},
			async onDelete() {
				try {
					const res = await delStaffApi(this.formData.id);

					getListApi({
						id: this.formData.id
					}).then(res1 => {
						this.prevPage.$vm.dataList.forEach((item, index) => {
							if (item.id == this.formData.id) {
								this.prevPage.$vm.dataList.splice(index, 1);
							}
						});
					})
					uni.$u.toast(res.msg);
					if (res.code == 200) {
						this.emitToParent();
					}
				} catch (e) {}

				this.deleteShow = false;
			},
			submit() {
				this.$refs.uForm
					.validate()
					.then(async () => {
						try {
							const res = await (this.formData.id ? editStaffApi(this.formData) : addStaffApi(this
								.formData));

							if (this.formData.id) {
								// 修改列表页数据
								getListApi({
									id: this.formData.id
								}).then(res1 => {
									this.prevPage.$vm.dataList.forEach((item, index) => {
										if (item.id == this.formData.id) {
											this.prevPage.$vm.dataList.splice(index, 1, res1.data[
												0]);
										}
									});
								})
							} else {
								const sid = res.data
								getListApi({
									id: sid
								}).then(res1 => {
									this.prevPage.$vm.dataList.unshift(res1.data[0]) // 修改上一个页面的数据
								})
							}
							uni.$u.toast(res.msg);
							if (res.code == 200) {
								this.emitToParent();
							}
						} catch (e) {}
					})
					.catch((errors) => {
						uni.$u.toast('校验失败');
					});
			}
		}
	};
</script>

<template>
	<view class="detail-container">
		<u--form ref="uForm" :model="formData" :rules="rules" labelPosition="left" labelWidth="100px" :required="true">
			<u-form-item v-if="!item.isHide" :label="item.label" :prop="item.key" borderBottom :required="item.required"
				v-for="item in formList" :key="item.key" @click="item.type === 'select' && handleSelect(item)">
				<template #label>
					<view class="label">
						<span v-if="item.required" class="required">*</span>
						{{ item.label }}
						<span v-if="item.desc" class="desc">{{ item.desc }}</span>
					</view>
				</template>

				<view class="radio-container" v-if="currentType === 'create' && item.type === 'radio'">
					<u-radio-group v-model="formData[item.key]" placement="row" :iconSize="32" activeColor="">
						<u-radio v-for="radio in item.list" :key="radio.value" :label="radio.label" :name="radio.value"
							:customStyle="{
								marginLeft: '64rpx',
								fontSize: '36rpx'
							}">
							<template #icon>
								<image v-if="formData[item.key] === radio.value" src="../../static/img/radio.svg"
									style="width: 38rpx; height: 32rpx; margin-left: 4px" />
								<image v-else src="../../static/img/radio-1.svg"
									style="width: 38rpx; height: 32rpx; margin-left: 4px" />
							</template>
						</u-radio>
					</u-radio-group>
				</view>

				<view class="radio-container" v-if="currentType === 'create' && item.type === 'numberBox'">
					<u-number-box v-model="formData[item.key]" class="number" :min="0" :max="100"
						style="background: #fff">
						<view slot="minus" class="minus">
							<image src="../../static/img/cut.svg" class="numberBox"></image>
						</view>
						<!-- <text slot="input" style="width: 50px; text-align: center" class="input">
							<u--input v-model="formData[item.key]" style="width: 40rpx;"></u--input>11%
						</text> -->
						<view slot="plus" class="plus">
							<span class="plus-text">%</span>
							<image src="../../static/img/add.svg" class="numberBox" style="margin-left: 4rpx"></image>
						</view>
					</u-number-box>
				</view>

				<view class="item-input" v-if="currentType === 'create' && !item.type">
					<u--input v-model="formData[item.key]" border="none" placeholder="请输入" :key="item.key" />
				</view>
				<view class="item-input" v-if="currentType === 'create' && item.type === 'switch'">
					<u--text>{{ formData[item.key] || '' }}</u--text>
					<u-switch v-model="formData[item.key]" size="38" inactiveColor="#999" activeColor="#FF6A00"
						:activeValue="0" :inactiveValue="1"></u-switch>
				</view>
				<view class="item-input" v-if="currentType === 'create' && item.type === 'select'">
					<u--text></u--text>
					{{ formData[item.key] || '' }}
					<view class="item-input-text" v-if="!formData[item.key]">请选择</view>
					<image src="../../static/img/chevron-left.svg"></image>
				</view>
				<div class="item-text" v-if="currentType === 'look'">
					<view v-if="item.type === 'radio'">
						{{ formData[item.key] == 1 ? '女' : '男' }}
					</view>
					<view v-else-if="item.key === 'scaleRatio'">
						{{ `${formData[item.key] || '0'} %` }}
					</view>
					<view v-else-if="item.type === 'switch'">
						{{ formData[item.key] == 1 ? '停用' : '启用' }}
					</view>
					<view v-else>
						{{ formData[item.key] || '' }}
					</view>
				</div>
			</u-form-item>
			<u-action-sheet :show="show" title="请选择" @close="show = false">
				<slot>
					<scroll-view scroll-y style="min-height: 160rpx;max-height: 60vh;">
						<view class="my-sheet-item"
							:class="{ 'my-sheet-item-active': formData.siteId == item.id }"
							v-for="(item,index) in actions" :key="index" @click="onSelect(item)">
							{{ item.name }}
						</view>
					</scroll-view>
				</slot>
			</u-action-sheet>
		</u--form>

		<view class="create-button">
			<view class="button" @click="submit" v-if="currentType === 'create'">
				<text>确定</text>
			</view>
			<template>
				<view class="delete-bnt" @click="deleteShow = true" v-if="currentType === 'look'">
					<text>删除</text>
				</view>
				<view class="button look-button" @click="onEdit" v-if="currentType === 'look'">
					<text>编辑</text>
				</view>
			</template>
		</view>

		<u-modal ref="uModal" mode="center" my_class="my-modal" confirmColor="#FF6A00" :show="deleteShow"
			:showCancelButton="true" @cancel="deleteShow = false" @confirm="onDelete">
			<view class="pop-content">
				<image :src="DiglogIcon.del_warn" mode="widthFix"></image>
				<view class="content-txt normal" style="color: #ff6a00">删除提醒</view>
				<view class="content-txt normal">确认是否删除该员工</view>
			</view>
		</u-modal>
	</view>
</template>

<style scoped lang="scss">
	.detail-container {
		padding: 0 24rpx;

		.label {
			display: flex;
			align-items: center;

			.required {
				color: red;
				margin-right: 4rpx;
			}

			.desc {
				font-size: 26rpx;
				color: #a6a6a6;
			}
		}

		image {
			width: 36rpx;
			height: 36rpx;
			margin-right: 8rpx;
		}

		.number {
			display: flex;
			align-items: center;
		}

		.numberBox {
			width: 48rpx;
			height: 48rpx;
			vertical-align: middle;
			margin-right: 0;
		}

		.radio {
			display: flex;
			text-align: right;
			justify-content: end;
		}

		.item-input {
			display: flex;
			align-items: center;
		}

		.item-input-text {
			font-family: UICTFontTextStyleBody;
			font-size: 28rpx;
			color: #c0c4cc;
			margin-right: 4rpx;
		}

		.item-text {
			text-align: right;
			color: #999999;
		}

		.create-button {
			width: calc(100% - 24px);
			display: flex;
			justify-content: space-between;
			position: absolute;
			bottom: 40rpx;
		}

		.delete-bnt {
			width: 33%;
			height: 96rpx;
			color: #aaaaaa;
			border: 1px solid #eeeeee;
			text-align: center;
			line-height: 96rpx;
			border-radius: 48rpx 48rpx 48rpx 48rpx;
		}

		.button {
			width: calc(100vw - 50rpx);
			height: 96rpx;
			background: linear-gradient(270deg, #ff6a00 0%, #ff9900 100%);
			border-radius: 48rpx 48rpx 48rpx 48rpx;
			color: #ffffff;
			font-family: PingFangSC;
			font-size: 32rpx;
			font-weight: 500;
			text-align: center;
			line-height: 96rpx;
		}

		.look-button {
			width: 62%;
		}
	}

	.plus-text {
		color: #999999;
		position: relative;
		top: 4rpx;
	}

	.my-modal {
		overflow: visible !important;
		border-radius: 18rpx !important;

		.pop-content {
			font-size: 40rpx;
			padding: 20rpx 0;
			padding-top: 90rpx;
			text-align: center;
			color: #666;

			image {
				width: 220rpx;
				position: absolute;
				left: 50%;
				top: 0;
				z-index: 10071;
				transform: translate(-50%, -50%);
			}

			.normal {
				font-weight: normal;
				font-size: 32rpx;

				&:first-of-type {
					margin-bottom: 8rpx;
				}
			}
		}

		.u-modal {
			width: 80vw !important;
			border-radius: 18rpx !important;
		}

		.u-modal__button-group__wrapper {
			height: 100rpx !important;
			letter-spacing: 2rpx;
		}
	}

	::v-deep .u-form-item__body__left__content__label {
		font-size: 28rpx !important;
	}

	::v-deep .u-input__content__field-wrapper__field {
		font-size: 28rpx !important;
		text-align: right !important;
		padding-right: 24rpx;
	}

	::v-deep .u-form-item__body__left__content {
		padding-left: 24rpx;
		display: flex;
		justify-content: end;
	}

	::v-deep .u-number-box__input {
		width: 60rpx !important;
		color: #999999 !important;
		background-color: #fff !important;
	}


	::v-deep .u-form-item__body__left__content__required {
		left: 0 !important;
	}

	::v-deep .u-form-item__body__right__content__slot {
		display: flex;
		justify-content: end;
	}

	::v-deep .u-form-item__body__right__message {
		text-align: right;
	}

	.radio-container {
		height: 26px;
		display: flex;
		justify-content: flex-end;
	}

	::v-deep .u-radio-group {
		flex: none !important;
		padding-right: 20rpx;
	}

	::v-deep .u-radio__icon-wrap {
		width: 34rpx !important;
		height: 34rpx !important;
		border: none !important;
	}

	::v-deep .u-radio__text {
		line-height: 16rpx;
		font-size: 16px !important;
		color: #999999 !important;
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
</style>