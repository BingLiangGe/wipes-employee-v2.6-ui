import modules from "./modules";
import { RouterMount, createRouter, runtimeQuit } from 'uni-simple-router';
import { ACCESS_TOKEN } from "@/common/util/constants.js";
import store from '@/store';

const router = createRouter({
  h5: {
    vueRouterDev: false,
    mode: 'hash',
  },
  // APP: {
  //   loddingPageHook: (view) => {
  //     plus.navigator.closeSplashscreen();
  //     view.show();
  //     view.drawBitmap(
  //       '/static/start.gif',
  //       {},
  //       {
  //         top: '0',
  //         left: '0',
  //         width: '100vw',
  //         height: '100vh',
  //       }
  //     );
  //   },
  // },
  platform: process.env.VUE_APP_PLATFORM,
  routerErrorEach: ({ type, msg }) => {
    console.log({ type, msg });
    // #ifdef APP-PLUS
    if (type === 3) {
      router.$lockStatus = false;
      runtimeQuit();
    }
    // #endif
  },
  routes: [...ROUTES],
});

const NO_NEED_LOGIN_URLS = ['/pages/login', '/pages/protocol'];

//全局路由前置守卫
router.beforeEach((to, from, next) => {
  const index = NO_NEED_LOGIN_URLS.findIndex((elem) => to.path.includes(elem));
  if (index !== -1) {
    next();
    return;
  }
 
  if (store.getters.token) {
    next();
    return;
  }
  next();
  // next({ path: '/pages/login/login', NAVTYPE: 'replaceAll' });
});
// 全局路由后置守卫
router.afterEach((to, from) => {
  console.log('跳转结束');
});

const ROUTER_SWITCH = [
  '/pages/shop/index/index',
  '/pages/news/news-hot/news-hot',
  '/pages/message/message-list/message-list',
  '/pages/center/index/index',
];

function routerNext(route) {
  if (ROUTER_SWITCH.includes(route.path)) {
    router.pushTab(route);
  } else {
    router.push(route);
  }
}

export { router, RouterMount, routerNext };
