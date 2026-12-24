<template>
  <CommonPage show-footer>
    <template #action>
      <n-flex>
        <NButton type="primary" @click="handleAdd">
          新增公告
        </NButton>
      </n-flex>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :get-data="api.read"
      :remote="false" :max-height="300">
      <MeQueryItem label="公告日期" :label-width="80">
        <n-date-picker v-model:value="queryItems.publishDateTime" type="date" placeholder="請選擇日期" clearable />
      </MeQueryItem>
      <MeQueryItem label="標題" :label-width="50">
        <n-input v-model:value="queryItems.title" type="text" placeholder="請輸入標題" clearable />
      </MeQueryItem>
      <MeQueryItem label="路線" :label-width="50">
        <n-select v-model:value="queryItems.route" :options='call_time_options' type="text" placeholder="請選擇路線"
          clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalForm"
        :disabled="modalAction === 'view'" :rules="rules">
        <n-form-item label="標題" path="title">
          <n-input v-model:value="modalForm.title" clearable placeholder="請輸入標題" />
        </n-form-item>
        <n-form-item label="內容" path="content">
          <n-input v-model:value="modalForm.content" type="textarea" placeholder="內容" />
        </n-form-item>
        <n-form-item label="路線" path="routes">
          <n-select v-model:value="modalForm.routes" :options="call_time_options" multiple clearable />
        </n-form-item>
        <n-form-item label="起始時間" path="publishDateTime">
          <n-date-picker v-model:value="modalForm.publishDateTime" type="datetime" placeholder="請選擇起始時間"
            style="width:100%" clearable />
        </n-form-item>
        <n-form-item label="循環" path="repeat">
          <n-checkbox v-model:checked="modalForm.repeat" @update:checked="handleRepeat" />
        </n-form-item>
        <n-form-item v-if="!modalForm.repeat" label="結束時間" path="endDateTime">
          <n-date-picker v-model:value="modalForm.endDateTime" type="datetime" placeholder="請選擇結束時間" style="width:100%"
            clearable :is-date-disabled="endDateDisabled" />
        </n-form-item>
        <n-form-item label="公告日" path="announceDay">
          <n-select v-model:value="modalForm.announceDay" multiple :options="filteredAnnounceDayOptions" clearable />
        </n-form-item>
        <n-form-item label="狀態" path="enable">
          <NSwitch v-model:value="modalForm.enable" @update:value="(val) => { if (!val) modalForm.push = 0 }">
            <template #checked>
              開啟
            </template>
            <template #unchecked>
              關閉
            </template>
          </NSwitch>
        </n-form-item>
        <n-form-item label="進行推播" path="push">
          <NSwitch v-model:value="modalForm.push" :checked-value="1" :unchecked-value="0" :rail-style="railStyle">
            <template #checked>
              開啟
            </template>
            <template #unchecked>
              關閉
            </template>
          </NSwitch>
        </n-form-item>
      </n-form>
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NSwitch } from 'naive-ui'
import api from './api'
import { formatDateTime, format_AM_PM_time } from '@/utils'

const $table = ref(null)
const queryItems = ref({})
const call_time_options = ref([])
const announceDay_options = ref([
  {
    label: '一',
    value: 1
  },
  {
    label: '二',
    value: 2
  },
  {
    label: '三',
    value: 3
  },
  {
    label: '四',
    value: 4
  },
  {
    label: '五',
    value: 5
  },
  {
    label: '六',
    value: 6
  },
  {
    label: '日',
    value: 7
  },
])

onMounted(() => {
  routeList()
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
  name: '公告',
  initForm: { enable: true, repeat: false, push: 0 },
  doCreate: api.create,
  doDelete: api.delete,
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch()
})

