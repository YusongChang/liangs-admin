<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="primary" @click="handleAdd">
          新增產品
        </NButton>
        <NButton type="primary" @click="handleBatchAdd">
          批次新增
        </NButton>
      </n-flex>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      :get-data="api.read">
      <MeQueryItem label="名稱" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入名稱" clearable />
      </MeQueryItem>
      <MeQueryItem label="主項目" :label-width="50">
        <n-select v-model:value="queryItems.category_id" :options="category_options" placeholder="輸入主項目"
          @update:value="" clearable />
      </MeQueryItem>
      <MeQueryItem label="子項目" :label-width="50">
        <n-select v-model:value="queryItems.flavour_id" :options="flavour_options" placeholder="輸入子項目" @update:value=""
          clearable />
      </MeQueryItem>
      <MeQueryItem label="片數" :label-width="50">
        <n-select v-model:value="queryItems.spec_id" :options="spec_options" placeholder="選擇片數" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalForm"
        :disabled="modalAction === 'view'" :rules="rules">
        <n-form-item label="主項目" path="category">
          <n-auto-complete v-model:value="modalForm.category" :options="category_options"
            @update:value="handleUpdateCategory" clearable />
        </n-form-item>
        <n-form-item label="子項目" path="flavour">
          <n-auto-complete v-model:value="modalForm.flavour" :options="flavour_options"
            @update:value="handleUpdateFlavour" clearable />
        </n-form-item>
        <n-form-item ref="inputNameRef" label="名稱" path="name">
          <n-input v-model:value="modalForm.name" clearable />
        </n-form-item>
        <n-form-item label="片數" path="spec_id">
          <n-select v-model:value="modalForm.spec_id" :options="spec_options" clearable />
        </n-form-item>
        <n-form-item :label="'成本'" path="cost">
          <n-input-number v-model:value="modalForm.cost" clearable class="w-100%" :min="0" :precision="1" :step="0.1" />
        </n-form-item>
        <n-form-item :label="'預設賣價'" path="default_price">
          <n-input-number v-model:value="modalForm.default_price" clearable class="w-100%" :min="0" :precision="1"
            :step="0.1" />
        </n-form-item>
        <n-form-item v-if="modalAction === 'add'" :label="'原始庫存'" path="original_qt">
          <n-input-number v-model:value="modalForm.original_qt" clearable class="w-100%" :min="0"
            @update:value="handleRemain" />
        </n-form-item>
        <n-form-item v-else :label="'原始庫存'">
          {{ modalForm.original_qt }}
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalBatchRef" width="1500px">
      <n-form ref="modalBatchFormRef" label-placement="left" label-align="left" :label-width="80"
        :model="modalBatchForm" :disabled="modalAction === 'view'" :rules="rules">
        <n-form-item label="主項目" path="category">
          <n-auto-complete v-model:value="modalBatchForm.category" :options="category_options"
            @update:value="handleBatchUpdateCategory" clearable />
        </n-form-item>
        <n-form-item label="子項目" path="flavour">
          <n-auto-complete v-model:value="modalBatchForm.flavour" :options="flavour_options"
            @update:value="handleBatchUpdateFlavour" clearable />
        </n-form-item>
        <n-form-item ref="inputBatchNameRef" label="名稱" path="name">
          <n-input v-model:value="modalBatchForm.name" clearable />
        </n-form-item>
        <n-form-item label="片數" path="spec_id">
          <n-select v-model:value="modalBatchForm.spec_id" :options="spec_options" clearable />
        </n-form-item>
        <n-form-item :label="'成本'" path="cost">
          <n-input-number v-model:value="modalBatchForm.cost" clearable class="w-100%" />
        </n-form-item>
        <n-form-item :label="'預設賣價'" path="default_price">
          <n-input-number v-model:value="modalBatchForm.default_price" clearable class="w-100%" />
        </n-form-item>
        <n-form-item :label="'原始庫存'" path="original_qt">
          <n-input-number v-model:value="modalBatchForm.original_qt" clearable class="w-100%" />
        </n-form-item>
      </n-form>
      <n-space justify="end" class="mb-10">
        <NButton type="primary" @click="batchAddItem">
          <template #icon>
            <n-icon class="i-ic:baseline-plus" />
          </template>
          加入
        </NButton>
      </n-space>
      <NDataTable :columns="batchColumns" :data="tableData" />
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud, useForm, useModal } from '@/composables'
import { NButton, NDataTable } from 'naive-ui'
import api from './api'
import { sleep } from '@/utils'
import { useUserStore } from '@/store'

