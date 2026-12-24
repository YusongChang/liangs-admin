/**********************************
 * @Author: Ronnie Zhang
 * @LastEditor: Ronnie Zhang
 * @LastEditTime: 2023/12/05 21:29:27
 * @Email: zclzone@outlook.com
 * Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/announcement', data),
  read: (params = {}) => request.get('/announcement', { params }),
  update: data => request.put(`/announcement/update`, data),
  delete: id => request.delete(`/announcement/delete/${id}`),

  readRoutes: () => request.get('/routes'),
}