const rules = ref({
  title: [{
    required: true,
    message: '請輸入標題',
    trigger: ['input', 'blur']
  }],
  content: [{
    required: true,
    message: '請輸入內容',
    trigger: ['input', 'blur']
  }],
  routes: [{
    required: true,
    validator(rule, value) {
      if (value === undefined || !value.length) {
        return new Error('請選擇路線')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  publishDateTime: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇起始時間')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
  endDateTime: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇結束時間')
      }
      if (modalForm.value.publishDateTime && value < modalForm.value.publishDateTime) {
        return new Error('結束時間不得早於起始時間')
      }
      return true
    },
    trigger: ['input', 'blur', 'change']
  }],
  announceDay: [{
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error('請選擇公告日')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
})

const columns = [
  {
    title: '起始時間', key: 'publishDateTime', width: 50, render(row) {
      return formatDateTime(row.publishDateTime)
    }
  },
  {
    title: '結束時間', key: 'endDateTime', width: 50, render(row) {
      return row.endDateTime ? formatDateTime(row.endDateTime) : '-'
    }
  },
  {
    title: '公告日', key: 'announceDay', width: 30, render(row) {

      return handleAnounceDay(row.announceDay)
    }
  },
  { title: '標題', key: 'title', width: 50, ellipis: ({ tooltip: true }) },
  {
    title: '路線', key: 'routes', width: 50, render(row) {

      return handleRouteName(row.routes)
    }
  },
  {
    title: '狀態', key: 'enable', width: 30,
    render: (row) =>
      h(
        NSwitch,
        {
          size: 'small',
          rubberBand: false,
          value: row.enable,
          loading: !!row.enableLoading,
          onUpdateValue: () => null
          // onUpdateValue: () => handleEnable(row)
        },
        {
          checked: () => '開啟',
          unchecked: () => '關閉',
        },
      )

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
            onClick: () => handleEdit(row, '編輯公告')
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

async function routeList() {
  const data = await api.readRoutes()
  const list = []
  data.pageData.map(val => {
    const end = new Date(val.call_time_end)
    const endTime = format_AM_PM_time(end)
    list.push({ label: `${val.name}`, value: val.id, name: val.name, call_time_end: val.call_time_end })
    // list.push({ label: `${val.name} ${endTime} 前`, value: val.id, name: val.name, call_time_end: val.call_time_end })
  })
  call_time_options.value = list
}

async function handleEnable(row) {
  row.enableLoading = true
  try {
    // await sleep(3000)
    // await api.update({ id: row.id, enableLoading:false, enable: !row.enable })
    row.enable = !row.enable;
    $message.success(row.enable ? '已開啟' : '已取消')
    row.enableLoading = false

    // $table.value?.handleSearch()
  }
  catch (error) {
    console.error(error)
    row.enableLoading = false
  }
}

function handleAnounceDay(days) {
  const daysArray = []
  announceDay_options.value.map(val => {
    if (days.includes(val.value)) {
      daysArray.push(val.label)
    }
  })
  return daysArray.join(',')
}

function handleRouteName(routes) {
  const routesArray = []

  call_time_options.value.map(val => {
    if (routes.includes(val.value)) {
      routesArray.push(val.name)
    }
  })
  return routesArray.join(',')
}

function handleRepeat(v) {
  if (v) {
    modalForm.value.endDateTime = null
  }
}

// 結束日期不得早於起始日期（日期選擇器禁用）
function endDateDisabled(ts) {
  if (!modalForm.value.publishDateTime) return false
  const startDate = new Date(modalForm.value.publishDateTime)
  startDate.setHours(0, 0, 0, 0)
  return ts < startDate.getTime()
}

// 根據起始時間與結束時間的星期範圍，過濾可選的公告日
const filteredAnnounceDayOptions = computed(() => {
  const start = modalForm.value.publishDateTime
  const end = modalForm.value.endDateTime

  // 若起始或結束時間未選擇，返回所有選項
  if (!start || !end) return announceDay_options.value

  const startDate = new Date(start)
  const endDate = new Date(end)

  // 計算兩個日期之間的天數差
  const startDay = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
  const endDay = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
  const diffDays = Math.round((endDay - startDay) / (1000 * 60 * 60 * 24))

  // 若跨度 >= 7 天，所有星期幾都會包含，返回全部
  if (diffDays >= 7) return announceDay_options.value

  // 計算範圍內包含的星期幾（JS: 0=日, 1=一 ... 6=六）
  // 公告日選項 value: 1=一, 2=二 ... 6=六, 7=日
  const allowedDays = new Set()
  for (let i = 0; i <= diffDays; i++) {
    const d = new Date(startDay)
    d.setDate(d.getDate() + i)
    const jsDay = d.getDay() // 0=日, 1=一, ..., 6=六
    const optionValue = jsDay === 0 ? 7 : jsDay // 轉換為選項 value
    allowedDays.add(optionValue)
  }

  return announceDay_options.value.filter(opt => allowedDays.has(opt.value))
})

// 當日期範圍變動時，自動清除不再合法的公告日選擇
watch(filteredAnnounceDayOptions, (newOptions) => {
  const validValues = new Set(newOptions.map(opt => opt.value))
  if (modalForm.value.announceDay && Array.isArray(modalForm.value.announceDay)) {
    modalForm.value.announceDay = modalForm.value.announceDay.filter(v => validValues.has(v))
  }
})

function railStyle({
  focused,
  checked
}) {
  const style = {};
  if (checked) {
    style.background = "#2080f0";
    if (focused) {
      style.boxShadow = "0 0 0 2px #2080f040";
    }
  } else {

    style.background = "#d03050";
    if (focused) {
      style.boxShadow = "0 0 0 2px #d0305040";
    }
  }
  return style;
}
</script>