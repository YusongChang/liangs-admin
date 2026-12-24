<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="primary" @click="handleCreate">
          新增店家
        </NButton>
        <!-- <NButton type="primary" @click="handleImport">
          批次新增
        </NButton> -->
      </n-flex>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :get-data="api.read"
      :remote="false">
      <MeQueryItem label="店名" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入店名" clearable />
      </MeQueryItem>
      <MeQueryItem label="客編" :label-width="50">
        <n-input v-model:value="queryItems.gui_number" type="text" placeholder="請輸入統一編號" clearable />
      </MeQueryItem>
      <MeQueryItem label="聯絡人" :label-width="50">
        <n-input v-model:value="queryItems.contact_person" type="text" placeholder="請輸入聯絡人" clearable />
      </MeQueryItem>
      <MeQueryItem label="手機" :label-width="50">
        <n-input v-model:value="queryItems.cellphone_number" type="text" placeholder="請輸入手機 0932-XXXXXX" clearable />
      </MeQueryItem>
      <MeQueryItem label="市話" :label-width="50">
        <n-input v-model:value="queryItems.telephone_number" type="text" placeholder="請輸入市話 53XXXXX" clearable />
      </MeQueryItem>
      <MeQueryItem label="路線" :label-width="50">
        <n-select v-model:value="queryItems.call_time_select" :options="call_time_options" clearable />
      </MeQueryItem>
      <MeQueryItem label="狀態" :label-width="50">
        <n-select v-model:value="queryItems.order_status" :options="order_status_options" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form v-if="['add', 'edit'].includes(modalAction)" ref="modalFormRef" label-placement="left" label-align="left"
        :label-width="120" :model="modalForm" :rules="rules">
        <n-form-item label="名稱" path="name">
          <n-input v-model:value="modalForm.name" clearable />
        </n-form-item>
        <n-form-item :label="'主要聯絡人'" path="contact_person">
          <n-input v-model:value="modalForm.contact_person" clearable />
        </n-form-item>
        <n-form-item :label="'手機'" path="cellphone_number">
          <n-input v-model:value="modalForm.cellphone_number" clearable placeholder="0937-123XXX" />
        </n-form-item>
        <n-form-item :label="'市話'" path="telephone_number">
          <n-input v-model:value="modalForm.telephone_number" clearable placeholder="05-523XXXX"
            @update:value="handleAccount" />
        </n-form-item>
        <n-form-item :label="'地址'" path="address">
          <n-input v-model:value="modalForm.address" clearable />
        </n-form-item>
        <n-form-item :label="'次要聯絡人 1'" path="contact_person_1">
          <n-input v-model:value="modalForm.contact_person_1" clearable />
        </n-form-item>
        <n-form-item :label="'手機'" path="cellphone_number_1">
          <n-input v-model:value="modalForm.cellphone_number_1" clearable placeholder="0937-123XXX" />
        </n-form-item>
        <n-form-item :label="'次要聯絡人 2'" path="contact_person_2">
          <n-input v-model:value="modalForm.contact_person_2" clearable />
        </n-form-item>
        <n-form-item :label="'手機'" path="cellphone_number_2">
          <n-input v-model:value="modalForm.cellphone_number_2" clearable placeholder="0937-123XXX" />
        </n-form-item>
        <n-form-item :label="'路線/叫貨時段'" path="call_time_select">
          <n-select v-model:value="modalForm.call_time_select" :options="call_time_options" clearable />
        </n-form-item>
        <n-form-item label="籃子樣式" path="bagStyle">
          <n-radio-group v-model:value="modalForm.bagStyle">
            <n-space>
              <n-radio :checked="modalForm.bagStyle === '1'" value='1' label="有洞"></n-radio>
              <n-radio :checked="modalForm.bagStyle === '0'" value='0' label="無洞"></n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item>
        <n-form-item :label="'統一編號'" path="gui_number">
          <n-input v-model:value="modalForm.gui_number" clearable />
        </n-form-item>
        <!-- <n-form-item :label="'發票載具'" path="invoice_carrier">
          <n-input v-model:value="modalForm.invoice_carrier" clearable />
        </n-form-item> -->
        <!-- <n-form-item :label="'會員等級'" path="level">
          <n-select v-model:value="modalForm.level.id" :options="level_options" clearable />
        </n-form-item> -->
        <n-form-item :label="'休息日'" path="break_day">
          <n-select v-model:value="modalForm.break_day" multiple :options="break_day_options" clearable />
        </n-form-item>
        <n-form-item v-if="['add', 'edit'].includes(modalAction)" :label="'APP 帳號(市話)'" path="app_account">
          <n-input v-model:value="modalForm.app_account" readonly :disabled="['edit'].includes(modalAction)"
            placeholder="請輸入市話" />
        </n-form-item>
        <n-form-item :label="['add'].includes(modalAction) ? 'APP 密碼' : '新密碼'" path="app_password">
          <n-input v-model:value="modalForm.app_password" type="password" show-password-on="click" clearable
            :readonly="isPasswordReadonly" @focus="isPasswordReadonly = false"
            @blur="!modalForm.app_password ? isPasswordReadonly = true : ''"
            :placeholder="modalAction === 'add' ? '未填則預設 000000' : '請輸入新密碼'" />
        </n-form-item>
        <n-form-item :label="['add'].includes(modalAction) ? '確認 APP 密碼' : '確認新密碼'" path="app_password_confirm">
          <n-input v-model:value="modalForm.app_password_confirm" type="password" show-password-on="click" clearable
            :readonly="isPasswordReadonly" @focus="isPasswordReadonly = false"
            @blur="!modalForm.app_password_confirm ? isPasswordReadonly = true : ''" :placeholder="'請再次輸入密碼'" />
        </n-form-item>
        <n-form-item :label="['add'].includes(modalAction) ? '帳款密碼' : '新帳款密碼'" path="app_payment_password">
          <n-input v-model:value="modalForm.app_payment_password" type="password" show-password-on="click" clearable
            :readonly="isPasswordReadonly" @focus="isPasswordReadonly = false"
            @blur="!modalForm.app_payment_password ? isPasswordReadonly = true : ''"
            :placeholder="modalAction === 'add' ? '未填則預設 000000' : '請輸入新帳款密碼'" />
        </n-form-item>
        <n-form-item :label="['add'].includes(modalAction) ? '確認帳款密碼' : '確認新帳款密碼'" path="app_payment_password_confirm">
          <n-input v-model:value="modalForm.app_payment_password_confirm" type="password" show-password-on="click"
            clearable :readonly="isPasswordReadonly" @focus="isPasswordReadonly = false"
            @blur="!modalForm.app_payment_password_confirm ? isPasswordReadonly = true : ''"
            :placeholder="'請再次輸入帳款密碼'" />
        </n-form-item>
        <NButton type='primary' class="mr-10" @click="handleAddProduct">
          <i class="i-ic:baseline-plus w-18 h-18"></i>
          可訂商品
        </NButton>
        <NDataTable :columns="productColumns" :data="modalForm.product_items" class="mt-10">
          <template #empty>
            <span class="text-red">尚未新增商品</span>
          </template>
        </NDataTable>
      </n-form>
      <n-list v-else-if="modalAction === 'view'">
        <n-list-item>
          <n-space vertical>
            <n-space>
              <span>店名:</span>
              <span>{{ modalForm.name }}</span>
            </n-space>
            <n-space>
              <span>主要聯絡人:</span>
              <span> {{ modalForm.contact_person }}</span>
            </n-space>
            <n-space>
              <span>手機:</span>
              <span>{{ modalForm.cellphone_number }}</span>
            </n-space>
            <n-space>
              <span>市話:</span>
              <span>{{ modalForm.telephone_number }}</span>
            </n-space>
            <n-space>
              <span>地址:</span>
              <span>{{ modalForm.address }}</span>
            </n-space>
            <n-space>
              <span>次要聯絡人1:</span>
              <span> {{ modalForm.contact_person_1 }}</span>
            </n-space>
            <n-space>
              <span>手機:</span>
              <span>{{ modalForm.cellphone_number_1 }}</span>
            </n-space>
            <n-space>
              <span>次要聯絡人2:</span>
              <span> {{ modalForm.contact_person_2 }}</span>
            </n-space>
            <n-space>
              <span>手機:</span>
              <span>{{ modalForm.cellphone_number_2 }}</span>
            </n-space>
            <n-space>
              <span>路線/叫貨時段:</span>
              <n-space vertical>
                {{ routeAndTime }}
              </n-space>
            </n-space>
            <n-space>
              <span>籃子樣式:</span>
              <span>{{ bagStyleText }}</span>
            </n-space>
            <n-space>
              <span>統一編號:</span>
              <span>{{ modalForm.gui_number }}</span>
            </n-space>
            <!-- <n-space>
              <span>會員等級:</span>
              <span>{{ modalForm.level.name }}</span>
            </n-space> -->
            <n-space>
              <span>休息日:</span>
              <span> {{ toBreakDayText(modalForm.break_day) }}</span>
            </n-space>
            <n-space>
              <span>APP 帳號(市話):</span>
              <span>{{ modalForm.app_account }}</span>
            </n-space>
          </n-space>
          <NDataTable :columns="viewProductColumns" :data="modalForm.product_items" class="mt-10" />
        </n-list-item>
      </n-list>
      <template v-if="modalAction === 'view'" #footer></template>
    </MeModal>

    <MeModal ref="modalProductRef" width="520px">
      <n-form ref="modalProductFormRef" label-placement="left" label-align="left" :label-width="80"
        :model="modalProductForm" :rules="rules">
        <n-form-item v-if="['add'].includes(modalProductAction)" label="名稱" path="product_item_id">
          <n-select v-model:value="modalProductForm.product_item_id" :options="item_price_options" filterable clearable
            @update:value="updateItem" />
        </n-form-item>
        <n-form-item v-else label="名稱">
          <n-input v-model:value="modalProductForm.name" disabled />
        </n-form-item>
        <n-form-item label="單價" path="unit_price">
          <n-input-number v-model:value="modalProductForm.unit_price" class="w-100%" :min="0" :precision="1" :step="0.1"
            clearable />
        </n-form-item>
        <n-form-item label="上限" path="limit_qt">
          <n-input-number v-model:value="modalProductForm.limit_qt" class="w-100%" />
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalImportRef" width="520px">
      <n-upload class="mx-auto w-[75%] p-20 text-center" :custom-request="customRequest" :show-file-list="true"
        accept=".xlsx,.csv" :max="1">
        <n-button>匯入 csv 檔案</n-button>
      </n-upload>
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable } from 'naive-ui'
import api from './api'

