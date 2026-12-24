<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="warning" @click="handleAdd()">
          新增大量訂單
        </NButton>
      </n-flex>
    </template>
    <div v-show="!showPrint">
      <div class="mb-20 flex justify-between items-center">
        <span v-if="roleCode === 'SUPER_ADMIN'" class="text-#2563eb">今日總計金額: {{ sumPrice !== null && sumPrice !==
          undefined
          ? Number(sumPrice).toFixed(1) : '0.0' }}</span>
        <n-button ghost class="ml-20" type="primary" @click="showPrintPage" :loading="isLoading">
          <i class="i-fe:printer mr-4" />
          產生出貨單
        </n-button>
      </div>
      <div>
        <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
          :get-data="api.read" rowKey="product_items" @onChecked="handleCheck" @onDataChange="handleData"
          @onSearch="handleOnSearch">
          <MeQueryItem label="單號" :label-width="50">
            <n-input v-model:value="queryItems.pre_order_no" type="text" placeholder="請輸入單號" clearable />
          </MeQueryItem>
          <MeQueryItem label="店名" :label-width="50">
            <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入店名" clearable />
          </MeQueryItem>
          <MeQueryItem label="路線" :label-width="50">
            <n-select v-model:value="queryItems.call_time_select" :options='call_time_options' type="text"
              placeholder="請選擇路線" clearable />
          </MeQueryItem>
        </MeCrud>

        <MeModal ref="modalRef" width="600px">
          <n-form v-if="['add', 'edit'].includes(modalAction)" ref="modalFormRef" label-placement="left"
            label-align="left" :label-width="120" :model="modalForm" :rules="rules">
            <n-form-item label="店名:" path="name">
              <n-select v-model:value="modalForm.customer_id" :options="customer_options" @update:value="updateShop"
                filterable />
            </n-form-item>
            <n-form-item label="叫貨時段:" path="call_time">
              {{ routeAndTime }}
            </n-form-item>
            <n-form-item label="籃子樣式:" path="bagStyle">
              {{ modalForm.bagStyle }}
            </n-form-item>
            <n-form-item label="休息日:" path="break_day">
              {{ breakDateText }}
            </n-form-item>
            <n-form-item label="預約出貨日期:" path="reserved_date">
              <n-date-picker v-model:value="modalForm.reserved_date" type="date" class="w-100%" time-zone="Asia/Taipei"
                :is-date-disabled="dateDisabled" :actions="['clear']" @update:value="updateShipDate" input-readonly
                clearable />
            </n-form-item>
            <n-form-item v-if="roleCode === 'SUPER_ADMIN'" label="總金額:" path="total_price">
              <n-input-number v-model:value="modalForm.total_price" :precision="1" :step="0.1" readonly />
            </n-form-item>
            <n-form-item label="類型:" path="type">
              <span class="text-#ff0000">大量</span>
            </n-form-item>
            <n-form-item label="備註:" path="remarks">
              <n-input v-model:value="modalForm.remarks" type="textarea" placeholder=""></n-input>
            </n-form-item>
            <NDataTable :columns="productColumns" :data="modalForm.product_items" class="mt-10" />
          </n-form>
          <n-list v-else-if="modalAction === 'view'">
            <n-list-item>
              <n-space vertical>
                <n-space>
                  <span>單號:</span>
                  <span>{{ modalForm.pre_order_no }}</span>
                </n-space>
                <n-space>
                  <span>店名:</span>
                  <span>{{ modalForm.name }}</span>
                </n-space>
                <n-space>
                  <span>籃子樣式:</span>
                  <span>{{ modalForm.bagStyle }}</span>
                </n-space>
                <n-space>
                  <span>休息日:</span>
                  <span> {{ breakDateText }}</span>
                </n-space>
                <n-space>
                  <span>預約出貨日期:</span>
                  <span class="text-#ff0000">{{ formatDate(modalForm.reserved_date) }}</span>
                </n-space>
                <n-space>
                  <span>叫貨時段:</span>
                  <n-space vertical>
                    {{ routeAndTime }}
                  </n-space>
                </n-space>
                <n-space v-if="roleCode === 'SUPER_ADMIN'">
                  <span>總金額:</span>
                  <span class="text-#2563eb">{{ modalForm.total_price !== null && modalForm.total_price !== undefined ?
                    Number(modalForm.total_price).toFixed(1) : '' }}</span>
                </n-space>
                <n-space>
                  <span>類型:</span>
                  <span class="text-#ff0000">大量</span>
                </n-space>
                <n-space>
                  <span>備註:</span>
                  <span class="text-#2563eb">{{ modalForm.remarks }}</span>
                </n-space>
                <NDataTable :columns="viewProductColumns" :data="modalForm.product_items" />
              </n-space>
            </n-list-item>
          </n-list>
          <template v-if="modalAction === 'view'" #footer></template>
        </MeModal>
      </div>
    </div>
    <AppCard v-show="showPrint" bordered bg="#fafafc dark:black" class="mb-30 min-h-60 rounded-4">
      <form class="p-16">
        <n-button ghost class="ml-20" type="error" @click="cancelPrint">
          <i class="i-line-md:close mr-4" />
          取消
        </n-button>
        <n-button ghost class="ml-20" type="primary" :loading="isLoading" @click="generatePDF">
          <i class="i-fe:printer mr-4" />
          下載出貨單
        </n-button>
      </form>
      <div v-for="pages, productIndex in printData" class="content-to-capture" :key="pages.id">
        <n-h5 class="text-center text-size-14pt my-2">
          良盛食品有限公司
        </n-h5>
        <n-h5 class="text-center text-size-12pt my-2">出貨單</n-h5>
        <n-h5 class="text-center text-size-11pt my-2">雲林縣斗六市萬年東路227-1號</n-h5>
        <n-h5 class="text-center text-size-12pt my-2 mb-10">TEL:(05)-5514014、(05)-5516543</n-h5>

        <div class="mb-2">
          <span class="text-size-10pt">路線: {{ pages.call_time.name }}</span>
        </div>

        <div class="mb-2" style="display: flex; align-items: center;">
          <n-space :align="'center'" style="display: flex; align-items: center;">
            <n-space v-if="pages.reserved_date" style="display: flex; align-items: center;">
              <span class="text-size-10pt">預約出貨日期: </span>
              <span class="text-size-11pt mr-20 text-#ff0000">{{ formatDate(pages.reserved_date) }}</span>
            </n-space>
            <n-space v-else style="display: flex; align-items: center;">
              <span class="text-size-10pt">日期: </span>
              <span class="text-size-11pt mr-20 font-bold">{{ pages.created_date }}</span>
            </n-space>
            <div style="display: flex; align-items: center;">
              <span class="text-size-10pt ml-20">店家名稱: </span>
              <span class="text-size-18pt text-#ff0000" style="line-height: 1;">{{ pages.name }}</span>
            </div>
          </n-space>
        </div>

        <div class="mb-2">
          <span class="text-size-10pt">店家地址: {{ pages.address }}</span>
        </div>

        <div class="mb-10">
          <span class="text-size-13pt text-#ff0000">籃子樣式: {{ pages.bagStyle }}</span>
        </div>

        <n-table :single-line="false">
          <thead>
            <tr class="text-size-12_5pt">
              <th colspan="2" style="background-color: unset; width: 50%;">吐司類</th>
              <th colspan="2" style="background-color: unset; width: 50%;">漢堡類</th>
            </tr>
            <tr class="text-size-12_5pt">
              <th>名稱</th>
              <th>數量</th>
              <th>名稱</th>
              <th>數量</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in itemsData[productIndex]" :key="product.id" class="text-size-12_5pt text-center">
              <td class="font-bold">{{ product.toastName }}</td>
              <td class="font-bold">
                {{ product.toastQt }}
              </td>
              <td class="font-bold">{{ product.burgerName }}</td>
              <td class="font-bold">{{ product.burgerQt }}</td>
            </tr>
            <tr class="text-size-12_5pt text-center">
              <td class="font-bold">統計</td>
              <td class="font-bold">{{ toast_total[productIndex] }}</td>
              <td></td>
              <td class="font-bold"></td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </AppCard>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable, NFlex, NInput, NInputNumber } from 'naive-ui'
