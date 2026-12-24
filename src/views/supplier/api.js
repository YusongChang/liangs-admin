/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/supplier', data),
  read: (params = {}) => request.get('/supplier', { params }),
  update: data => request.put(`/supplier/update`, data),
  delete: id => request.delete(`/supplier/delete/${id}`),
  uploadFile: data => request.post(`supplier/batch`, data)
}