<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="primary" @click="handleAdd()">
          新增產品主項目
        </NButton>
        <NButton ghost type="primary" @click="handleFlavourAdd()">
          新增產品子項目
        </NButton>
        <NButton type="primary" @click="handleSpecAdd()">
          新增片數
        </NButton>
        <!-- <NButton type="primary" @click="handleImport">
          批次新增
        </NButton> -->
      </n-flex>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      @onDataChange="handleCategorySort" :get-data="api.read">
      <MeQueryItem label="主項目" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="輸入主項目" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeCrud ref="$flavourTable" v-model:query-items="flavourQueryItems" :scroll-x="1200" :columns="flavour_columns"
      :remote="false" :get-data="api.readFlavour">
      <MeQueryItem label="子項目" :label-width="50">
        <n-input v-model:value="flavourQueryItems.name" type="text" placeholder="輸入子項目" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeCrud ref="$specTable" v-model:query-items="specQueryItems" :scroll-x="1200" :columns="spec_columns"
      :remote="false" :get-data="api.readSpec">
      <MeQueryItem label="片數" :label-width="50">
        <n-input v-model:value="specQueryItems.name" type="text" placeholder="輸入片數" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalForm">
        <n-form-item label="主項目" :rule="{
          required: true,
          message: '請輸入主項目',
          trigger: ['input', 'blur']
        }" path="name">
          <n-input v-model:value="modalForm.name" clearable />
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalFlavourRef" width="520px">
      <n-form ref="modalFlavourFormRef" label-placement="left" label-align="left" :label-width="80"
        :model="modalFlavourForm">
        <n-form-item label="子項目" :rule="{
          required: true,
          message: '請輸入子項目',
          trigger: ['input', 'blur']
        }" path="name">
          <n-input v-model:value="modalFlavourForm.name" clearable />
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalSpecRef" width="520px">
      <n-form ref="modalSpecFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalSpecForm">
        <n-form-item label="片數" :rule="{
          required: true,
          message: '請輸入片數',
          trigger: ['input', 'blur']
        }" path="name">
          <n-input v-model:value="modalSpecForm.name" clearable />
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalSortRef" :modalStyle="{ width: '520px', height: '700px', 'overflow-y': 'scroll' }">
      <NDataTable ref="categorySortTable" :columns="sortColumns" :data="categoryData" />
    </MeModal>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton } from 'naive-ui'
import api from './api'
import Sortable from 'sortablejs/modular/sortable.core.esm';

const $table = ref(null)
const $flavourTable = ref(null)
const $specTable = ref(null)
const categorySortTable = ref(null);
const categoryData = ref([]);

/** QueryBar篩選參數（可選） */
const queryItems = ref({})
const flavourQueryItems = ref({})
const specQueryItems = ref({})

onMounted(() => {
  $table.value?.handleSearch()
  $flavourTable.value?.handleSearch()
  $specTable.value?.handleSearch()
})

watch(categorySortTable, (newEl) => {

  if (!newEl) return

  const el = newEl.$el.querySelectorAll(
    `.n-data-table >
    .n-data-table-wrapper>
    .n-data-table-base-table >
    .n-data-table-base-table-body  >
    .n-scrollbar-container >
    .n-scrollbar-content >
    .n-data-table-table >
    .n-data-table-tbody`,
  )[0]

  if (!el) return

  new Sortable(el, {
    group: "drag",
    sort: true,
    animation: 150,
    onEnd: (e) => {

      if (e.oldIndex === e.newIndex) return

      sortItems(e.from.children)
    },
  });
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleAdd,
  handleEdit,
  handleDelete,
} = useCrud({
  name: '主項目',
  initForm: { enable: true },
  doCreate: api.create,
  doDelete: api.delete,
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalFlavourRef,
  modalFormRef: modalFlavourFormRef,
  modalForm: modalFlavourForm,
  modalAction: modalFlavourAction,
  handleAdd: handleFlavourAdd,
  handleEdit: handleFlavourEdit,
  handleDelete: handleFlavourDelete,
} = useCrud({
  name: '子項目',
  initForm: { enable: true },
  doCreate: api.createFlavour,
  doDelete: api.deleteFlavour,
  doUpdate: api.updateFlavour,
  refresh: () => $flavourTable.value?.handleSearch(),
})

const {
  modalRef: modalSpecRef,
  modalFormRef: modalSpecFormRef,
  modalForm: modalSpecForm,
  modalAction: modalSpecAction,
  handleAdd: handleSpecAdd,
  handleEdit: handleSpecEdit,
  handleDelete: handleSpecDelete,
} = useCrud({
  name: '片數',
  initForm: { enable: true },
  doCreate: api.createSpec,
  doDelete: api.deleteSpec,
  doUpdate: api.updateSpec,
  refresh: () => $specTable.value?.handleSearch(),
})

const {
  modalRef: modalSortRef,
  modalForm: modalSortForm,
  handleEdit: handleSortEdit,
} = useCrud({
  name: '主項目排序',
  doUpdate: api.updateSort,
  refresh: () => $table.value?.handleSearch(),
})

function handleCategorySort(data) {
  categoryData.value = data
}

function sortItems(el) {

  if (!el?.length) return

  let sorted = []
  for (let index = 0; index < el?.length; index++) {
    const data = el[index].children[1].children[0].getAttribute('data')
    let item = JSON.parse(data)
    item.sort = index + 1
    sorted.push(item)
  }

  if (!sorted?.length) {
    return
  }

  // 避免直接賦值 sortable 有時失靈
  categoryData.value.forEach(ctd => {
    sorted.forEach(sort => {
      if (ctd.id === sort.id) {
        ctd.sort = sort.sort
      }
    })
  });
  modalSortForm.value = categoryData.value
}

const columns = [
  { title: '主項目', key: 'name', width: 80 },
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
            onClick: () => handleEdit(row, '編輯')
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
        ),
        h(
          NButton,
          {
            size: 'small',
            type: 'info',
            text: true,
            style: 'margin-left: 12px;',
            onClick: () => handleSortEdit(categoryData.value, '編輯排序')
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-icon-park:sort-two' })
          },
        )
      ]
    }
  },
];
const flavour_columns = [
  { title: '子項目', key: 'name', width: 80 },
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
            onClick: () => handleFlavourEdit(row, '編輯')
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
            onClick: () => handleFlavourDelete(row.id)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
          },
        )
      ]
    }
  },
];
const spec_columns = [
  { title: '片數', key: 'name', width: 80 },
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
            onClick: () => handleSpecEdit(row, '編輯')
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
            onClick: () => handleSpecDelete(row.id)
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
          },
        )
      ]
    }
  },
];
const sortColumns = [
  {
    title: '主項目', key: 'name', width: 80, ellipis: ({ tooltip: true })
  },
  {
    title: '', key: 'draggable', width: 10, render(row) {
      return h(
        NButton,
        { text: true, class: 'drag-btn', data: JSON.stringify(row) },
        {
          icon: () => h('i', { class: 'i-mdi-light:menu' })
        }
      )
    }
  }
]
</script>