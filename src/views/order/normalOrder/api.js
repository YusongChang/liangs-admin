/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/normalOrder', data),
  read: (params = {}) => request.get('/normalOrder', { params }),
  update: data => request.put(`/normalOrder`, data),
  delete: id => request.delete(`/normalOrder/delete/${id}`),

  readCustomers: () => request.get('/customer'),
  readRoutes: () => request.get('/routes'),
}