/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request, blobRequest } from '@/utils'

export default {
  create: data => request.post('/payable/collect', data),
  read: (params = {}) => request.get('/payable', { params }),
  update: data => request.put(`/payable/update`, data),
  readReport: (params = {}) => blobRequest.get('/payable/report', { params }),

  createInvoice: data => request.post('/payable/invoice/create', data),
  destoryInvoice: data => request.post('/payable/invoice/destory', data),
  readInvoice: (params = {}) => blobRequest.get('/payable/invoice', { params }),

  readRoutes: () => request.get('/routes')
}