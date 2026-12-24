/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/routes', data),
  read: (params = {}) => request.get('/routes', { params }),
  update: data => request.put(`/routes`, data),
  delete: id => request.delete(`/routes/delete/${id}`),

  updateSort: data => request.put(`/routes/sort`, data),
  deleteSort: data => request.post(`/routes/sort/delete`, data),
}