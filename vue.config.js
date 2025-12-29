/*
 * @Author: gusiyong
 * @Date: 2021-12-14 10:43:47
 * @Description: 文件描述
 * @LastEditors: gusiyong
 * @LastEditTime: 2022-05-12 22:29:15
 * @LastEditDesc: 最后一次修改描述
 * @FilePath: \direct-broadcast-uniapp\vue.config.js
 */
const TransformPages = require('uni-read-pages');

const UniPackageOptimization = require('subpackage-optimize');
const pro = process.env.NODE_ENV === 'production'; // 判断生产环境

const {
	webpack,
} = new TransformPages();
module.exports = {
	/* === dev 代理配置 === */
	devServer: {
		hot: true, // 热加载
		host: '0.0.0.0', // ip地址
		port: 8085, // 端口
		https: false, // false关闭https，true为开启
		open: true, // 自动打开浏览器
		proxy: {
			'^/api': {
				target: 'http://47.243.182.57',
				changeOrigin: true,
				pathRewrite: {
					'^/taodian/tdApi': '/tdApi',
				},
			},
		},
	},
	configureWebpack: config => {
		// 微信小程序打包优化
		// 需要其他平台小程序打包优化增加判断就可以了
		// if (process.env.UNI_PLATFORM === "mp-weixin" && pro) {
		// 	config.plugins.push(new UniPackageOptimization(['components'], []))
		// }
		config.plugins.push(new webpack.DefinePlugin({
			ROUTES: webpack.DefinePlugin.runtimeValue(() => {
				const tfPages = new TransformPages({
					includes: ['path', 'name', 'aliasPath', 'meta'],
				});
				return JSON.stringify(tfPages.routes);
			}, true),
		}))
	},
	// transpileDependencies: ['uview-ui'],
	lintOnSave: false, // eslint-loader 是否在保存的时候检查 安装@vue/cli-plugin-eslint有效
	// configureWebpack: {
	// 	plugins: [
	// 		new webpack.DefinePlugin({
	// 			ROUTES: webpack.DefinePlugin.runtimeValue(() => {
	// 				const tfPages = new TransformPages({
	// 					includes: ['path', 'name', 'aliasPath', 'meta'],
	// 				});
	// 				return JSON.stringify(tfPages.routes);
	// 			}, true),
	// 		}),
	// 	],
	// },
};