import api from './api'
import { formatDate, formatDateTime, format_AM_PM_time, isArray, sleep } from '@/utils'
import { computed, ref } from 'vue';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useUserStore } from '@/store'

const $table = ref(null)
const isSearch = ref(false)
const showPrint = ref(false)
const isLoading = ref(false);
const customer_options = ref([])
const call_time_options = ref([])
const showPrintloading = ref(false)
const queryItems = ref({
  normal_order_no: null,
  name: null,
  call_time_select: null
})
const itemsList = ref([])
const itemsData = ref([])
const printData = ref([])
const toast_total = ref([])
const sumPrice = ref(0)
const isLimitDialogShowing = ref(false)
const userStore = useUserStore()
const roleCode = userStore.roles[0].code;

onMounted(() => {
  $table.value?.handleSearch()
  customerList()
  routeList()
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleAdd,
  handleEdit,
  handleDelete,
  handleView
} = useCrud({
  name: '大量訂單',
  initForm: {
    id: null,
    call_time: { id: null, name: null, call_time_end: null },
    reserved_date: null,
    status: 0,
    type: 'overLimit',
    enable: true
  },
  doCreate: api.create,
  doUpdate: api.update,
  doDelete: api.delete,
  refresh: () => $table.value?.handleSearch()
})

const rules = ref({
  name: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇店家')
      }
      return true;
    },
    trigger: ['input', 'blur']
  }],
  reserved_date: [{
    required: true,
    validator(rule, value) {

      if (!rule.required) return;

      if (!value) {
        return new Error('請選擇預約出貨日期')
      }
      return true;
    },
    trigger: ['input', 'blur']
  }],
  status: [{
    required: true,
    validator(rule, value) {
      if (value === null) {
        return new Error('請選擇狀態')
      }
      return true;
    },
    trigger: ['input', 'blur']
  }],
  total_price: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('金額不得為 0')
      }
      return true;
    },
    trigger: ['input', 'change']
  }]
})

