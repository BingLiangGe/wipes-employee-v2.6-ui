import Vue from 'vue';
import App from './App';
import './uni.promisify.adaptor';
import uView from '@/uni_modules/uview-ui';
import { RouterMount, router } from './router';
import store from './store';
import MinCache from './common/util/MinCache.js';
import tip from './common/util/tip.js';
import configService from './common/service/config.service.js';
import { http } from '@/common/service/service.js';
import './filter';
// 引入mescroll插件
import MescrollBody from '@/components/mescroll-uni/mescroll-body.vue';
import MescrollUni from '@/components/mescroll-uni/mescroll-uni.vue';
Vue.component('mescroll-body', MescrollBody);
Vue.component('mescroll-uni', MescrollUni);

// 引入自定义Loading
import ILoading from '@/components/iLoaing/iLoaing.vue';
Vue.component('i-loading', ILoading);

Vue.use(uView);
Vue.use(router);

// 注册缓存器
Vue.use(MinCache, { timeout: 6 });

// store
Vue.prototype.$store = store;
// tip
Vue.prototype.$tip = tip;


// config
Vue.prototype.$config = configService;

// request请求

Vue.prototype.$http = http;

Vue.config.productionTip = false;
uni.$u.config.unit = 'rpx';
App.mpType = 'app';

const app = new Vue({
  ...App,
});
const globalBlue = Vue.observable({
  isConnect: false,
  blueWeight: 0,
  noticeList: [],
});
export default globalBlue;
// #ifdef H5
RouterMount(app, router, '#app');
// #endif

// #ifndef H5
app.$mount(); // 为了兼容小程序及app端必须这样写才有效果
// #endif
