<!--------------------------------
 - @Author: Ronnie Zhang
 - @LastEditor: Ronnie Zhang
 - @LastEditTime: 2024/04/01 15:52:40
 - @Email: zclzone@outlook.com
 - Copyright © 2023 Ronnie Zhang(大脸怪) | https://isme.top
 --------------------------------->

<template>
  <CommonPage>
    <template #action>
      <NButton type="primary" @click="handleAdd()">
        <i class="i-material-symbols:add mr-4 text-18" />
        新增等級
      </NButton>
    </template>

    <!-- *之後會被 MeCrud component 取代* -->
    <AppCard bordered bg="#fafafc dark:black" class="mb-30 min-h-60 rounded-4">
      <form class="flex justify-between p-16" @submit.prevent="handleSearch()">
        <n-scrollbar x-scrollable>
          <n-space :size="[32, 16]" class="p-10">
            <MeQueryItem label="等級" :label-width="50">
              <n-input v-model:value="queryItems.no" type="text" placeholder="請輸入等級" clearable />
            </MeQueryItem>
            <MeQueryItem label="折扣" :label-width="50">
              <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入折扣" clearable />
            </MeQueryItem>
          </n-space>
        </n-scrollbar>
        <div class="flex-shrink-0 p-10">
          <n-button ghost type="primary" @click="handleReset">
            <i class="i-fe:rotate-ccw mr-4" />
            重設
          </n-button>
          <n-button attr-type="submit" class="ml-20" type="primary">
            <i class="i-fe:search mr-4" />
            搜尋
          </n-button>
        </div>
      </form>
    </AppCard>

    <!-- *假資料，之後會被 MeCrud component 取代* -->
    <NDataTable :columns="columns" :data="tableData" :pagination="pagination" />

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalForm">
        <n-form-item label="等級" path="name" :rule="{
          required: true,
          message: '請輸入等級',
          trigger: ['input', 'blur']
        }">
          <n-input v-model:value="modalForm.name" />
        </n-form-item>
        <n-form-item label="折扣" path="discount" :rule="{
          required: true,
          message: '請輸入折扣',
          trigger: ['input', 'blur']
        }">
          <n-input v-model:value="modalForm.discount" />
        </n-form-item>
        <n-form-item label="狀態" path="enable">
          <NSwitch v-model:value="modalForm.enable">
            <template #checked>
              啟用
            </template>
            <template #unchecked>
              停用
            </template>
          </NSwitch>
        </n-form-item>
      </n-form>
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NSwitch } from 'naive-ui'
import api from './api'

defineOptions({ name: 'RoleMgt' })

const router = useRouter()

const $table = ref(null)

/** QueryBar篩選參數（可選） */
const queryItems = ref({})

const pagination = ref({ pageSize: 10 });

const {
  modalRef,
  modalFormRef,
  modalAction,
  modalForm,
  handleAdd,
  handleDelete,
  handleEdit
}
  = useCrud({
    name: '等級',
    doCreate: api.create,
    doDelete: api.delete,
    doUpdate: api.update,
    initForm: { enable: true },
    refresh: (_, keepCurrentPage) => $table.value?.handleSearch(keepCurrentPage),
  })

const columns = [
  { title: '等級', key: 'name', width: 30 },
  { title: '折扣', key: 'discount', width: 30 },
  {
    title: '狀態',
    key: 'enable',
    width: 30,
    render: row =>
      h(
        NSwitch,
        {
          size: 'small',
          rubberBand: false,
          value: row.enable,
          loading: !!row.enableLoading,
          onUpdateValue: () => handleEnable(row),
        },
        {
          checked: () => '啟用',
          unchecked: () => '停用',
        },
      ),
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
            onClick: () => handleEdit(row),
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:edit-outline' }),
          },
        ),
        h(
          NButton,
          {
            size: 'small',
            type: 'error',
            text: true,
            onClick: () => handleDelete(row.id),
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:delete-outline' }),
          },
        ),
      ]
    },
  },
]

async function handleEnable(row) {
  row.enableLoading = true
  try {
    await api.update({ id: row.id, enable: !row.enable })
    row.enableLoading = false
    $message.success('操作成功')
    $table.value?.handleSearch()
  }
  catch (error) {
    console.error(error)
    row.enableLoading = false
  }
}
function handleReset() {
  queryItems.value.no = null;
  queryItems.value.name = null;
  queryItems.value.exceed = null;
}

//* 假資料
const tableData = reactive([
  {
    id: 1,
    name: 'A 級',
    discount: '8折',
    enable: true,
    remarks: ''
  },
  {
    id: 2,
    name: 'B 級',
    discount: '7折',
    enable: true,
    remarks: ''
  },
  {
    id: 3,
    name: 'C 級',
    discount: '原價',
    enable: false,
    remarks: ''
  }
])
</script>
