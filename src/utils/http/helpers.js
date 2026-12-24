/**********************************
 * @FilePath: helpers.js
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/04 22:46:22
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import { useAuthStore } from '@/store'

let isConfirming = false
export function resolveResError(code, message, needTip = true) {
  switch (code) {
    case 401:
      if (isConfirming || !needTip)
        return
      isConfirming = true
      $dialog.confirm({
        title: '提示',
        type: 'info',
        content: '登入已過期，是否重新登入？',
        confirm() {
          useAuthStore().logout()
          window.$message?.success('已登出')
          isConfirming = false
        },
        cancel() {
          isConfirming = false
        },
      })
      return false
    case 11007:
    case 11008:
      if (isConfirming || !needTip)
        return
      isConfirming = true
      $dialog.confirm({
        title: '提示',
        type: 'info',
        content: `${message}，是否重新登入?`,
        confirm() {
          useAuthStore().logout()
          window.$message?.success('已登出')
          isConfirming = false
        },
        cancel() {
          isConfirming = false
        },
      })
      return false
    case 403:
      message = '請求被拒絕'
      break
    case 404:
      message = '請求資源不存在'
      break
    case 500:
      message = message ?? '伺服器發生異常'
      break
    default:
      message = message ?? `【${code}】: 未知異常!`
      break
  }
  needTip && window.$message?.error(message)
  return message
}
