/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  create: data => request.post('/products/category', data),
  read: (params = {}) => request.get('/products/category', { params }),
  update: data => request.put(`/products/category`, data),
  delete: id => request.delete(`/products/category/delete/${id}`),
  updateSort: data => request.put(`/products/category/sort`, data),

  createFlavour: data => request.post('/products/flavour', data),
  readFlavour: (params = {}) => request.get('/products/flavour', { params }),
  updateFlavour: data => request.put(`/products/flavour`, data),
  deleteFlavour: id => request.delete(`/products/flavour/delete/${id}`),

  createSpec: data => request.post('/products/spec', data),
  readSpec: (params = {}) => request.get('/products/spec', { params }),
  updateSpec: data => request.put(`/products/spec`, data),
  deleteSpec: id => request.delete(`/products/spec/delete/${id}`)
}