const columns = [
  { type: 'selection' },
  { title: '單號', key: 'pre_order_no', width: 50, ellipis: ({ tooltip: true }) },
  { title: '店名', key: 'name', width: 50 },
  { title: '籃子樣式', key: 'bagStyle', width: 50 },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null,
    key: roleCode === 'SUPER_ADMIN' ? 'total_price' : null,
    width: roleCode === 'SUPER_ADMIN' ? 80 : 0,
    render(row) {
      return roleCode === 'SUPER_ADMIN' ? (row.total_price !== null && row.total_price !== undefined ? Number(row.total_price).toFixed(1) : '') : null
    }
  },
  {
    title: '出貨日期', key: 'reserved_date', width: 50, render(row) {

      return formatDate(row.reserved_date)
    }
  },
  {
    title: '類型', key: 'type', width: 50, render(row) {
      const type = row.type
      return type === 'overLimit' ? '大量' : '未知類型'
    }
  },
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
  { title: '備註', key: 'remarks', width: 50 },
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
            onClick: () => {
              handleEdit(row, '編輯大量訂單')
            }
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
            onClick: () => handleDelete(row.id)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
          }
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
  {
    title: '數量',
    key: 'qt',
    render(row) {
      if (row.qt === undefined)
        Object.assign(row, { qt: 0 }) // 補上參數 qt

      return h(NFlex, { align: 'center' },
        {
          default: () => [
            h(NInputNumber,
              {
                value: row?.qt ?? 0,
                clearable: true,
                min: 0,
                style: 'width: 70%',
                onUpdateValue(v) {
                  row.qt = v
                  calculate()
                },
                onBlur() {
                  if (isLimitDialogShowing.value) return

                  if (
                    row.qt !== null &&
                    row.qt !== '' &&
                    row.qt !== undefined &&
                    row.qt <= row.limit_qt) {
                    handleLimit(row)
                  }

                  if (row.qt === null || row.qt === '') {
                    row.qt = 0
                  }
                }
              }
            ),
            h('span',
              {},
              { default: () => ' / ' + row.limit_qt }
            )
          ]
        }
      )
    }
  },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null,
    key: 'price',
    width: roleCode === 'SUPER_ADMIN' ? 80 : 0,
    render(row) {
      return roleCode === 'SUPER_ADMIN' ? h('span', { class: 'text-#2563eb' },
        row.qt ? (row.unit_price * row.qt).toFixed(1) : '0.0'
      ) : null
    }
  }
]

const viewProductColumns = [
  {
    title: '名稱', key: 'name', width: 80, render(row) {
      return row.name
    }
  },
  {
    title: '單價', key: 'unit_price', width: 80, render(row) {
      return row.unit_price !== null && row.unit_price !== undefined ? Number(row.unit_price).toFixed(1) : ''
    }
  },
  { title: '數量', key: 'qt', width: 80 },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null, key: roleCode === 'SUPER_ADMIN' ? 'price' : null, width: roleCode === 'SUPER_ADMIN' ? 80 : 0, render(row) {
      return roleCode === 'SUPER_ADMIN' ? (row.unit_price * row.qt).toFixed(1) : null
    }
  }
]

