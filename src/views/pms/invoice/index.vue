<template>
  <CommonPage show-footer>
    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="false"
      :get-data="api.read">
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="90" :model="modalForm"
        :disabled="modalAction === 'view'" :rules="rules">
        <n-form-item label="統一編號:" path="gui_number">
          {{ modalForm.gui_number }}
          <!-- <n-input v-model:value="modalForm.gui_number" :disabled="modalAction !== 'add'" /> -->
        </n-form-item>
        <n-form-item label="帳號:" path="username">
          {{ modalForm.username }}
          <!-- <n-input v-model:value="modalForm.username" :disabled="modalAction !== 'add'" /> -->
        </n-form-item>
        <n-form-item v-if="['edit'].includes(modalAction)" :label="'重置密碼:'" path="password">
          <n-input v-model:value="modalForm.password" type="password" show-password-on="click" placeholder="輸入新密碼" />
        </n-form-item>
      </n-form>
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal } from '@/components'
import { useCrud } from '@/composables'
import { NButton } from 'naive-ui'
import api from './api'

const $table = ref(null)
const queryItems = ref({})

onMounted(() => {
  $table.value?.handleSearch()
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleEdit,
} = useCrud({
  name: '發票帳號',
  initForm: { enable: true },
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch(),
})

const rules = ref({
  password: [{
    required: true,
    message: '請輸入新密碼',
    trigger: ['input', 'blur']
  }]
})

const columns = [
  { title: '統一編號', key: 'gui_number', width: 80 },
  { title: '帳號', key: 'username', width: 80 },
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
            onClick: () => handleEdit(row, '重置密碼')
          },
          {
            default: () => '重置密碼',
            icon: () => h('i', { class: 'i-radix-icons:reset text-14' }),
          },
        )
      ]
    }
  },
]

</script>