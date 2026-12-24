<template>
  <CommonPage show-footer>
    <div v-show="!showPrint">
      <div class="mb-20 flex justify-between items-center">
        <span v-if="roleCode === 'SUPER_ADMIN'" class="text-#2563eb">今日總計金額: {{ totalPrice !== null && totalPrice !==
          undefined ? Number(totalPrice).toFixed(1) : '0.0' }}</span>
        <n-button ghost class="ml-20" type="primary" @click="showPrintPage" :loading="showPrintloading"
          :disabled="isSearch || !queryItems.call_time_select">
          <i class="i-fe:printer mr-4" />
          產生總量表
        </n-button>
      </div>
      <div>
        <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
          :get-data="getTableData" @onDataChange="handleData">
          <MeQueryItem label="路線" :label-width="50">
            <n-select v-model:value="queryItems.call_time_select" :options='call_time_options' type="text"
              placeholder="請選擇路線" @update:value="handleGetRouteName" clearable />
          </MeQueryItem>
        </MeCrud>
      </div>
    </div>
    <AppCard v-show="showPrint" bordered bg="#fafafc dark:black" class="mb-30 min-h-60 rounded-4">
      <form class="p-16">
        <n-button ghost class="ml-20" type="error" @click="cancelPrint">
          <i class="i-line-md:close mr-4" />
          取消
        </n-button>
        <n-button ghost class="ml-20" type="primary" :loading="isLoading" @click="generatePDF">
          <i class="i-line-md:download-loop mr-4" />
          下載總量表
        </n-button>
      </form>
      <div class="content-to-capture">
        <n-h5 class="text-center text-size-20 my-0">
          良盛食品有限公司
        </n-h5>
        <n-h5 class="text-center text-size-20 my-0">總量表</n-h5>
        <n-h5 class="my-0 text-size-20">路線: {{ routeName }}</n-h5>
        <n-h5 class="my-0 text-size-20">
          日期: {{ new Date().toLocaleString('zh-TW', { year: 'numeric', month: 'numeric', day: 'numeric' }) }}
        </n-h5>
        <n-table :single-line="false">
          <thead>
            <tr class="text-size-20">
              <th colspan="2" style="background-color: unset;">吐司類</th>
              <th colspan="2" style="background-color: unset;">漢堡類</th>
            </tr>
            <tr class="text-size-20">
              <th>名稱</th>
              <th>數量</th>
              <th>名稱</th>
              <th>數量</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product, index in itemsData" :key="index" class="text-size-20 text-center">
              <td class="font-bold">{{ product.toastName }}</td>
              <td class="font-bold">
                {{ product.toastQt }}
              </td>
              <td class="font-bold">{{ product.burgerName }}</td>
              <td class="font-bold">
                {{ product.burgerQt }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </AppCard>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeQueryItem } from '@/components'
import { NButton } from 'naive-ui'
import api from './api'
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { sleep, format_AM_PM_time } from '@/utils';
import { useUserStore } from '@/store';

const $table = ref(null)
const showPrint = ref(false)
const showPrintloading = ref(false)
const isLoading = ref(false)
const queryItems = ref({})
const ItemsList = ref([])
const itemsData = ref([])
const totalPrice = ref(0)
const routesList = ref([])
const routeName = ref('')
const isSearch = ref(true)
const call_time_options = ref([])
const columns = ref([
  { title: '名稱', key: 'name', width: 50, fixed: 'left', ellipis: ({ tooltip: true }) },
  { title: '主項目', key: 'category', width: 50, fixed: 'left' },
  { title: '子項目', key: 'flavours', width: 50, fixed: 'left' },
  {
    title: '出貨總數', key: 'shipping_total', width: 50, fixed: 'left', render(row) {
      let sum = 0;
      row.routes_qt.forEach(val => sum += val.qt);
      return sum;
    }
  }
])

const userStore = useUserStore()
const roleCode = userStore.roles[0].code;

onMounted(() => {
  $table.value?.handleSearch()
  routeList()
})

async function getTableData() {
  const data = await api.read(queryItems.value)
  totalPrice.value = data.total_price
  return data;
}