const breakDateText = computed(() => {
  return modalForm.value.break_day?.length ?
    modalForm.value.break_day.join(',') : '-'
})

const routeAndTime = computed(() => {
  if (!modalForm.value.call_time.id) return
  const name = modalForm.value.call_time.name
  const end = new Date(modalForm.value.call_time.call_time_end);
  const endTime =
    end.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: false }) + (end.getHours() < 12 ? ' AM ' : ' PM ')
  return `${name} ${endTime} 前`
})

async function customerList() {
  const data = await api.readCustomers()
  const list = []
  data.pageData.map(val => {
    list.push({
      label: `${val.name}`,
      value: val.id,
      call_time_select: val.call_time_select,
      bagStyle: val.bagStyle,
      break_day: val.break_day,
      productItems: val.product_items
    })
  })
  customer_options.value = list
}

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

function updateShop(customerId) {
  modalForm.value.reserved_date = null
  modalForm.value.call_time.id = null
  modalForm.value.call_time.name = null
  modalForm.value.call_time.call_time_end = null

  const updateArr = customer_options.value.filter(item =>
    item.value === customerId)

  const items = updateArr[0];

  const callArr = call_time_options.value.filter(call => call.value === items.call_time_select)
  const callItem = callArr[0]

  modalForm.value.customer_id = customerId
  modalForm.value.name = items.label
  modalForm.value.bagStyle = items.bagStyle === '1' ? '有洞' : '無洞'
  modalForm.value.break_day = items.break_day
  modalForm.value.call_time.id = callItem.value
  modalForm.value.call_time.name = callItem.name
  modalForm.value.call_time.call_time_end = callItem.call_time_end
  modalForm.value.product_items = items.productItems

  calculate()
}

function updateShipDate() {
  if (modalForm.value.reserved_date) {
    modalForm.value.reserved_date =
      handleTimestamp(modalForm.value.reserved_date)
    modalFormRef.value?.validate()
  }
}

function handleTimestamp(timestamp) {
  // 處理時間避免送出 00:00:00 改成 13:00:00
  const datetimeStr = formatDateTime(timestamp)
  let newtime = null
  if (datetimeStr.split(' ')[1] === '00:00:00') {
    newtime =
      Date.parse(datetimeStr.split(' ')[0] + ' 13:00:00')
  } else {
    newtime = timestamp
  }

  return newtime
}

function handleLimit(row) {
  isLimitDialogShowing.value = true
  $dialog.warning({
    content: '需大於訂購上限!',
    title: '提示',
    positiveText: '確定',
    closable: false,
    maskClosable: false,
    onPositiveClick() {
      row.qt = row.limit_qt + 1
      calculate()
      isLimitDialogShowing.value = false
    },
    onNegativeClick() {
      isLimitDialogShowing.value = false
    },
    onClose() {
      isLimitDialogShowing.value = false
    }
  })
}

function dateDisabled(ts) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return ts <= today.getTime() // ts <= 今天 00:00:00 則禁用
}

function calculate() {
  let sum = 0
  modalForm.value.product_items.forEach(element => {
    let price = element.qt ? element.unit_price * element.qt : 0
    sum += price
  });
  modalForm.value.total_price = Number(sum.toFixed(1))
  modalFormRef.value?.validate()
}

function handleCheck(rowData = []) {

  if (isArray(rowData)) {
    // 陣列
    let data = [];
    rowData.forEach(row => {
      // 逐筆轉換
      data.push(JSON.parse(row))
    });
    itemsList.value = data
  } else { // 單筆 object
    const data = JSON.parse(rowData)
    itemsList.value.push(data)
  }
}

function handleData(data = null) {
  sumPrice.value = 0
  data.forEach(order => {
    sumPrice.value += Number(order.total_price)
  });
}

function handleOnSearch(onsearch = false) {
  itemsList.value = []
  isSearch.value = onsearch
}

