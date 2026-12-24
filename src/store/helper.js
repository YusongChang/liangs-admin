import api from '@/api'
import { basePermissions } from '@/settings'
import { useUserStore } from './modules'

export async function getUserInfo() {
  const res = await api.getUser()
  const { id, username, roles } = res || {}
  return {
    id,
    username,
    // avatar: profile?.avatar,
    // nickName: profile?.nickName,
    // gender: profile?.gender,
    // address: profile?.address,
    // email: profile?.email,
    roles,
    // currentRole,
  }
}

export async function getPermissions() {
  const userStore = useUserStore()
  const role_id = userStore.userInfo.roles[0].id
  let asyncPermissions = []
  try {
    const res = await api.getRolePermissions({ role_id: role_id })
    // const data = JSON.parse(res?.data || []);
    await setMenuProp(res)
    asyncPermissions = res
  }
  catch (error) {
    console.error(error)
  }
  return asyncPermissions
  // return basePermissions.concat(asyncPermissions) // 關閉外嵌連接
}

/**
 * 填充選單屬性
 * @param {Array} menu 
 */
async function setMenuProp(menu) {
  const codes = {
    NormOrd: '/src/views/order/normalOrder/index.vue',
    PreOrd: '/src/views/order/preOrder/index.vue',
    OrdRec: '/src/views/order/record/index.vue',
    ShipTotal: '/src/views/order/shipping/index.vue',
    RouteMgt: '/src/views/order/routeManage/index.vue',
    ShopInfo: '/src/views/customer/infor/index.vue',
    RouteTime: '/src/views/customer/route/index.vue',
    ProductInfo: '/src/views/product/index.vue',
    TodayLeft: '/src/views/product/todayLeft.vue',
    Purchase: '/src/views/product/purchase.vue',
    Bill: '/src/views/bill/index.vue',
    Supplier: '/src/views/supplier/index.vue',
    RoleMgt: '/src/views/pms/role/index.vue',
    UserMgt: '/src/views/pms/user/index.vue',
    ProductSet: '/src/views/pms/product/index.vue',
    Statistic: '/src/views/pms/statistic/index.vue',
    Revenue: '/src/views/pms/revenue/index.vue',
    Announce: '/src/views/pms/announcement/index.vue',
    Invoice: '/src/views/pms/invoice/index.vue'
  }
  const icons = {
    Order: 'i-fe:truck',
    NormOrd: 'i-lsicon:work-order-info-filled',
    PreOrd: 'i-fa:exclamation',
    OrdRec: 'i-ri:file-history-line',
    ShipTotal: 'i-tabler:package-export',
    RouteMgt: 'i-icon-park-outline:schedule',
    Customers: 'i-fe:information-desk-customer',
    ShopInfo: 'i-fe:building-shop-regular',
    RouteTime: 'i-fe:point-on-map-perspective-outline',
    Product: 'i-fe:quill-paper',
    ProductInfo: 'i-tabler:packages',
    TodayLeft: 'i-tabler:packages',
    Purchase: 'i-tabler:packages',
    Bill: 'i-dashicons:money-alt',
    Supplier: 'i-material-symbols:perm-device-information-outline',
    SysMgt: 'i-fe:grid',
    RoleMgt: 'i-fe:user-check',
    UserMgt: 'i-fe:user',
    ProductSet: 'i-tdesign:bread',
    Statistic: 'i-lsicon:report-outline',
    Revenue: 'i-solar:chart-2-broken',
    Announce: 'i-icon-park:message-unread',
    Invoice: 'i-hugeicons:invoice-03'
  }
  menu.forEach(item => {
    item.icon = icons[item.code]

    if (item?.children.length) {
      item?.children.forEach(ch => {
        ch.icon = icons[ch.code]
        ch.component = codes[ch.code] !== undefined ? codes[ch.code] : null
      })
    } else {
      item.component = codes[item.code] !== undefined ? codes[item.code] : null
    }
  });
}
