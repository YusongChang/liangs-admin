<template>
  <CommonPage show-footer>
    <template #action>
      <NButton type="primary" @click="handleAdd()">
        新增庫存
      </NButton>
    </template>
    <NDataTable :columns="columns" :data="tableData" />

    <MeModal ref="modalRef" width="520px">
      <NDataTable :columns="productColumns" :data="modalAction === 'add' ? productAddTable : tableData" />
    </MeModal>

  </CommonPage>
</template>

<script setup>
import { MeModal } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable, NInputNumber } from 'naive-ui'
import api from './api'

const {
  modalRef,
  modalAction,
  handleAdd,
  handleEdit,
} = useCrud({
  name: '庫存',
  initForm: { id: null, call_time: { start: null, end: null }, break_day: null, status: 'false', enable: true },
  doCreate: api.create,
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch(),
})

const rules = {
}
const columns = [
  { title: '名稱', key: 'name', width: 80, ellipis: ({ tooltip: true }) },
  { title: '庫存量', key: 'left_qt', width: 80, ellipis: ({ tooltip: true }) },
  {
    title: '操作',
    key: 'actions',
    width: 30,
    render(row) {
      return h(
        NButton,
        {
          size: 'small',
          type: 'primary',
          text: true,
          onClick: () => handleEdit(row, '編輯庫存')
        },
        {
          default: () => '',
          icon: () => h('i', { class: 'i-material-symbols:edit-outline' })
        }
      )
    }
  },
]
const productColumns = [
  { title: '名稱', key: 'name', width: 150 },
  {
    title: '庫存量', key: 'left_qt', width: 80,
    render(row) {
      return h(NInputNumber, {
        value: row.left_qt,
        clearable: true,
        onUpdateValue(v) {
          row.left_qt = v;
        }
      })
    }
  },
]

//* 假資料
const tableData = reactive([
  {
    id: 1,
    name: '吐司',
    left_qt: 260
  },
  {
    id: 2,
    name: '厚片土司',
    left_qt: 700
  },
  {
    id: 3,
    name: '丹麥吐司',
    left_qt: 800
  },
  {
    id: 4,
    name: '漢堡',
    left_qt: 900
  },
  {
    id: 5,
    name: '漢堡',
    left_qt: 380
  }
])
const productAddTable = reactive([
  {
    id: 1,
    name: '吐司',
    left_qt: null
  },
  {
    id: 2,
    name: '厚片土司',
    left_qt: null
  },
  {
    id: 3,
    name: '丹麥吐司',
    left_qt: null
  },
  {
    id: 4,
    name: '漢堡',
    left_qt: null
  },
  {
    id: 5,
    name: '漢堡',
    left_qt: null
  }
])
</script>