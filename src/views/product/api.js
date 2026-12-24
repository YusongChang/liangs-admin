/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/products/infor', data),
  read: (params = {}) => request.get('/products/infor', { params }),
  update: data => request.put(`/products/infor`, data),
  delete: id => request.delete(`/products/infor/delete/${id}`),
  batchCreate: data => request.post('/products/infor/batch', data),

  readCategory: (params = {}) => request.get('/products/category', { params }),
  readFlavour: (params = {}) => request.get('/products/flavour', { params }),
  readSpec: (params = {}) => request.get('/products/spec', { params }),
  readInventory: (params = {}) => request.get('/products/inventory', { params }),

  readPurchase: (params = {}) => request.get('/products/purchase', { params }),
  updatePurchase: data => request.put(`/products/purchase/update`, data)
}
