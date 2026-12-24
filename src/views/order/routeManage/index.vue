<template>
  <CommonPage show-footer>
    <div v-show="!showPrint">
      <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
        :get-data="api.read" @onDataChange="handleData">
        <MeQueryItem label="路線" :label-width="50">
          <n-select v-model:value="queryItems.call_time_select" :options="call_time_options"
            :consistent-menu-width="false" placeholder="選擇路線" clearable />
        </MeQueryItem>
        <MeModal ref="modalRef" width="600px">
          <NDataTable :columns="viewColumns" :data="modalForm.routes"></NDataTable>
        </MeModal>
      </MeCrud>
    </div>

    <AppCard v-show="showPrint" bordered bg="#fafafc dark:black" class="mb-30 min-h-60 rounded-4">
      <div class="flex-shrink-0 p-10">
        <n-button ghost class="ml-20" type="error" @click="cancelPrint">
          <i class="i-line-md:close mr-4" />
          取消
        </n-button>
        <n-button ghost class="ml-20" type="primary" :loading="isLoading" @click="downLoadPrint">
          <i class="i-line-md:download-loop mr-4" />
          下載路線
        </n-button>
      </div>
    </AppCard>

    <div v-show="showPrint" class="print-preview">
      <div v-for="(page, pIndex) in printPages" :key="pIndex" class="print-page content-to-capture">
        <n-h5 class="text-center text-size-28 my-2 text-#ff0000">
          良盛食品路線表
        </n-h5>
        <n-h5 class="my-2 text-size-18">
          <n-space>
            <span>日期:</span>
            <span>{{ printDate }}</span>
          </n-space>
        </n-h5>
        <n-h5 class="my-10 text-size-18">
          <n-space>
            <span>路線:</span>
            <span class="text-#ff0000">{{ routeName }}</span>
          </n-space>
        </n-h5>
        <n-table :single-line="false">
          <thead>
            <tr class="text-size-18 h-10">
              <th v-for="col in page.colCount" :key="col">店家名稱</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(cells, row) in page.rows" :key="row" class="text-size-18 h-10">
              <td v-for="(cell, col) in cells" :key="col">{{ cell }}</td>
            </tr>
          </tbody>
        </n-table>
        <div class="text-center text-size-14 mt-20">
          第 {{ pIndex + 1 }} 頁，共 {{ printPages.length }} 頁
        </div>
      </div>
    </div>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeQueryItem, MeModal } from '@/components'
import { useCrud } from '@/composables';
import { NDataTable } from 'naive-ui'

import api from './api'
import { formatDate, format_AM_PM_time } from '@/utils';
import { NButton, NFlex } from 'naive-ui'
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const $table = ref(null)
const showPrint = ref(false)
const isLoading = ref(false);
const call_time_options = ref([])
const queryItems = ref({})
const columns = ref([
  { title: '路線', key: 'name', width: 40, ellipis: ({ tooltip: true }) },
  {
    title: '叫貨時段', key: 'call_time', width: 60, render(row) {
      const end = new Date(row.call_time_end);
      const endTime = format_AM_PM_time(end)
      return `${endTime} 前`
    }
  },
  {
    title: '途經', key: 'routes', width: 150, render(row) {
      const routes = row.routes;
      let textArr = [];
      for (let index = 0; index < routes.length; index++) {
        if (index > 2) {
          textArr.push('...');
          break;
        } else {
          textArr.push(routes[index].name.customer_name)
        }
      }
      return h(NFlex, { align: 'center' }, {
        default: () => [
          textArr.join(' → '), h(
            NButton,
            {
              size: 'medium',
              type: 'primary',
              text: true,
              onClick: () => handleView(row, '詳細路線')
            },
            { icon: () => h('i', { class: 'i-gg:enter' }) }
          )
        ]
      })
    }
  },
  {
    title: '', key: 'operate', width: 40, ellipis: ({ tooltip: true }), render: (row) => h(NButton, {
      align: 'center',
      size: 'medium',
      type: 'primary',
      text: true,
      onClick: () => handlePdfList(row)
    },
      { icon: () => h('i', { class: 'i-gg:printer' }) }
    )
  },
]);
const viewColumns = ref([
  { title: '店名', key: 'name', render(row) { return row.name.customer_name } }
])

// 每頁版面：最多 4 欄 × 16 列 = 64 間店，超過自動分頁
const PAGE_COLS = 4
const PAGE_MAX_ROWS = 16
const PAGE_CAPACITY = PAGE_COLS * PAGE_MAX_ROWS
const printPages = ref([]) // [{ colCount, rows: [[name, ...], ...] }]
const routeName = ref('')
const printDate = ref('')

const {
  modalRef,
  modalForm,
  handleView
} = useCrud({
  name: '排程',
  initForm: { id: null, call_time_end: null, enable: true }
})

onMounted(() => {
  $table.value?.handleSearch()
  routeList()
})

//* 假資料
let arr = [];

Array.from({ length: 120 }).forEach((_, index) => {

  arr.push({ id: index + 1, name: "店家 " + (index + 1), sort: index })
})

async function routeList() {
  const data = await api.readRoutes()
  const list = []

  data.pageData.map(val => {
    const end = new Date(val.call_time_end)
    const endTime = format_AM_PM_time(end)
    list.push({ label: `${val.name} ${endTime} 前`, value: val.id })
  })
  call_time_options.value = list
}

