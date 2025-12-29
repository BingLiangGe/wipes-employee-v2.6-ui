import tsc from '@/pageSub/factoryTest/utils/tsc.js';
import globalBlue from '../../../main.js';
var isPrint = true;
var buffSize = [];
var oneTimeData = 20;
var printNum = [];
var printerNum = 1;
var looptime = 0;
var discovering = true;
var currentTime = 1;
var interval = null;
var lastData = 0;
var currentPrint = 1;
var bluetoothOpen = false;
var isReceiptSend = false;
var isLabelSend = false;
var connected = false;
var currentDevice = {};
var PRINT_DEVICE={};
var bleDeviceList = [];
var device = {};
// 在JSONArray中搜索某个key值是否存在
function inArray(arr, key, val) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i][key] === val) {
      return i
    }
  }
  return -1
}
//初始化
export const buffInit = () => {
	let list = []
	let numList = []
	let j = 0
	for (let i = 20; i < 200; i += 10) {
		list[j] = i;
		j++
	}
	for (let i = 1; i < 10; i++) {
		numList[i - 1] = i
	}
	buffSize = list;
	console.log('this.buffSize------', buffSize)
	oneTimeData = list[0];
	printNum = numList;
	printerNum = numList[0];
};
//标签打印
export const openControl = (e) => {
	uni.showLoading({
		title: '正在打印...',
	})
	var fillImeiCode = String(e);
	var position=''
	var imeiCode=''
	var lastCode=''
	var newImeiCode=''
	var onlyCode=''
	if(fillImeiCode.indexOf(';')>0){
			position = fillImeiCode.indexOf(';')
			newImeiCode = fillImeiCode.slice(0, position).replace(/\s*/g, '')
		}else if(fillImeiCode.indexOf(' ')>0){
			position = fillImeiCode.indexOf(' ')
			imeiCode = fillImeiCode.slice(0, position).replace(/\s*/g, '')
			lastCode = fillImeiCode.slice(position + 1).replace(/\s*/g, '')
		}else if(fillImeiCode.indexOf('=')>0){
			position = fillImeiCode.indexOf('=')
			onlyCode=fillImeiCode.slice(position + 1).replace(/\s*/g, '')
		}
	// let that = this;
	let command = tsc.jpPrinter.createNew()
	command.setSize(45, 30) //标签尺寸 100mm * 100mm
	// command.setSpeed(1)
	command.setGap(1)
	command.setCls()
	command.setQR(80, 10, "L", 5, "A", fillImeiCode) //二维码
	command.setText(30, 150, "TSS24.BF2", 1, 1, imeiCode)
	command.setText(30, 190, "TSS24.BF2", 1, 1, lastCode)
	command.setText(60, 170, "TSS24.BF2", 1, 1, onlyCode)
	command.setText(80, 170, "TSS24.BF2", 1, 1, newImeiCode)
	command.setPagePrint()
	//   isLabelSend = true;
	prepareSend(command.getData())
};
//准备发送，根据每次发送字节数来处理分包数量
const prepareSend = (buff) => {
	console.log('prepareSend---发送字节');
	let time = oneTimeData
	let _looptime = parseInt(buff.length / time);
	let _lastData = parseInt(buff.length % time);
	looptime = _looptime + 1;
	lastData = _lastData;
	currentTime = 1;
	Send(buff)
};
//分包发送
const Send = (buff) => {
	let currentTime1 = currentTime;
	let oneTimeData1 = 20;
	let looptime1 = looptime;
	let printerNum1 = printerNum;
	let currentPrint1 = 1;
	let buf;
	let dataView;
	if (currentTime1 < looptime1) {
		buf = new ArrayBuffer(oneTimeData1)
		dataView = new DataView(buf)
		for (var i = 0; i < oneTimeData1; ++i) {
			dataView.setUint8(i, buff[(currentTime1 - 1) * oneTimeData1 + i])
		}
	} else {
		buf = new ArrayBuffer(lastData)
		dataView = new DataView(buf)
		for (var i = 0; i < lastData; ++i) {
			dataView.setUint8(i, buff[(currentTime1 - 1) * oneTimeData + i])
		}
	}
	console.log("第" + currentTime1 + "次发送数据大小为：" + buf.byteLength)
	uni.writeBLECharacteristicValue({
		deviceId: currentDevice.deviceId,
		serviceId: "49535343-FE7D-4AE5-8FA9-9FAFD205E455",
		characteristicId: "49535343-8841-43F4-A8D4-ECBE34729BB3",
		value: buf,
		success(res) {
			currentTime1++
			if (currentTime1 <= looptime1) {
				currentTime = currentTime1;
				setTimeout(() => {
					Send(buff)
				}, 100)
			} else {
				uni.showToast({
					title: '已打印第' + currentPrint1 + '张',
					icon: "none"
				})
				console.log('11111####')
				looptime = 0;
				lastData = 0;
				currentTime = 1;
				isReceiptSend = false;
				isLabelSend = false;
				currentPrint = 1;
			}
		},
		fail(fail) {
			console.log('writeBLECharacteristicValue -------失败', fail)
			uni.showToast({
				title: '执行结束',
				icon: 'none',
				duration: 1000
			})
		},
		complete() {}
	})
};
// 打开蓝牙适配器 搜索蓝牙设备
// 后续蓝牙操作依赖适配器
export function linkBLE() {
	clearTimeout(interval);
	uni.openBluetoothAdapter({
		success: (res) => {
			console.log('openBluetoothAdapter success', res)
			bluetoothOpen = true
			_startBluetoothDevicesDiscovery()
		},
		fail: (res) => {
			console.log('打开蓝牙适配器失败', res)
			if (res.errCode === 10001) {
				uni.showModal({
					title: '错误',
					content: '未找到蓝牙设备, 请打开蓝牙后重试。',
					showCancel: false
				})
				uni.onBluetoothAdapterStateChange((res) => {
					console.log('onBluetoothAdapterStateChange', res)
					if (res.available) {
						// 取消监听，否则stopBluetoothDevicesDiscovery后仍会继续触发onBluetoothAdapterStateChange，
						// 导致再次调用_startBluetoothDevicesDiscovery
						uni.onBluetoothAdapterStateChange(() => {});
						_startBluetoothDevicesDiscovery()
					}
				})
			}
		}
	})
	uni.onBLEConnectionStateChange((res) => {
		// 该方法回调中可以用于处理连接意外断开等异常情况
		console.log('蓝牙连接状态1', res)
		if (connected && !res.connected) {
			uni.showToast({
				title: '蓝牙连接已断开',
				duration: 1200
			})
			globalBlue.isConnect = false;
		}
		if (connected !== res.connected) {
			connected = res.connected
		}
	});
	clearTimeout(interval);
	_startBluetoothDevicesDiscovery();
	_createBLEConnection();
};
// 开始搜索蓝牙设备
const _startBluetoothDevicesDiscovery = () => {
	clearTimeout(interval);
	// 12s 之后停止搜索
	uni.startBluetoothDevicesDiscovery({
		success: (res) => {
			console.log('_startBluetoothDevicesDiscovery success', res)
			// 找到蓝牙设备 回调
			uni.onBluetoothDeviceFound((res) => {
				res.devices.forEach(device => {
					if (!device.name && !device.localName) {
						return
					}
					console.log('device22@@@##Printer_device',device)
					const foundDevices = bleDeviceList
					const idx = inArray(foundDevices, 'deviceId', device.deviceId)
					console.log('idx22@@@##Printer_device',idx)
					const data = {}
					if (idx === -1) {
						console.log('22@@@##Printer_device',device)
						data[`bleDeviceList[${foundDevices.length}]`] = device
						if(device.name.startsWith('Printer_')){
							console.log('@@@##Printer_device',device)
							PRINT_DEVICE=device;
							currentDevice=device;
							uni.setStorageSync('PRINT_DEVICE',PRINT_DEVICE)
						}
					} else {
						data[`bleDeviceList[${idx}]`] = device
					}
					bleDeviceList.push(data)
				})
			})
			interval = setTimeout(() => {
				console.log('12秒停止链接')
				_stopBluetoothDevicesDiscovery()
				uni.showToast({
					title: '停止搜索',
					icon: 'none',
					duration: 1200
				})
			}, 10000)
		},
		fail: (res) => {
			console.log('_startBluetoothDevicesDiscovery fail', res)
		}
	})
};
// 根据 deviceId 和 name 连接蓝牙设备
const _createBLEConnection = () => {
	currentDevice=uni.getStorageSync('PRINT_DEVICE')
	console.log('!@currentDevice',uni.getStorageSync('PRINT_DEVICE'))
	const deviceId = currentDevice.deviceId
	uni.showLoading({
		title: '连接中...',
		mask: true
	})
	uni.createBLEConnection({
		deviceId,
		success: () => {
			console.log('createBLEConnection success');
			_getBLEDeviceServices(deviceId)
			uni.hideLoading()
			uni.showToast({
				title: '连接成功',
				icon: 'none',
				duration: 1200
			})
			globalBlue.isConnect = true;
			console.log('连上了停止搜索')
			_stopBluetoothDevicesDiscovery()
		},
		fail: (res) => {
			uni.hideLoading()
			if(code == 10003) { //  部分android手机特殊情况下需要重新搜索才能连接蓝牙，此时报错10003，进行蓝牙搜索（ps:原因可能是系统中将手机蓝牙关闭导致连接状态不能改为断开，导致下次无法连接同一个设备）
			    var timeId = setTimeout(function () {
			      _stopBluetoothDevicesDiscovery();
			      callback(false, "timout")
			    }, 5000); // 最多搜索5s
			    searchBluetooth(function (res) {
					console.log('部分android手机特殊情况下需要重新搜索才能连接蓝牙',res)
			      if (res.devices === undefined || res.devices === null) {
			        return;
			      }
			      for (var i = 0; i < res.devices.length; i++) {
			        if (res.devices[i] && res.devices[i].deviceId == deviceId) { // 搜索到该设备 
			          console.log("searchDeviceAndReConnect：find device and re connect");
			          clearTimeout(timeId);
			          _stopBluetoothDevicesDiscovery() // 停止搜索
			          callback(true, "find device");// 找到设备，在回调函数中连接蓝牙
			          break;
			        }
			      }
			    }, function (res) {
			      clearTimeout(timeId);
			      _stopBluetoothDevicesDiscovery() // 停止搜索
			      callback(false, "searchBluetooth fail")
			    });
			  }
			if (res.errno === 1509007) {
				// 已连接
				uni.showToast({
					title: '已连接',
					icon: 'none',
					duration: 1200
				})
			} else {
				globalBlue.isConnect = false;
			}
			console.log('createBLEConnection fail', res)
		}
	})
};
// 连接蓝牙设备
const createBLEConnection = (e) => {
	clearTimeout(deviceTimer);
	console.log('currentDevice@@3',currentDevice)
	if (!currentDevice) {
		uni.showToast({
			title: '请选择蓝牙设备',
			icon: 'none',
			duration: 1000
		})
		return
	}
	if (!bluetoothOpen) {
		// 连接的时候需要判断蓝牙适配器是否初始化
		// 打开蓝牙适配器 搜索蓝牙设备
		// 后续蓝牙操作依赖适配器
		uni.openBluetoothAdapter({
			success: (res) => {
				console.log('openBluetoothAdapter success', res)
				bluetoothOpen = trues
				deviceTimer=setTimeout(()=>{
					console.log('currentDevice@@4',currentDevice)
					console.log('currentDevice@@4')
					_createBLEConnection(currentDevice)
				},1000)
				// _createBLEConnection(currentDevice)
			},
			fail: (res) => {
				uni.showToast({
					title: '打开蓝牙失败，请检查后重试',
					icon: 'none',
					duration: 1000
				})
				return
			}
		})
	} else {
		console.log('currentDevice@@5',currentDevice)
		console.log('currentDevice@@5')
		_createBLEConnection(currentDevice)
	}
};

