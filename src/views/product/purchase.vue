<template>
  <CommonPage show-footer>

    <n-tabs v-model:value="tabCategory" type="card" class="mb-10" size="large" @update:value="handleTabs"
      @close="handleTabs(null)" closable>
      <n-tab v-for="item in category_options" :key="item.id" :name="item.label">
      </n-tab>
    </n-tabs>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      :get-data="handleRead">
    </MeCrud>

    <AppCard bordered class="mb-30 min-h-60 rounded-4">
      <div class="flex justify-end p-10">
        <n-button ghost type="primary" class="mr-10" @click="handleReset">
          <i class="i-fe:rotate-ccw mr-4" />
          重設
        </n-button>
        <n-button type="primary" @click="handlePurchase">
          加入補貨
        </n-button>
      </div>
    </AppCard>

    <MeModal ref="modalRef" width="520px">
      <n-table>
        <thead>
          <tr>
            <th>名稱</th>
            <th>主項目</th>
            <th>子項目</th>
            <th>進貨數量</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in modalForm.data" :key="item.id">
            <td>{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td>{{ item.flavour }}</td>
            <td>{{ item.import_qt }}</td>
          </tr>
        </tbody>
      </n-table>
    </MeModal>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NInput, NInputNumber } from 'naive-ui'
import api from './api'
import { min } from 'lodash-es'

const $table = ref(null)
const tableData = ref([])
const category_options = ref([])
const queryItems = ref({ category_id: null })
const tabCategory = ref(null)
const columns = ref([
  { title: '名稱', key: 'name', width: 80, ellipis: ({ tooltip: true }) },
  { title: '子項目', key: 'flavour', width: 80 },
  { title: '片數', key: 'spec', width: 80 },
  { title: '單價', key: 'unit_price', width: 80 },
  { title: '目前庫存', key: 'remain_qt', width: 80 },
  {
    title: '進貨數量', key: 'import_qt', width: 80, render(row) {
      return h(NInputNumber, {
        value: row?.import_qt ?? 0,
        min: 0,
        clearable: true,
        onUpdateValue(v) {
          v = v ?? 0
          row.import_qt = v
          row.final_qt = row.remain_qt + v
        }
      });
    }
  },
  { title: '進貨後庫存', key: 'final_qt', width: 80 },
])

onMounted(() => {
  $table.value?.handleSearch()
  categoryList()
})

const {
  modalRef,
  modalForm,
  handleEdit,
} = useCrud({
  name: '產品',
  initForm: { enable: true, import_qt: 0, data: [] },
  doUpdate: api.updatePurchase,
  refresh: () => $table.value?.handleSearch(),
})

async function handleRead() {
  const data = await api.readPurchase(queryItems.value)

  data.pageData.map(val => {
    Object.assign(val, { import_qt: 0 }) // 補上參數 import_qt
  })

  tableData.value = data.pageData

  return data
}

async function categoryList() {
  const data = await api.readCategory()
  category_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}

function handleTabs(tab = null) {
  const category = category_options.value.filter(val => val.label === tab)
  if (category.length) {
    queryItems.value.category_id = category[0].value
  } else {
    tabCategory.value = null
    queryItems.value.category_id = null
  }
  $table.value?.handleSearch()
}

function handleReset() {
  tabCategory.value = null
  queryItems.value.category_id = null
  $table.value?.handleSearch()
}

function handlePurchase() {

  const filteredData = tableData.value.filter(val =>
    !isNaN(val.import_qt) &&
    val.import_qt !== null &&
    val.import_qt > 0
  )

  if (filteredData.length)
    handleEdit({ data: filteredData }, '補貨清單確認', '確認')
}

</script>