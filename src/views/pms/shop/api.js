/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:29:27
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/shop/permissions', data),
  read: (params = {}) => request.get('/shop/permissions/page', { params }),
  update: data => request.patch(`/shop/permissions/${data.id}`, data),
  delete: id => request.delete(`/shop/permissions/${id}`),

  getAllShopPermissions: () => request.get('/permission/tree'),
}
