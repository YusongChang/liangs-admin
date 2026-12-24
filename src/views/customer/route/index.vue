<template>
  <CommonPage show-footer>
    <template #action>
      <NButton type="primary" @click="handleAdd()">
        新增路線
      </NButton>
    </template>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :get-data="api.read"
      :remote="false">
      <MeQueryItem label="路線" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入路線" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form ref="modalFormRef" label-placement="left" label-align="left" :label-width="80" :model="modalForm"
        :disabled="modalAction === 'view'" :rules="rules">
        <n-form-item label="名稱" path="name">
          <n-input v-model:value="modalForm.name" clearable />
        </n-form-item>
        <n-form-item :label="'叫貨時段'" path="call_time_end">
          <n-space vertical>
            <!-- <n-time-picker use-12-hours v-model:value="modalForm.call_time.start" clearable placeholder="選擇開始時間"
              style="width:100%" /> -->
            <n-time-picker use-12-hours v-model:value="modalForm.call_time_end" placeholder="選擇結束時間" clearable
              style="width:100%" @update:value="handleCallTimeEndChange" />
          </n-space>
        </n-form-item>
        <n-form-item :label="'送貨日'" path="deliv_day">
          <n-select v-model:value="modalForm.deliv_day" multiple :options="deliv_day_options" clearable />
        </n-form-item>
      </n-form>
    </MeModal>

    <MeModal ref="modalSortRef" :modalStyle="{ width: '520px', height: '700px', 'overflow-y': 'scroll' }">
      <NDataTable ref="routeSortTable" :columns="routeColumns" :data="modalSortForm.routes" />
    </MeModal>
  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable, NFlex } from 'naive-ui'
import api from './api'
import { watch } from 'vue';
import Sortable from 'sortablejs/modular/sortable.core.esm';

const $table = ref(null)
const queryItems = ref({})
const routeSortTable = ref(null);

watch(routeSortTable, (newEl) => {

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

onMounted(() => {
  $table.value?.handleSearch()
})

const rules = {
  name: [{
    required: true,
    message: '請輸入路線名稱',
    trigger: ['input', 'blur']
  }],
  call_time_end: [
    {
      required: true,
      validator(rule, value) {
        if (!value) {
          return new Error('請設定時段')
        }
        return true
      },
      trigger: ['input', 'blur']
    }
  ],
  deliv_day: [{
    required: true,
    validator(rule, value) {
      if (value === undefined || !value.length) {
        return new Error('請選擇送貨日')
      }
      return true
    },
    trigger: ['input', 'blur']
  }],
}

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleAdd,
  handleEdit,
  handleDelete,
} = useCrud({
  name: '路線',
  initForm: {
    id: null, name: '', call_time_end: null
  },
  doCreate: api.create,
  doDelete: api.delete,
  doUpdate: api.update,
  refresh: () => $table.value?.handleSearch(),
})

const {
  modalRef: modalSortRef,
  modalForm: modalSortForm,
  handleEdit: handleSortEdit,
  handleDelete: handleSortDelete,
} = useCrud({
  name: '路線排序',
  doDelete: api.deleteSort,
  doUpdate: api.updateSort,
  refresh: () => $table.value?.handleSearch(),
})

const columns = [
  { title: '名稱', key: 'name', width: 50, ellipis: ({ tooltip: true }) },
  {
    title: '叫貨時段', key: 'call_time_end', width: 60, render(row) {
      const end = new Date(row.call_time_end);
      const endTime =
        end.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', hour12: false }) + (end.getHours() < 12 ? ' AM ' : ' PM ')
      return `${endTime} 前`
    }
  },
  {
    title: '送貨日', key: 'deliv_day', width: 40,
    render(row) {
      return row.deliv_day.join(', ')
    }
  },
  {
    title: '路線', key: 'routes', width: 100, render(row) {
      const routes = row.routes;
      let textArr = [];
      for (let index = 0; index < routes.length; index++) {
        if (index > 2) {
          textArr.push('...');
          break;
        } else {
          textArr.push(routes[index].name)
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
              onClick: () => handleSortEdit(row, '編輯排序')
            },
            { icon: () => h('i', { class: 'i-gg:enter' }) }
          )
        ]
      })
    }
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
            onClick: () => handleEdit(row, '編輯路線')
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
const routeColumns = [
  {
    title: '店名', key: 'name', width: 80, ellipis: ({ tooltip: true })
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
  },
  {
    title: '',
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
            onClick: () => deleteSort(row.id, row.customer_id)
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

const deliv_day_options = [
  {
    label: '一',
    value: '一'
  },
  {
    label: '二',
    value: '二'
  },
  {
    label: '三',
    value: '三'
  },
  {
    label: '四',
    value: '四'
  },
  {
    label: '五',
    value: '五'
  },
  {
    label: '六',
    value: '六'
  },
  {
    label: '日',
    value: '日'
  },
]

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
  modalSortForm.value.routes.forEach(route => {
    sorted.forEach(sort => {
      if (route.id === sort.id) {
        route.sort = sort.sort
      }
    })
  });
}
function deleteSort(row_id, customer_id) {
  modalSortForm.value.routes = modalSortForm.value.routes.filter(route => route.id !== row_id)
  handleSortDelete({ route_id: modalSortForm.value.id, customer_id: customer_id })
}
function handleCallTimeEndChange(value) {
  console.log(value)
}
</script>
<style scoped>
.n-space {
  width: 100%;
}

:deep(.highlighted td) {
  background-color: #bff8db !important;
}
</style>