const $table = ref(null)
const category_options = ref([])
const flavour_options = ref([])
const spec_options = ref([])
const inputNameRef = ref(null)
const inputBatchNameRef = ref(null)
const tableData = ref([])
const userStore = useUserStore()
const roleCode = userStore.roles[0].code;

/** QueryBar篩選參數（可選） */
const queryItems = ref({ category_id: null, flavour_id: null, spec_id: null })

onMounted(() => {
  $table.value?.handleSearch()
  categoryList()
  flavourList()
  specList()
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
  name: '產品',
  initForm: { name: null, category_id: null, flavour_id: null, remain_qt: 0, cost: 0, default_price: 0, original_qt: 0 },
  doCreate: api.create,
  doDelete: api.delete,
  doUpdate: api.update,
  refresh: () => { tableData.value = []; $table.value?.handleSearch() }
})

// const {
//   modalRef: modalBatchRef,
//   modalFormRef: modalBatchFormRef,
//   modalForm: modalBatchForm,
//   handleAdd: handleBatchAdd,
// } = useCrud({
//   name: '產品(批次)',
//   initForm: { batch: [] },
//   doCreate: api.create,
// })

const [modalBatchRef, okLoading] = useModal()
const [modalBatchFormRef, modalBatchForm] = useForm()

const rules = {
  name: [{
    required: true,
    message: '請輸入產品名稱',
    trigger: ['input', 'blur']
  }],
  category: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇主項目')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  flavour: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇子項目')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  cost: [
    {
      required: true,
      validator(rule, value) {
        if (value === undefined || value === null) {
          return new Error('請輸入成本')
        } else if (!/^\d+(\.\d)?$/.test(value)) {
          return new Error('成本必須是正整數或小數一位')
        }
        return true
      },
      trigger: ['input', 'blur']
    }],
  default_price: [
    {
      required: true,
      validator(rule, value) {
        if (value === undefined || value === null) {
          return new Error('請設定價格')
        } else if (!/^\d+(\.\d)?$/.test(value)) {
          return new Error('價格必須是正整數或小數一位')
        }
        return true
      },
      trigger: ['input', 'blur']
    }],
  original_qt: [
    {
      required: true,
      validator(rule, value) {
        if (value === undefined || value === null) {
          return new Error('請輸入庫存')
        } else if (!/^\d*$/.test(value)) {
          return new Error('數量必須是正整數')
        }
        return true
      },
      trigger: ['input', 'blur']
    }]
}

