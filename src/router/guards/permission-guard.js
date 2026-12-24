/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:25:07
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import { useAuthStore, usePermissionStore, useUserStore } from '@/store'
import { getPermissions, getUserInfo } from '@/store/helper'

const WHITE_LIST = ['/login', '/404']
export function createPermissionGuard(router) {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore()
    const token = authStore.accessToken

    /** 没有token */
    if (!token) {
      if (WHITE_LIST.includes(to.path))
        return true
      return { path: 'login', query: { ...to.query, redirect: to.path } }
    }

    const userStore = useUserStore()
    const permissionStore = usePermissionStore()

    if (!userStore.userInfo) {
      // const [user, permissions] = await Promise.all([getUserInfo(), getPermissions()])
      const user = await getUserInfo();
      userStore.setUser(user)
      const permissions = await getPermissions();
      permissionStore.setPermissions(permissions)
      const routeComponents = import.meta.glob('@/views/**/*.vue')
      permissionStore.accessRoutes.forEach((route) => {
        route.component = routeComponents[route.component] || undefined
        !router.hasRoute(route.name) && router.addRoute(route)
      })
      return { ...to, replace: true }
    }

    const routes = router.getRoutes()
    const homeRoute = routes.filter((rt) => rt.name === 'NormOrd'); // 取得預設頁面
    const home = homeRoute.length ? homeRoute[0] : routes[0] // 若無預設頁面則預設第一個路由
    
    // 有token的情况   
    if (to.path === '/login')
      return { path: home.path }
    if (WHITE_LIST.includes(to.path))
      return true
    
    // 有授權
    if (routes.find(route => route.name === to.name))
      return true
    else
      return { path: home.path }

    // 判断是无权限还是404
    // const { data: hasMenu } = await api.validateMenuPath(to.path)
    // return hasMenu
    //   ? { name: '403', query: { path: to.fullPath }, state: { from: 'permission-guard' } }
    //   : { name: '404', query: { path: to.fullPath } }
  })
}