const $table = ref(null)
const queryItems = ref({})
const formData = new FormData()
const call_time_options = ref([])
const item_price_options = ref([])
const isPasswordReadonly = ref(true)

onMounted(() => {
  $table.value?.handleSearch()
  routeList()
  productList()
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleAdd: openAddModal,
  handleEdit,
  handleView,
  handleDelete,
} = useCrud({
  name: '店家',
  initForm: { id: null, bagStyle: null, level: { id: null, name: null }, product_items: [] },
  doCreate: (form) => {
    const { app_password_confirm, app_payment_password_confirm, ...payload } = form
    return api.create(payload)
  },
  doDelete: api.delete,
  doUpdate: (form) => {
    const { app_password_confirm, app_payment_password_confirm, ...payload } = form
    return api.update(payload)
  },
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalProductRef,
  modalFormRef: modalProductFormRef,
  modalForm: modalProductForm,
  modalAction: modalProductAction,
  handleAdd: handleAddProduct,
  handleEdit: handleEditProduct,
  handleDelete: handleDeleteProduct,
} = useCrud({
  name: '可訂商品',
  initForm: { noValidate: false },
  doCreate: handleAdded,
  doDelete: handleDeleteItem,
  doUpdate: handleEditItem,
  refresh: () => { }
})

const {
  modalRef: modalImportRef,
  handleAdd: handleImport
} = useCrud({
  name: '店家(批次)',
  doCreate: handleUpload,
  refresh: () => $table.value?.handleSearch(),
})

const rules =
{
  name: [
    {
      required: true,
      message: '請輸入店家名稱',
      trigger: ['input', 'blur']
    }],
  contact_person: [
    {
      required: true,
      message: '請輸入聯絡人',
      trigger: ['input', 'blur']
    }
  ],
  contact_person_1: [
    {
      required: false,
      validator(rule, value) {
        if (value?.length < 2) {
          return new Error('請輸入完整姓名')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  contact_person_2: [
    {
      required: false,
      validator(rule, value) {
        if (value?.length < 2) {
          return new Error('請輸入完整姓名')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  cellphone_number: [
    {
      required: true,
      validator(rule, value) {
        if (!value) {
          return new Error('請輸入手機號碼')
        } else if (!/^09\d{2}-\d{6}$/.test(value)) {
          return new Error('手機號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  cellphone_number_1: [
    {
      required: false,
      validator(rule, value) {
        if (!value) {
          return true
        } else if (!/^09\d{2}-\d{6}$/.test(value)) {
          return new Error('手機號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  cellphone_number_2: [
    {
      required: false,
      validator(rule, value) {
        if (!value) {
          return true
        } else if (!/^09\d{2}-\d{6}$/.test(value)) {
          return new Error('手機號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  telephone_number: [
    {
      required: true,
      validator(rule, value) {
        if (!value) {
          return new Error('請輸入市話號碼')
        } else if (!/^0\d{1}-\d{7,8}$/.test(value)) {
          return new Error('市話號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  address: [{
    required: true,
    message: '請輸入地址',
    trigger: ['input', 'blur']
  }],
  app_account: [{
    required: true,
    message: '請輸入帳號',
    trigger: ['input', 'blur']
  }],
  app_password: [{
    required: false,
    validator(rule, value) {
      if (value?.length && value?.length < 6) {
        return new Error('密碼不得少於 6 碼')
      } else if (value?.length && value?.length > 12) {
        return new Error('密碼不得超過 12 碼')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  app_payment_password: [{
    required: false,
    validator(rule, value) {
      if (value?.length && value?.length < 6) {
        return new Error('帳款密碼不得少於 6 碼')
      } else if (value?.length && value?.length > 12) {
        return new Error('帳款密碼不得超過 12 碼')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  app_password_confirm: [{
    required: false,
    validator(rule, value) {
      const pwd = modalForm.value.app_password
      if (pwd?.length && value !== pwd) {
        return new Error('確認密碼與新密碼不一致')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  app_payment_password_confirm: [{
    required: false,
    validator(rule, value) {
      const pwd = modalForm.value.app_payment_password
      if (pwd?.length && value !== pwd) {
        return new Error('確認帳款密碼與新帳款密碼不一致')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  call_time_select: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇叫貨時段')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  break_day: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇休息日')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  gui_number: [{
    required: false,
    message: '請輸入統一編號',
    trigger: ['input', 'blur']
  }],
  bagStyle: [{
    required: true,
    message: '請選擇籃子樣式',
    trigger: ['input', 'blur']
  }],
  product_item_id: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇產品')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  unit_price: [{
    required: true,
    validator(rule, value) {
      if (value === undefined || value === null) {
        return new Error('請輸入單價')
      } else if (!/^\d+(\.\d)?$/.test(value)) {
        return new Error('單價必須是正整數或小數一位')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  limit_qt: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請輸入上限')
      } else if (!/^\d*$/.test(value)) {
        return new Error('數量必須是正整數')
      }
      return true
    },
    trigger: ['input', 'blur']
  }]
}

const columns = [
  { title: '店名', key: 'name', width: 60, ellipis: ({ tooltip: true }) },
  {
    title: '狀態', key: 'order_status', width: 30, render(row) {
      let text = '';
      if (row.order_status === 1) {
        text = '已叫貨'
      } else {
        if (row.order_status === 2) {
          text = '休假日'
        } else {
          text = '未叫貨'
        }
      }
      return text;
    }
  },
  {
    title: '籃子樣式', key: 'bagStyle', width: 40, render(row) {
      return `${row.bagStyle}` === '1' ? '有洞' : '無洞'
    }
  },
  { title: '聯絡人', key: 'contact_person', width: 40 },
  { title: '手機', key: 'cellphone_number', width: 50 },
  { title: '市話', key: 'telephone_number', width: 50 },
  { title: '地址', key: 'address', width: 100 },
  {
    title: '路線/叫貨時段', key: 'call_time_select', width: 100, render(row) {
      const objArr = call_time_options.value.filter(val => row.call_time_select === val.value)
      let textArr = []
      objArr.forEach(el => textArr.push(h('div', el.label)));
      return textArr
    }
  },
  {
    title: '休息日', key: 'break_day', width: 40, render(row) {
      return row.break_day.join(', ')
    }
  },
  { title: 'App 帳號', key: 'app_account', width: 50 },
  {
    title: '詳細資料', key: 'detail', width: 50, render(row) {
      return [
        h(
          NButton,
          {
            size: 'medium',
            type: 'primary',
            text: true,
            onClick: () => handleView(row, '詳細資料')
          },
          { icon: () => h('i', { class: 'i-gg:enter' }) }
        )]
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 50,
    render(row) {
      return [
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            text: true,
            onClick: () => handleEdit(row, '編輯店家')
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:edit-outline' })
          }
        ),

        h(
          NButton,
          {
            size: 'small',
            type: 'error',
            text: true,
            style: 'margin-left: 12px;',
            onClick: () => handleDelete(row.id)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
          },
        )
      ]
    }
  },
]

const productColumns = [
  { title: '名稱', key: 'name', width: 80 },
  {
    title: '單價',
    key: 'unit_price',
    width: 80,
    render(row) {
      return row.unit_price !== null && row.unit_price !== undefined ? Number(row.unit_price).toFixed(1) : ''
    }
  },
  { title: '上限', key: 'limit_qt', width: 80 },
  {
    title: '操作',
    key: 'actions',
    width: 30,
    render(row) {
      return [
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            text: true,
            onClick: () => handleEditProduct(row)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:edit-outline' })
          }
        ),
        h(
          NButton,
          {
            size: 'small',
            type: 'error',
            text: true,
            onClick: () => handleDeleteProduct(row.id)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
          }
        )
      ]
    }
  }
]

const viewProductColumns = [
  { title: '名稱', key: 'name', width: 80 },
  {
    title: '單價',
    key: 'unit_price',
    width: 80,
    render(row) {
      return row.unit_price !== null && row.unit_price !== undefined ? Number(row.unit_price).toFixed(1) : ''
    }
  },
  { title: '上限', key: 'limit_qt', width: 80 }
]

const break_day_options = [
  {
    label: '無',
    value: '無'
  },
  {
    label: '一',
    value: '一'
  },
  {
    label: '二',
    value: '二'
  },
  {
    label: '三',
    value: '三'
  },
  {
    label: '四',
    value: '四'
  },
  {
    label: '五',
    value: '五'
  },
  {
    label: '六',
    value: '六'
  },
  {
    label: '日',
    value: '日'
  },
]

const order_status_options = [
  {
    label: '未叫貨',
    value: 0
  },
  {
    label: '已叫貨',
    value: 1
  },
  {
    label: '休假日',
    value: 2
  }
]

async function routeList() {
  const data = await api.readRoutes()
  const list = [{ label: '--', value: 0 }]
  data.pageData.map(val => {
    const end = new Date(val.call_time_end)
    const endTime = getLocalStringTime(end)
    list.push({ label: `${val.name} ${endTime} 前`, value: val.id })
  })
  call_time_options.value = list
}

async function productList() {
  const data = await api.readProducts()
  const list = []
  data.pageData.map(val => {
    list.push({ label: val.name, value: val.id, default_price: val.default_price })
  })
  item_price_options.value = list
}

const handleCreate = () => {
  openAddModal({ product_items: [] })
}

function updateItem(value) {
  // 更新商品單價
  const updateArr = item_price_options.value.filter((item) => item.value === value)

  if (!updateArr?.length) return

  const item = updateArr[0]
  modalProductForm.value.unit_price = item.default_price
}

async function handleAdded() {
  // 新增可訂商品
  const duplicated = modalForm.value.product_items?.filter(
    val =>
      val.id === modalProductForm.value.product_item_id
  )

  if (duplicated?.length) {
    $message.warning('不能重複新增')
    throw new Error('不能重複新增')
  }

  const productItemArr = item_price_options.value.filter((option) =>
    option.value === modalProductForm.value.product_item_id
  )
  const productItem = productItemArr[0]

  modalForm.value.product_items.push(
    {
      id: productItem.value,
      name: productItem.label,
      unit_price: modalProductForm.value.unit_price,
      limit_qt: modalProductForm.value.limit_qt
    }
  )
}

function handleEditItem(row) {
  // 編輯可訂商品
  modalForm.value.product_items.map(val => {
    if (val.id === row.id) {
      val.unit_price = modalProductForm.value.unit_price
      val.limit_qt = modalProductForm.value.limit_qt
    }
  })
}

function handleDeleteItem(id) {
  // 刪除可訂商品
  modalForm.value.product_items =
    modalForm.value.product_items.filter(val => val.id !== id)
}

function handleUpload() {
  if (!Array.from(formData.keys()).length) {
    $message.error('未選取上傳文件!')
    throw new Error('formData length 0.')
  }
  return api.uploadFile(formData)
}

function customRequest({ file }) {
  formData.append('file', file.file);
}

function getLocalStringTime(date) {
  const time = date ? new Date(date) : null;
  return time ?
    time.toLocaleString('en-US',
      { hour: 'numeric', minute: 'numeric', hour12: false }) +
    (time.getHours() < 12 ? ' AM ' : ' PM ')
    : null
}

function toBreakDayText(dayArr) {
  return dayArr.join(',')
}

function handleAccount(v) {
  const number = v.split("-")
  if (number.length < 2) {
    return false;
  } else if (number[1]) {
    modalForm.value.app_account = number[1];
  }
}

const routeAndTime = computed(() => {
  const call_time = call_time_options.value.filter(val => modalForm.value.call_time_select === val.value)
  if (!call_time?.length) return
  return call_time[0].label
}
)

const bagStyleText = computed(() =>
  `${modalForm.value.bagStyle}` === '1' ? '有洞' : '無洞'
)
</script>