async function showPrintPage() {

  if (!queryItems.value.call_time_select) {
    $message.warning("請先搜尋路線才能產生總量表")
    return
  }

  const itemLength = ItemsList.value.length

  if (!itemLength) {
    $message.warning("該路線無任何資料")
    return
  }

  window.$loadingBar.start()
  showPrintloading.value = true

  try {
    let arr = [];
    Array.from({ length: itemLength }).forEach(_ => arr.push({
      // 先產生分類空白清單
      toastName: '--',
      toastThick: null,
      toastQt: '--',
      burgerName: '--',
      burgerQt: '--'
    }))
    itemsData.value = arr

    // 取勾選訂單的產品
    let tIndex = 0, bIndex = 0
    ItemsList.value.forEach(val => {
      // 填入產品資料(土司和漢堡排成同一列)
      if (val.category.includes('吐司')) {
        itemsData.value[tIndex].toastName = val.name
        itemsData.value[tIndex].toastThick = val.spec
        itemsData.value[tIndex++].toastQt = val.routes_qt[0].qt
      } else {
        itemsData.value[tIndex].toastName = '--'
        itemsData.value[bIndex].burgerName = val.name
        itemsData.value[bIndex++].burgerQt = val.routes_qt[0].qt
      }
    })
    //清除空白列
    itemsData.value = itemsData.value.filter(val => val.toastName !== '--' || val.burgerName !== '--')

    await sleep(1000)

    showPrint.value = true;
    window.$loadingBar.finish();
  } catch (error) {
    console.error(error)
    window.$loadingBar.error()
  } finally {
    showPrintloading.value = false
  }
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
    // 紙張大小: 13.5cm × 19cm = 135mm × 190mm, 邊界各預留 5mm
    const doc = new jsPDF('p', 'mm', [135, 190])
    const pageWidth = doc.internal.pageSize.getWidth()

    // 4. 設定字型 (根據 Kaiti-normal.js 內容：this.addFont("Kaiti-normal.ttf", "Kaiti", "normal"))
    doc.setFont('notosanstc', 'normal')

    // 5. 產生內容
    // jsPDF text y 座標為基線位置，22pt ≈ 8mm
    // 上邊界 5mm + 字高 8mm = 基線 13mm，確保文字頂端從 5mm 開始
    let y = 13

    // Header Text - 使用計算後的 pageWidth 確保置中
    doc.setFontSize(22)
    doc.text('良盛食品有限公司', pageWidth / 2, y, { align: 'center' })

    y += 8
    doc.setFontSize(22)
    doc.text('總量表', pageWidth / 2, y, { align: 'center' })

    // Info Section
    y += 7
    doc.setFontSize(12)
    doc.text(`路線: ${routeName.value}`, 5, y)

    y += 5
    doc.setFontSize(12)
    const todayStr = new Date().toLocaleString('zh-TW', { year: 'numeric', month: 'numeric', day: 'numeric' })
    doc.text(`日期: ${todayStr}`, 5, y)

    // Table
    // 可用寬度 = 135 - 5 - 5 = 125mm
    const products = itemsData.value || []
    const tableBody = products.map(p => [
      p.toastName,
      p.toastQt,
      p.burgerName,
      p.burgerQt
    ]);

    autoTable(doc, {
      startY: y + 2,
      head: [
        [
          { content: '吐司類', colSpan: 2, styles: { halign: 'center', fontSize: 12 } },
          { content: '漢堡類', colSpan: 2, styles: { halign: 'center', fontSize: 12 } }
        ],
        [
          { content: '名稱', colSpan: 0, styles: { halign: 'center', fontSize: 12 } },
          { content: '數量', colSpan: 0, styles: { halign: 'center', fontSize: 12 } },
          { content: '名稱', colSpan: 0, styles: { halign: 'center', fontSize: 12 } },
          { content: '數量', colSpan: 0, styles: { halign: 'center', fontSize: 12 } }
        ]
      ],
      body: tableBody,
      theme: 'grid', // 使用 grid 主題以確保線條清晰
      styles: {
        font: 'notosanstc',
        fontSize: 12,
        lineColor: [0, 0, 0],
        lineWidth: 0.05,
        textColor: [0, 0, 0],
        cellPadding: 2,
        valign: 'middle',
        halign: 'center',
        overflow: 'linebreak' // 強制換行避免跑出格子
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
          // 名稱欄位
          data.cell.styles.fontSize = 12
          data.cell.styles.fontStyle = 'bold'
        } else if (data.section === 'body' && (data.column.index === 1 || data.column.index === 3)) {
          // 數量欄位
          data.cell.styles.fontSize = 12
          data.cell.styles.fontStyle = 'bold'
        }
      },
      tableWidth: 125,
      margin: { left: 5, bottom: 5 }
    })

    doc.save(todayStr + '_總量表.pdf')

  } catch (error) {
    console.error('PDF Generation Error:', error)
    alert('PDF 產生失敗: ' + error.message)
  } finally {
    isLoading.value = false
    window.$loadingBar.finish()
  }
}

function cancelPrint() {
  showPrint.value = false
  showPrintloading.value = false
}

async function routeList() {
  const data = await api.readRoutes()
  const list = []
  routesList.value = []

  data.pageData.map(val => {
    const end = new Date(val.call_time_end)
    const endTime = format_AM_PM_time(end)
    list.push({ label: `${val.name} ${endTime} 前`, value: val.id })
    routesList.value.push({ id: val.id, name: val.name })
  })
  call_time_options.value = list
  handleRouteColumnName()
}

function handleRouteColumnName() {
  // 處理路線欄位-- 資料從路線 API 取得
  routesList.value.forEach(el => {
    columns.value.push({
      title: el.name, key: 'route_qt', width: 50, render(row) {
        const d = row.routes_qt.filter(rv => rv.id == el.id);
        return d.length ? d[0].qt : 0
      }
    })
  })
}

function handleData(data) {
  ItemsList.value = data
  isSearch.value = !queryItems.value?.call_time_select
  if (!queryItems.value?.call_time_select) {
    routeName.value = ''
  }
}

function handleGetRouteName(id) {
  // 選擇路線匹配 id
  if (!id) {
    routeName.value = ''
    isSearch.value = true
    return
  }
  const ro = routesList.value.filter(val => val.id === id)
  routeName.value = ro.length ? ro[0].name : ''
  isSearch.value = true;
}

</script>
<style scoped>
.content-to-capture {
  font-family: DFKai-sb;
  width: 125mm;
  margin: 0 auto;
  background-color: white;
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
</style>