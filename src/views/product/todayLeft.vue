<template>
  <CommonPage show-footer>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      :get-data="api.readInventory">
      <MeQueryItem label="名稱" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入名稱" clearable />
      </MeQueryItem>
      <MeQueryItem label="主項目" :label-width="50">
        <n-select v-model:value="queryItems.category_id" :options="category_options" placeholder="選擇主項目" clearable />
      </MeQueryItem>
      <MeQueryItem label="子項目" :label-width="50">
        <n-select v-model:value="queryItems.flavour_id" :options="flavour_options" placeholder="選擇子項目" clearable />
      </MeQueryItem>
      <MeQueryItem label="片數" :label-width="50">
        <n-select v-model:value="queryItems.spec_id" :options="spec_options" placeholder="選擇片數" clearable />
      </MeQueryItem>
    </MeCrud>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeQueryItem } from '@/components'
import api from './api'

const $table = ref(null)
const queryItems = ref({ category_id: null, flavour_id: null, spec_id: null })
const category_options = ref([])
const flavour_options = ref([])
const spec_options = ref([])

onMounted(() => {
  $table.value?.handleSearch()
  categoryList()
  flavourList()
  specList()
})

const columns = [
  { title: '名稱', key: 'name', width: 80, ellipis: ({ tooltip: true }) },
  { title: '主項目', key: 'category', width: 80 },
  { title: '子項目', key: 'flavour', width: 80 },
  { title: '片數', key: 'spec', width: 80 },
  { title: '剩餘數量', key: 'remain_qt', width: 80 },
]

async function categoryList() {
  const data = await api.readCategory();
  category_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}
async function flavourList() {
  const data = await api.readFlavour();
  flavour_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}
async function specList() {
  const data = await api.readSpec();
  spec_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}
</script>