// 主动停止搜索蓝牙设备
const _stopBluetoothDevicesDiscovery = () => {
	uni.stopBluetoothDevicesDiscovery({
		complete: () => {
			discovering = false
		}
	})
};

// 获取蓝牙低功耗设备所有服务 (service)
const _getBLEDeviceServices = (deviceId) => {
	uni.getBLEDeviceServices({
		deviceId,
		success: (res) => {
			console.log('getBLEDeviceServices', res)
			for (let i = 0; i < res.services.length; i++) {
				if (res.services[i].isPrimary) {
					_getBLEDeviceCharacteristics(deviceId, res.services[i].uuid)
					return
				}
			}
		}
	})
};
// 获取蓝牙特征值
const _getBLEDeviceCharacteristics = (deviceId, serviceId) => {
	uni.getBLEDeviceCharacteristics({
		deviceId,
		serviceId,
		success: (res) => {
			console.log('getBLEDeviceCharacteristics success', res.characteristics)
			// 这里会存在特征值是支持write，写入成功但是没有任何反应的情况
			// 只能一个个去试
			for (let i = 0; i < res.characteristics.length; i++) {
				const item = res.characteristics[i]
				if (item.properties.write) {
					const device = Object.assign(currentDevice, {
						serviceId: currentDevice.deviceId,
						characteristicId: '000018F0-0000-1000-8000-00805F9B34FB'
					});
					connected = true
					currentDevice = device
					uni.setStorageSync(LAST_CONNECTED_DEVICE, device)
					break;
				}
			}
		},
		fail(res) {
			console.error('getBLEDeviceCharacteristics', res)
		}
	})
};
// 执行写程序
const _writeBLECharacteristicValue = (buffer) => {
	const deviceId = currentDevice.deviceId
	const serviceId = currentDevice.serviceId
	const characteristicId = currentDevice.characteristicId
	console.log(deviceId, serviceId, characteristicId)
	return new Promise((resolve, reject) => {
		uni.writeBLECharacteristicValue({
			deviceId,
			serviceId: '49535343-FE7D-4AE5-8FA9-9FAFD205E455',
			characteristicId: '49535343-8841-43F4-A8D4-ECBE34729BB3',
			value: buffer,
			success(res) {
				console.log('writeBLECharacteristicValue success', res)
				resolve();
			},
			fail(res) {
				console.log('writeBLECharacteristicValue fail', res)
				reject(res);
			}
		})
	})
};