/**
 * 將店家依序切成多頁，每頁最多 PAGE_COLS 欄 × PAGE_MAX_ROWS 列。
 * 每頁固定 4 欄，以「由上至下（每欄最多 16 列）、由左至右」依序填入，
 * 未填滿的欄位以空字串補齊 4 欄。
 */
function paginateStores(names) {
  const pages = []
  for (let start = 0; start < names.length; start += PAGE_CAPACITY) {
    const chunk = names.slice(start, start + PAGE_CAPACITY)
    const colCount = PAGE_COLS
    const rowCount = Math.min(PAGE_MAX_ROWS, chunk.length)
    const rows = []
    for (let r = 0; r < rowCount; r++) {
      const row = []
      for (let c = 0; c < colCount; c++) {
        row.push(chunk[c * PAGE_MAX_ROWS + r] ?? '')
      }
      rows.push(row)
    }
    pages.push({ colCount, rows })
  }
  return pages
}

function handlePdfList(row) {
  routeName.value = row.name
  printDate.value = formatDate(new Date())
  const names = (row.routes || []).map(rs => rs.name?.customer_name ?? '')
  printPages.value = paginateStores(names)
  showPrint.value = true
}

async function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    script.onerror = reject
    document.head.appendChild(script)
  })
}

async function downLoadPrint() {
  if (!printPages.value.length) {
    $message.warning('此路線沒有店家資料')
    return
  }
  isLoading.value = true
  window.$loadingBar.start()

  try {
    // 掛載 jsPDF 到 window 供字型腳本使用，且必須在 new jsPDF() 之前載入字型
    if (!window.jsPDF) {
      window.jsPDF = jsPDF
    }
    await loadScript('/fonts/NotoSansTC-Regular-normal.js')
    await loadScript('/fonts/NotoSansTC-Bold-bold.js')

    const doc = new jsPDF('p', 'mm', 'a4')
    doc.setFont('notosanstc', 'normal')
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const colWidth = 47.5

    printPages.value.forEach((page, pIndex) => {
      if (pIndex > 0) doc.addPage()

      let y = 18
      doc.setFontSize(20)
      doc.setTextColor(255, 0, 0)
      doc.text('良盛食品路線表', pageWidth / 2, y, { align: 'center' })

      y += 11
      doc.setFontSize(12)
      doc.setTextColor(0, 0, 0)
      doc.text(`日期：${printDate.value}`, 10, y)

      y += 8
      doc.text('路線：', 10, y)
      doc.setTextColor(255, 0, 0)
      doc.text(`${routeName.value}`, 22, y)
      doc.setTextColor(0, 0, 0)

      const tableWidth = colWidth * page.colCount
      autoTable(doc, {
        startY: y + 4,
        head: [Array.from({ length: page.colCount }, () => '店家名稱')],
        body: page.rows,
        theme: 'grid',
        tableWidth,
        margin: { left: (pageWidth - tableWidth) / 2, bottom: 15 },
        styles: {
          font: 'notosanstc',
          fontSize: 10.5,
          lineColor: [0, 0, 0],
          lineWidth: 0.1,
          textColor: [0, 0, 0],
          cellPadding: 2,
          minCellHeight: 12,
          valign: 'middle',
          halign: 'center',
          overflow: 'linebreak'
        },
        headStyles: {
          fillColor: [250, 250, 252],
          textColor: [0, 0, 0],
          fontSize: 13.5, // 18px (jsPDF 以 pt 為單位，18px = 13.5pt)
          fontStyle: 'normal'
        },
        columnStyles: Object.fromEntries(
          Array.from({ length: page.colCount }, (_, i) => [i, { cellWidth: colWidth }])
        )
      })
    })

    // 頁尾置中頁碼（以實際頁數為準）
    const totalPages = doc.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(10)
      doc.setTextColor(0, 0, 0)
      doc.text(`第 ${i} 頁，共 ${totalPages} 頁`, pageWidth / 2, pageHeight - 8, { align: 'center' })
    }

    doc.save(`${printDate.value}_路線表_${routeName.value}.pdf`)
  } catch (error) {
    console.error('PDF Generation Error:', error)
    $message.error('PDF 產生失敗: ' + error.message)
  } finally {
    isLoading.value = false
    window.$loadingBar.finish()
  }
}
function cancelPrint() {
  showPrint.value = false;
}
function handleData(data) {
  data.forEach(val => {
    const list = []
    val.routes.forEach(rts => {
      list.push({ name: rts })
    })
    val.routes = list
  })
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
}

/* 分頁預覽卡片（模擬 A4 紙張） */
.print-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  margin-bottom: 30px;
}

.print-page {
  width: 100%;
  max-width: 794px;
  min-height: 600px;
  padding: 24px 30px;
  box-sizing: border-box;
  background-color: #fff;
  color: #000;
  border: 1px solid #ddd;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.print-page :deep(.n-table) {
  table-layout: fixed;
}

.print-page :deep(th),
.print-page :deep(td) {
  text-align: center;
  color: #000;
}

.print-page :deep(th) {
  background-color: rgb(250, 250, 252);
}
</style>