async function showPrintPage() {

  const itemLength = itemsList.value.length

  if (!itemLength) {
    $message.warning('尚未選取出貨單')
    return
  } else if (!isSearch.value) {
    $message.warning('請先搜尋路線')
    return
  }

  itemsData.value = []
  toast_total.value = []
  printData.value = []

  window.$loadingBar.start()
  showPrintloading.value = true

  // 取勾選訂單的產品
  itemsList.value.forEach((val, index) => {

    let items = []
    let totalToastQt = 0
    let toastItems = []
    let burgerItems = []

    val.product_items.forEach(product => {
      // 產品分類
      if (product.category.includes('吐司') && product.qt) {
        toastItems.push(product)
        totalToastQt += product.qt
      } else if (product.category && product.qt) {
        burgerItems.push(product)
      }
    })

    if (toastItems.length === 0 && burgerItems.length === 0) {
      return
    }

    const maxRows = Math.max(toastItems.length, burgerItems.length)

    for (let i = 0; i < maxRows; i++) {
      let item = {
        id: null,
        toastName: '--',
        toastThick: null,
        toastQt: null,
        burgerName: '--',
        burgerQt: null
      }

      if (i < toastItems.length) {
        const product = toastItems[i]
        item.id = product.id
        item.toastName = product.name
        item.toastThick = product.spec
        item.toastQt = product.qt
      }

      if (i < burgerItems.length) {
        const product = burgerItems[i]
        if (!item.id) item.id = product.id
        item.burgerName = product.name
        item.burgerQt = product.qt
      }

      items.push(item)
    }

    itemsData.value.push(items)
    toast_total.value.push(totalToastQt)
    printData.value.push(val)
  })

  await sleep(1000)

  if (printData.value.length === 0) {
    $message.warning('選取的訂單中無出貨商品')
  }

  showPrint.value = true
  window.$loadingBar.finish()
  showPrintloading.value = false
}

function cancelPrint() {
  showPrint.value = false
  printData.value = []
}

async function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function generatePDF() {
  isLoading.value = true
  window.$loadingBar.start()

  try {
    // 1. 掛載 jsPDF 到 window 供字型腳本使用 (依賴 jsPDF.API)
    if (!window.jsPDF) {
      window.jsPDF = jsPDF
    }

    // 2. 載入中文字型 (必須在 new jsPDF() 之前載入，因為字型的 addFonts 事件在建構時觸發)
    await loadScript('/fonts/NotoSansTC-Regular-normal.js')
    await loadScript('/fonts/NotoSansTC-Bold-bold.js')

    // 3. 建立 jsPDF 實例 (建構時會觸發 addFonts 事件，此時字型已註冊)
    const doc = new jsPDF('p', 'mm', [140, 190])
    const pageWidth = doc.internal.pageSize.getWidth()

    // 4. 設定字型 (根據 Kaiti-normal.js 內容：this.addFont("Kaiti-normal.ttf", "Kaiti", "normal"))
    doc.setFont('notosanstc', 'normal')

    // 3. 產生內容
    for (let i = 0; i < printData.value.length; i++) {
      const data = printData.value[i]
      if (i > 0) doc.addPage()
      let y = 5

      // Header Text - 使用計算後的 pageWidth 確保置中
      doc.setFontSize(11)
      doc.text('良盛食品有限公司', pageWidth / 2, y, { align: 'center' })

      y += 5
      doc.setFontSize(12)
      doc.text('出貨單', pageWidth / 2, y, { align: 'center' })

      y += 5
      doc.setFontSize(11)
      doc.text('雲林縣斗六市萬年東路227-1號', pageWidth / 2, y, { align: 'center' })

      y += 5
      doc.setFontSize(12)
      doc.text('TEL：(05)-5514014、(05)-5516543', pageWidth / 2, y, { align: 'center' })

      // Info Section
      y += 5
      doc.setFontSize(10)
      doc.text(`路線：${data.call_time?.name || ''}`, 10, y)

      y += 5
      if (data.reserved_date) {
        doc.text(`預約出貨日期：${formatDate(data.reserved_date)}`, 10, y)
      } else {
        doc.text(`日期：${data.created_date || ''}`, 10, y)
      }

      y += 8
      doc.text(`店家名稱：`, 10, y)
      doc.setFontSize(18)
      doc.setTextColor(255, 0, 0)
      doc.text(`${data.name || ''}`, 28, y)

      y += 5
      doc.setFontSize(10)
      doc.setTextColor(0, 0, 0)
      doc.text(`店家地址：${data.address || ''}`, 10, y)

      y += 5
      doc.setFontSize(13);
      doc.setTextColor(255, 0, 0);
      doc.text(`籃子樣式：${data.bagStyle || ''}`, 10, y)
      doc.setTextColor(0, 0, 0);

      // Table
      const products = itemsData.value[i] || []
      const tableBody = products.map(p => [
        p.toastName,
        p.toastQt,
        p.burgerName,
        p.burgerQt
      ]);

      tableBody.push(['統計', toast_total.value[i], '', ''])

      autoTable(doc, {
        startY: y + 2,
        head: [
          [
            { content: '吐司類', colSpan: 2, styles: { halign: 'center', fontSize: 9 } },
            { content: '漢堡類', colSpan: 2, styles: { halign: 'center', fontSize: 9 } }
          ],
          [
            { content: '名稱', colSpan: 0, styles: { halign: 'center', fontSize: 7 } },
            { content: '數量', colSpan: 0, styles: { halign: 'center', fontSize: 7 } },
            { content: '名稱', colSpan: 0, styles: { halign: 'center', fontSize: 7 } },
            { content: '數量', colSpan: 0, styles: { halign: 'center', fontSize: 7 } }
          ]
        ],
        body: tableBody,
        theme: 'grid',
        styles: {
          font: 'notosanstc',
          fontSize: 10,
          lineColor: [0, 0, 0],
          lineWidth: 0.05,
          textColor: [0, 0, 0],
          cellPadding: 2,
          valign: 'middle',
          halign: 'center',
          overflow: 'linebreak'
        },
        headStyles: {
          fillColor: [255, 255, 255],
          fontStyle: 'normal'
        },
        columnStyles: {
          // 數量欄位容納 6 位數
          0: { cellWidth: 42.5, halign: 'left' },
          1: { cellWidth: 20 },
          2: { cellWidth: 42.5, halign: 'left' },
          3: { cellWidth: 20 }
        },
        didParseCell: function (data) {
          if (data.section === 'body' && (data.column.index === 0 || data.column.index === 2)) {
            data.cell.styles.fontSize = 12.5
            data.cell.styles.fontStyle = 'bold'
          } else if (data.section === 'body' && (data.column.index === 1 || data.column.index === 3)) {
            data.cell.styles.fontSize = 12.5
            data.cell.styles.fontStyle = 'bold'
          }
          // 確保「統計」列的樣式
          if (data.section === 'body' && data.row.index === tableBody.length - 1) {
            if (data.column.index === 0) data.cell.styles.fontStyle = 'bold';
          }
        },
        tableWidth: 125,
        margin: { left: 7.5 }
      });
    }

    doc.save('overLimitOrder_' + Date.now() + '.pdf');

  } catch (error) {
    console.error('PDF Generation Error:', error);
    alert('PDF 產生失敗: ' + error.message);
  } finally {
    isLoading.value = false;
    window.$loadingBar.finish();
  }
}
</script>