const columns = [
  { title: '名稱', key: 'name', width: 50, ellipis: ({ tooltip: true }) },
  { title: '主項目', key: 'category', width: 50 },
  { title: '子項目', key: 'flavour', width: 50 },
  { title: '片數', key: 'spec', width: 50 },
  {
    title: '成本', key: 'cost', width: 50
  },
  {
    title: '預設賣價', key: 'default_price', width: 50
  },
  {
    title: '原始庫存', key: 'original_qt', width: 50
  },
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
            onClick: () => {
              handleEdit(row, '編輯產品')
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
];

const batchColumns = [
  { title: '名稱', key: 'name', width: 5, ellipis: ({ tooltip: true }) },
  { title: '主項目', key: 'category', width: 80 },
  { title: '子項目', key: 'flavour', width: 80 },
  { title: '片數', key: 'spec', width: 80 },
  { title: '成本', key: 'cost', width: 80 },
  { title: '預設賣價', key: 'default_price', width: 80 },
  { title: '原始庫存', key: 'original_qt', width: 80 },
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
            type: 'error',
            text: true,
            style: 'margin-left: 12px;',
            onClick: () => handleDeleteItem(row)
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

function handleUpdateCategory(category) {
  if (!category) return

  const flavour =
    modalForm.value.flavour === undefined || !modalForm.value.flavour ?
      '' : modalForm.value.flavour

  modalForm.value.name = flavour + category

  const ctg = getOptionValue(category_options, category)

  if (ctg.length)
    modalForm.value.category_id = ctg[0].value;

  inputNameRef.value?.restoreValidation()
}

function handleUpdateFlavour(flavour) {
  if (!flavour) return

  const category =
    modalForm.value.category === undefined || !modalForm.value.category ?
      null : modalForm.value.category


  modalForm.value.name = flavour + category

  const flr = getOptionValue(flavour_options, flavour)

  if (flr.length)
    modalForm.value.flavour_id = flr[0].value;

  inputNameRef.value?.restoreValidation()
}

function handleBatchUpdateCategory(category) {
  if (!category) return

  const flavour =
    modalBatchForm.value.flavour === undefined || !modalBatchForm.value.flavour ?
      '' : modalBatchForm.value.flavour

  modalBatchForm.value.name = flavour + category

  const ctg = getOptionValue(category_options, category)

  if (ctg.length)
    modalBatchForm.value.category_id = ctg[0].value;

  inputBatchNameRef.value?.restoreValidation()
}

function handleBatchUpdateFlavour(flavour) {
  if (!flavour) return

  const category =
    modalBatchForm.value.category === undefined || !modalBatchForm.value.category ?
      null : modalBatchForm.value.category


  modalBatchForm.value.name = flavour + category

  const flr = getOptionValue(flavour_options, flavour)

  if (flr.length)
    modalBatchForm.value.flavour_id = flr[0].value;

  inputBatchNameRef.value?.restoreValidation()
}

function getOptionValue(options = [], name) {

  if (!options.value.length) return []

  return options.value.filter(val => val.label === name)
}

function handleBatchAdd() {
  modalBatchRef.value?.open({
    title: '批次新增產品',
    width: '1500px',
    okText: '確定',
    cancelText: '取消',
    closeOnEsc: false,
    maskClosable: false,
    async onOk() {

      if (modalBatchForm.value.batch === undefined || !modalBatchForm.value.batch.length) {
        $message.warning('尚未新增產品!')
        return false
      }

      okLoading.value = true

      const payload = {
        batch: modalBatchForm.value.batch
      }

      $message.loading('批次新增處理中...', { key: 'modalBatch' })
      await sleep(3000)
      await api.batchCreate(payload)
      okLoading.value = false
      $table.value?.handleSearch()
      tableData.value = []
      // return false // 返回 false 默認不關閉
    },
    onCancel(message) {
      // $message.info(message ?? '已取消')
    },
  });
}

function batchAddItem() {
  handleValidation(modalBatchFormRef).then(() => {

    let spec = spec_options.value.filter(val => val.value === modalBatchForm.value.spec_id)

    if (!spec.length) {
      spec = [{ label: null }]
    }

    if (!modalBatchForm.value.category)
      return

    const item = {
      name: modalBatchForm.value.name,
      category: modalBatchForm.value.category,
      flavour: modalBatchForm.value.flavour,
      spec: spec[0].label,
      category_id: modalBatchForm.value.category_id,
      flavour_id: modalBatchForm.value.flavour_id,
      spec_id: spec[0].label ? modalBatchForm.value.spec_id : null,
      cost: modalBatchForm.value.cost,
      default_price: modalBatchForm.value.default_price,
      original_qt: modalBatchForm.value.original_qt,
      remain_qt: modalBatchForm.value.original_qt
    }

    console.log(item);


    tableData.value.push(item)

    modalBatchForm.value = null
    modalBatchForm.value = { batch: tableData.value }
    modalBatchForm.value.name = null
    modalBatchForm.value.category_id = null
    modalBatchForm.value.flavour_id = null
    modalBatchForm.value.spec_id = null
    modalBatchForm.value.category = null
    modalBatchForm.value.flavour = null
    modalBatchForm.value.spec = null
    modalBatchForm.value.cost = null
    modalBatchForm.value.default_price = null
    modalBatchForm.value.original_qt = null
  })
}

async function handleValidation(ref) {
  return await ref.value?.validate(
    (errors) => {
      if (errors) {
        $message.error("有欄位未填寫!")
        console.error(errors);
      }
    }
  );
}

function handleDeleteItem(row) {
  tableData.value = tableData.value.filter((val) => val.name !== row.name)
}

function handleSearchCategory(category) {
  // 搜尋項目用於綁定 autocomplete update event 
  const ctg = category_options.value.filter(val => val.label === category)
  if (ctg.length)
    queryItems.value.category_id = ctg[0].value
}

function handleSearchFlavour(flavour) {
  // 搜尋項目用於綁定 autocomplete update event 
  const flr = flavour_options.value.filter(val => val.label === flavour)
  if (flr.length)
    queryItems.value.flavour_id = flr[0].value
}

function handleRemain(value) {
  modalForm.value.remain_qt = value
}
</script>