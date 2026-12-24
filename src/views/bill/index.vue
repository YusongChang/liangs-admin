<template>
  <CommonPage show-footer>
    <div class="flex flex-shrink-0 p-10 justify-end">
      <n-button ghost color="#000000" class="ml-20" @click="handleAdd">
        <i class="i-dashicons:money-alt mr-4" />
        新增帳款
      </n-button>
      <n-button ghost type="info" class="ml-20" @click="handleAddInvoice" :disabled="!isChecked">
        <i class="i-hugeicons:invoice-03 mr-4" />
        開立發票
      </n-button>
    </div>

    <n-space class="mb-20">
      <span>總計金額:</span>
      <span class="text-#2563eb">{{ totalPrice !== null && totalPrice !== undefined ? Number(totalPrice).toFixed(1) :
        '0.0' }}</span>
      <span>選取金額:</span>
      <span class="text-#2563eb">{{ selectedTotal !== null && selectedTotal !== undefined ?
        Number(selectedTotal).toFixed(1) : '0.0' }}</span>
    </n-space>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      :get-data="api.read" rowKey="product_items" @onChecked="handleCheck" @onDataChange="handleData">
      <MeQueryItem label="時間" :label-width="50">
        <n-date-picker v-model:value="queryItems.yearMonth" type="month" placeholder="請選擇月份" clearable />
      </MeQueryItem>
      <MeQueryItem label="店名" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入店名" clearable />
      </MeQueryItem>
      <MeQueryItem label="路線" :label-width="50">
        <n-select v-model:value="queryItems.call_time_select" :options='call_time_options' type="text"
          placeholder="請選擇路線" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form v-if="'add' === modalAction" ref="modalFormRef" label-placement="left" label-align="left"
        :label-width="80" :model="modalForm" :rules="rules">
        <n-form-item label="日期:" path="yearMonth">
          <n-date-picker v-model:value="modalForm.yearMonth" type="month" class="w-100%" clearable />
        </n-form-item>
      </n-form>
      <n-form v-else-if="'edit' === modalAction" ref="modalFormRef" label-placement="left" label-align="left"
        :label-width="80" :model="modalForm" :rules="rules">
        <n-form-item label="時間" path="id">
          {{ modalForm.yearMonth }}
        </n-form-item>
        <n-form-item label="店名" path="id">
          {{ modalForm.name }}
        </n-form-item>
        <n-form-item label="狀態" path="status">
          <n-radio-group v-model:value="modalForm.status">
            <n-space>
              <n-radio :checked="modalForm.status === 1" :value="1" label="已收"></n-radio>
              <n-radio :checked="modalForm.status === 0" :value="0" label="未收"></n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item>
        <n-form-item label="已收金額" path="pay_received">
          <n-input-number v-model:value="modalForm.pay_received" :min="0" :precision="0" :step="1"
            placeholder="請輸入已收金額" class="mr-10" clearable></n-input-number>
        </n-form-item>
        <n-form-item v-if="roundedSubtotal !== null && unpaidAmount > 0" label="未收金額:" path="">
          <div class="text-red">
            {{ roundedSubtotal }} - {{ roundedPaid }} = {{ unpaidAmount }}
          </div>
        </n-form-item>
        <n-form-item label="收款備註" path="pay_remarks">
          <n-input v-model:value="modalForm.pay_remarks" placeholder="e.g.司機已收"></n-input>
        </n-form-item>
        <n-form-item label="付款證明">
          <n-image v-if="modalForm.pay_picture" :src="modalForm.pay_picture" width="50">
          </n-image>
          <span v-else class="text-#f43f5e">客戶尚未上傳</span>
        </n-form-item>
        <n-form-item label="合計金額" path="">
          <n-space>
            <span class="text-#2563eb">{{ roundedSubtotal !== null ? roundedSubtotal : '' }}</span>
          </n-space>
        </n-form-item>
        <n-form-item label="發票號碼:">
          <n-space v-if="modalForm.invoice_number" :align="'center'">
            {{ modalForm.invoice_number }}
          </n-space>
          <n-space v-else-if="!modalForm.invoice_number" :align="'center'">
            <span class="text-#2563eb">
              尚未開立
            </span>
          </n-space>
        </n-form-item>
        <NDataTable v-if="modalAction === 'edit'" :columns="productColumns" :data="modalForm.order_items"
          class="mt-10" />
      </n-form>
      <n-list v-else-if="modalAction === 'view'">
        <n-list-item>
          <n-space vertical>
            <n-space>
              <span>時間:</span>
              <span>{{ modalForm.yearMonth }}</span>
            </n-space>
            <n-space>
              <span>店名:</span>
              <span>{{ modalForm.name }}</span>
            </n-space>
            <n-space>
              <span>狀態:</span>
              <span :class="{ 'text-#f43f5e': modalForm.status === 0 }">
                {{ modalForm.status === 1 ? '已收' : '未收' }}
              </span>
            </n-space>
            <n-space>
              <span>合計:</span>
              <span class="text-#2563eb">{{ roundedSubtotal !== null ? roundedSubtotal : '' }}</span>
            </n-space>
            <n-space>
              <span>稅額 5%:</span>
              <span class="text-#2563eb">{{ viewTaxAmount !== null ? viewTaxAmount : '' }}</span>
            </n-space>
            <n-space>
              <span>總金額:</span>
              <span class="text-#2563eb">{{ viewTotalWithTax !== null ? viewTotalWithTax : '' }}</span>
            </n-space>
            <n-flex>
              <span>收款備註:</span>
              <span class="text-#2563eb">{{ modalForm.pay_remarks }}</span>
            </n-flex>
            <n-flex>
              <span>付款證明:</span>
              <n-image v-if="modalForm.pay_picture" :src="modalForm.pay_picture" width="50">
              </n-image>
              <span v-else class="text-#f43f5e">客戶尚未上傳</span>
            </n-flex>
            <n-space>
              <div>發票號碼:</div>
              <span v-if="modalForm.invoice_number">
                {{ modalForm.invoice_number }}
              </span>
              <span v-else-if="!modalForm.invoice_number" class="text-#2563eb">
                尚未開立
              </span>
            </n-space>
            <n-button type="primary" size="small" title="下載報表" @click="handleDownLoad" :loading="loading">
              <i class="i-uiw:file-excel"></i>
              下載報表
            </n-button>
            <NDataTable :columns="productColumns" :data="modalForm.order_items" />
          </n-space>
        </n-list-item>
      </n-list>
      <template v-if="modalAction === 'view'" #footer></template>
    </MeModal>

    <MeModal ref="modalInvoiceRef" width="520px">
      <n-form ref="modalFormInvoiceRef" label-placement="left" label-align="left" :label-width="80"
        :model="modalFormInvoice" :rules="rules">
        <!-- <n-form-item label="店名:" path="name">
          {{ modalForm.name }}
        </n-form-item>
        <n-form-item label="統一編號:" path="gui_number">
          {{ modalForm.gui_number }}
        </n-form-item> -->
        <!-- <n-form-item label="載具:" path="invoice_carrier">
            <n-input v-model:value="modalFormInvoice.invoice_carrier" placeholder="請輸入載具"></n-input>
          </n-form-item> -->
        <n-form-item label="日期:" path="yearMonth">
          <n-date-picker v-model:value="modalFormInvoice.yearMonth" type="date" class="w-100%"
            :is-date-disabled="dateDisabled" clearable />
        </n-form-item>
        <!-- <n-form-item label="帳款金額:" path="total_price" class="text-#2563eb">
          {{ modalForm.total_price }}
        </n-form-item> -->
      </n-form>
    </MeModal>

    <MeModal ref="modalDestoryInvoiceRef">
      <n-form ref="modalFormDestoryInvoiceRef" label-placement="left" label-align="left" :label-width="80"
        :model="modalFormDestoryInvoice" :rules="rules">
        <n-form-item label="原因" path="reason">
          <n-select v-model:value="modalFormDestoryInvoice.reason" :options="reasonOptions" placeholder="請選擇原因" />
        </n-form-item>
      </n-form>
    </MeModal>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable, NImage } from 'naive-ui'
