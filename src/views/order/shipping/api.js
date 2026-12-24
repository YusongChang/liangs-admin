/**********************************
 * @Author: YuSong
 * @LastEditor: YuSong
 * @LastEditTime: 2024/11/01 16:50:00
 * @Email: soholifeguy@gmail.com
 * Copyright © 2024 YuSong(育崧) | soholifeguy@gmail.com
 **********************************/

import { request } from '@/utils'

export default {
  read: (params = {}) => request.get('/shippingTotal', { params }),
  readRoutes: () => request.get('/routes'),
}