<style scoped>
:deep(.hightLight td) {
  background-color: rgba(255, 0, 0, 0.2);
  color: rgba(255, 0, 0, 0.9);
  /* border-color: rgba(255, 0, 0, 0.75) !important; */
}

.content-to-capture {
  font-family: DFKai-sb;
  width: 125mm;
  /* 強制寬度，確保比例與列印相符 */
  margin: 0 auto;
  /* 置中 */
  background-color: white;
  padding: 2mm;
  /* 稍微留白 */
}

/** 重要!!! 列印table 格線調整 */
.n-table,
th,
td {
  background-color: unset;
  border: 1px solid black;
  border-color: black;
  border-collapse: collapse;
  border-radius: 0%;
  vertical-align: middle;
  padding: 4px 8px;
  line-height: 1.2;
  height: 100%;
}

/* 強制單元格內容垂直置中 */
.n-table td div {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 100%;
}

th,
td {
  border-top: unset;
  border-left: unset;
  /** 左邊 table 第一排會沒格線要在html上補 */
}

.n-table th {
  text-align: center;
  background-color: unset;
}

.n-table td.text-red {
  color: rgba(255, 0, 0, 0.9);
}

.text-size-7pt {
  font-size: 7pt;
}

.text-size-9pt {
  font-size: 9pt;
}

.text-size-10pt {
  font-size: 10pt;
}

.text-size-11pt {
  font-size: 11pt;
}

.text-size-12pt {
  font-size: 12pt;
}

.text-size-12_5pt {
  font-size: 12.5pt;
}

.text-size-13pt {
  font-size: 13pt;
}

.text-size-18pt {
  font-size: 18pt;
}
</style>