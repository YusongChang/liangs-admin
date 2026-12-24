/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/customer', data),
  read: (params = {}) => request.get('/customer', { params }),
  update: data => request.put(`/customer`, data),
  delete: id => request.delete(`/customer/delete/${id}`),
  uploadFile: data => request.post(`customer/upload`, data),

  updateProduct: data => request.put(`/customer/product`, data),
  deleteProduct: id => request.delete(`/customer/product/${id}`),

  readRoutes: () => request.get('/routes'),
  readProducts: () => request.get('/products/infor')
}
