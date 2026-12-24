<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="primary" @click="handleAdd">
          新增廠商
        </NButton>
        <NButton type="primary" @click="handleImport">
          批次新增
        </NButton>
      </n-flex>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :get-data="api.read"
      :remote="false">
      <MeQueryItem label="廠商" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入廠商名稱" clearable />
      </MeQueryItem>
      <MeQueryItem label="統編" :label-width="50">
        <n-input v-model:value="queryItems.gui_number" type="text" placeholder="請輸入統一編號" clearable />
      </MeQueryItem>
      <MeQueryItem label="聯絡人" :label-width="50">
        <n-input v-model:value="queryItems.contact_person" type="text" placeholder="請輸入聯絡人" clearable />
      </MeQueryItem>
      <MeQueryItem label="手機" :label-width="50">
        <n-input v-model:value="queryItems.cellphone_number" type="text" placeholder="請輸入手機" clearable />
      </MeQueryItem>
      <MeQueryItem label="市話" :label-width="50">
        <n-input v-model:value="queryItems.telephone_number" type="text" placeholder="請輸入市話" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form v-if="['add', 'edit'].includes(modalAction)" ref="modalFormRef" label-placement="left" label-align="left"
        :label-width="80" :model="modalForm" :rules="rules">
        <n-form-item label="名稱" path="name">
          <n-input v-model:value="modalForm.name" clearable />
        </n-form-item>
        <n-form-item :label="'聯絡人'" path="contact_person">
          <n-input v-model:value="modalForm.contact_person" clearable />
        </n-form-item>
        <n-form-item :label="'統一編號'" path="gui_number">
          <n-input v-model:value="modalForm.gui_number" clearable />
        </n-form-item>
        <n-form-item :label="'手機'" path="cellphone_number">
          <n-input v-model:value="modalForm.cellphone_number" clearable placeholder="0937-123XXX" />
        </n-form-item>
        <n-form-item :label="'市話'" path="telephone_number">
          <n-input v-model:value="modalForm.telephone_number" clearable placeholder="05-523XXXX" />
        </n-form-item>
        <n-form-item :label="'地址'" path="address">
          <n-input v-model:value="modalForm.address" clearable />
        </n-form-item>
      </n-form>
      <!-- <n-list v-else-if="modalAction === 'view'">
        <n-list-item>
          <n-space vertical>
            <n-space>
              <span>店名:</span>
              <span>{{ modalForm.name }}</span>
            </n-space>
            <n-space>
              <span>聯絡人:</span>
              <span> {{ modalForm.contact_person }}</span>
            </n-space>
            <n-space>
              <span>手機:</span>
              <span>{{ modalForm.cellphone_number }}</span>
            </n-space>
            <n-space>
              <span>市話:</span>
              <span>{{ modalForm.telephone_number }}</span>
            </n-space>
            <n-space>
              <span>地址:</span>
              <span>{{ modalForm.address }}</span>
            </n-space>
            <n-space v-if="['add', 'edit'].includes(modalAction)" :label="'APP 帳號'" path="app_account">
              <span>APP 帳號</span>
              <span>{{ modalForm.app_account }}</span>
            </n-space>
            <n-space>
              <span>路線/叫貨時段:</span>
              <n-space vertical>
                <span v-for="val, index in routeAndTime" :key="index">{{ val }}</span>
              </n-space>
            </n-space>
            <n-space>
              <span>休息日:</span>
              <span> {{ toBreakDayText(modalForm.break_day) }}</span>
            </n-space>
            <n-space>
              <span>會員等級:</span>
              <span>{{ modalForm.level.name }}</span>
            </n-space>
          </n-space>
        </n-list-item>
      </n-list>
      <template v-if="modalAction === 'view'" #footer></template> -->
    </MeModal>

    <MeModal ref="modalImportRef" width="520px">
      <n-upload class="mx-auto w-[75%] p-20 text-center" :custom-request="customRequest" :show-file-list="true"
        accept=".xlsx,.csv" :max="1">
        <n-button>匯入 csv 檔案</n-button>
      </n-upload>
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton } from 'naive-ui'
import api from './api'

const $table = ref(null)
const queryItems = ref({})
const formData = new FormData()

onMounted(() => {
  $table.value?.handleSearch()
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
  name: '廠商',
  initForm: { enable: true },
  doCreate: api.create,
  doDelete: api.delete,
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalImportRef,
  handleAdd: handleImport
} = useCrud({
  name: '廠商(批次)',
  doCreate: handleUpload,
  refresh: () => $table.value?.handleSearch(),
})

const rules = {
  name: [
    {
      required: true,
      message: '請輸入廠商名稱',
      trigger: ['input', 'blur']
    }],
  contact_person: [
    {
      required: true,
      message: '請輸入聯絡人',
      trigger: ['input', 'blur']
    }
  ],
  gui_number: [
    {
      required: true,
      message: '請輸入統一編號',
      trigger: ['input', 'blur']
    }
  ],
  cellphone_number: [
    {
      required: true,
      validator(rule, value) {
        if (!value) {
          return new Error('請輸入手機號碼')
        } else if (!/^09\d{2}-\d{6}$/.test(value)) {
          return new Error('手機號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  telephone_number: [
    {
      required: true,
      validator(rule, value) {
        if (!value) {
          return new Error('請輸入市話號碼')
        } else if (!/^0\d{1}-\d{7,8}$/.test(value)) {
          return new Error('市話號碼格式或長度錯誤')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  address: [{
    required: true,
    message: '請輸入地址',
    trigger: ['input', 'blur']
  }]
}

const columns = [
  { title: '廠商', key: 'name', width: 40, ellipis: ({ tooltip: true }) },
  { title: '統編', key: 'gui_number', width: 60 },
  { title: '聯絡人', key: 'contact_person', width: 40 },
  { title: '手機', key: 'cellphone_number', width: 60 },
  { title: '市話', key: 'telephone_number', width: 50 },
  { title: '地址', key: 'address', width: 100 },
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
            onClick: () => handleEdit(row, '編輯店家')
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
]

function handleUpload() {
  if (!Array.from(formData.keys()).length) {
    $message.error('未選取上傳文件!')
    throw new Error('formData length 0.')
  }
  return api.uploadFile(formData)
}

function customRequest({ file }) {
  formData.append('file', file.file);
}
</script>