import api from './api'
import { computed, onMounted, ref } from 'vue'
import { format_AM_PM_time, isArray } from '@/utils'
import md5 from 'js-md5'


const $table = ref(null)
const queryItems = ref({})
const rowId = ref([])
const isChecked = ref(false)
const selectedTotal = ref(0)
// const totalTaxPrice = ref(0)
const totalPrice = ref(0) // 不含稅總金額
const loading = ref(false)
const call_time_options = ref([])
const reasonOptions = ref([
  { label: '開立內容錯誤', value: '開立內容錯誤' },
  { label: '商品未送達', value: '商品未送達' },
  { label: '發票遺失', value: '發票遺失' },
  { label: '其他', value: '其他' }
])

// const t = Date.now()
// console.log('sign', md5(t + 'Giveme05jAAK6#M').toUpperCase(), 't', t)

onMounted(() => {
  $table.value?.handleSearch()
  routeList()
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleAdd,
  handleEdit,
  handleView
} = useCrud({
  name: '帳款',
  initForm: {
    id: null,
    yearMonth: null,
    status: 0, // 需改成正整數 1,0 判斷
    pay_received: 0,
    pay_remarks: '',
    enable: true
  },
  doCreate: api.create,
  doUpdate: api.update,
  doDelete: api.delete,
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalInvoiceRef,
  modalFormRef: modalFormInvoiceRef,
  modalForm: modalFormInvoice,
  handleAdd: handleAddInvoice
} = useCrud({
  name: '發票',
  initForm: {
    enable: true,
    id: rowId,
    yearMonth: null, //應該要datetime timestamp 比較符合
  },
  doCreate: api.createInvoice,
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalDestoryInvoiceRef,
  modalFormRef: modalFormDestoryInvoiceRef,
  modalForm: modalFormDestoryInvoice,
  handleAdd: handleDestoryInvoice
} = useCrud({
  name: '作廢發票',
  initForm: {
    enable: true,
    id: null,
    reason: ''
  },
  doCreate: api.destoryInvoice,
  refresh: () => $table.value?.handleSearch(),
})

// 合計金額 (四捨五入至整數)
const roundedSubtotal = computed(() => {
  const subtotal = modalForm.value?.total_price
  if (subtotal === null || subtotal === undefined || isNaN(Number(subtotal))) return null
  return Math.round(Number(subtotal))
})

// 詳細資料: 稅額 5% (以合計金額計算，四捨五入至整數)
const TAX_RATE_PERCENT = 5
const viewTaxAmount = computed(() => {
  if (roundedSubtotal.value === null) return null
  // 以整數運算避免浮點誤差 (例: 1230 * 0.05 可能不等於 61.5)
  return Math.round((roundedSubtotal.value * TAX_RATE_PERCENT) / 100)
})

// 詳細資料: 總金額 (含稅) = 合計 + 稅額
const viewTotalWithTax = computed(() => {
  if (viewTaxAmount.value === null) return null
  return roundedSubtotal.value + viewTaxAmount.value
})

// 編輯帳款: 已收金額 (四捨五入至整數)
const roundedPaid = computed(() => {
  const paid = Number(modalForm.value?.pay_received ?? 0)
  return isNaN(paid) ? 0 : Math.round(paid)
})

// 編輯帳款: 未收金額 = 合計金額 - 已收金額 (皆為整數)
const unpaidAmount = computed(() => {
  if (roundedSubtotal.value === null) return 0
  return roundedSubtotal.value - roundedPaid.value
})

const rules = {
  yearMonth: [{
    required: true,
    validator(rule, value) {
      if (!rule.required) return;

      if (!value) {
        return new Error('請選擇日期')
      }
      return true;
    },
    trigger: ['input', 'blur']
  }],
  reason: [
    {
      required: true,
      validator(rule, value) {
        if (!rule.required) return;

        if (!value) {
          return new Error('請選擇原因')
        }
        return true;
      },
      trigger: ['input', 'blur']
    }
  ],
  pay_received: [{
    required: true,
    validator(rule, value) {
      if (value === undefined || value === null) {
        return new Error('請輸入已收金額')
      } else if (!/^\d+$/.test(value)) {
        return new Error('已收金額必須是正整數')
      }
      return true
    },
    trigger: ['input', 'blur', 'change']
  }]
}

const columns = [
  { type: 'selection', multiple: true },
  { title: '時間', key: 'yearMonth', width: 80, ellipis: ({ tooltip: true }) },
  {
    title: '發票號碼', key: 'invoice_number', width: 80, render(row) {
      return row.invoice_number ? row.invoice_number : '尚未開立'
    }
  },
  { title: '店名', key: 'name', width: 80 },
  {
    title: '總金額',
    key: 'total_price',
    width: 80,
    render(row) {
      return row.total_price !== null && row.total_price !== undefined ? Number(row.total_price).toFixed(1) : ''
    }
  },
  {
    title: '狀態', key: 'status', width: 80, render(row) {
      const status = row.status
      if (status === 1) {
        return h('span', {}, '已收')
      } else {
        return h('span', { class: 'color-#f43f5e' }, '未收')
      }
    }
  },
  {
    title: '詳細資料', key: 'detail', width: 80, render(row) {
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
    width: 30,
    render(row) {
      if (!row.invoice_number) {
        return h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            text: true,
            title: '編輯',
            onClick: () => handleEdit(row, '編輯帳款')
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:edit-outline' })
          }
        )
      } else {
        return [
          h(
            NButton,
            {
              size: 'small',
              type: 'primary',
              text: true,
              title: '編輯',
              class: 'w-30',
              onClick: () => handleEdit(row, '編輯帳款')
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
              type: 'success',
              text: true,
              title: '下載發票',
              class: 'w-30',

              onClick: () => handleDownloadInvoice(row.id)
            },
            {
              default: () => '',
              icon: () => h('i', { class: 'i-hugeicons:invoice-03' })
            }
          ),
          h(
            NButton,
            {
              size: 'small',
              type: 'error',
              text: true,
              title: '作廢發票',
              class: 'w-30',

              onClick: () => handleDestoryInvoice(row, '作廢發票')
            },
            {
              default: () => '',
              icon: () => h('i', { class: 'i-mdi:invoice-text-remove-outline' })
            }
          ),
        ]
      }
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
  { title: '總數量', key: 'total_qt', width: 80 },
  {
    title: '金額', key: 'total_price', width: 80, render(row) {
      return h('span', { class: 'text-#2563eb' }, row.total_price !== null && row.total_price !== undefined ? Number(row.total_price).toFixed(1) : '')
    }
  }
]

async function routeList() {
  const data = await api.readRoutes()
  const list = []
  data.pageData.map(val => {
    const end = new Date(val.call_time_end)
    const endTime = format_AM_PM_time(end)
    list.push({ label: `${val.name} ${endTime} 前`, value: val.id, name: val.name, call_time_end: val.call_time_end })
  })
  call_time_options.value = list
}

function handleCheck(rowData = []) {

  rowId.value = []

  if (!rowData?.length) {
    selectedTotal.value = 0
    isChecked.value = false
    return
  }

  let sum = 0

  if (isArray(rowData)) {
    // 陣列
    rowData.forEach(row => {
      // 逐筆轉換
      const r = JSON.parse(row)
      // sum += r.total_tax_price
      sum += r.total_price
      rowId.value.push(r.id)
    })
  }
  selectedTotal.value = Number(sum.toFixed(1))
  isChecked.value = true
}

function handleData(data) {
  // totalTaxPrice.value = 0
  totalPrice.value = 0.0
  data.forEach(order => {
    // totalTaxPrice.value += order.total_tax_price
    totalPrice.value += Number(order.total_price)
  });
}

function dateDisabled(ts) {
  const date = new Date(ts)
  const todate = new Date()
  return date > todate
}

async function handleDownLoad() {
  loading.value = true
  $message.loading('下載中...', { key: 'downloading' })
  const data = await api.readReport({ id: modalForm.value.id })
  const url = window.URL.createObjectURL(new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  }))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `report_${modalForm.value.id}.xlsx`)
  document.body.appendChild(link)
  link.click()
  window.URL.revokeObjectURL(url)
  link.remove()
  $message.success('下載成功', { key: 'downloading' })
  loading.value = false
}

async function handleDownloadInvoice(id) {
  loading.value = true
  $message.loading('下載中...', { key: 'invoiceDownloading' })
  const data = await api.readInvoice({ id: id })
  const url = window.URL.createObjectURL(new Blob([data], {
    type: 'image/png',
  }))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', `invoice_${id}.png`)
  document.body.appendChild(link)
  link.click()
  window.URL.revokeObjectURL(url)
  link.remove()
  $message.success('下載成功', { key: 'invoiceDownloading' })
  loading.value = false
}

</script>