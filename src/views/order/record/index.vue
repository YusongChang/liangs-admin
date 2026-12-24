<template>
  <CommonPage show-footer>
    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :remote="true"
      :is-pagination="true" :get-data="api.read" :isRowHightLight="false">
      <MeQueryItem label="單號" :label-width="50">
        <n-input v-model:value="queryItems.order_no" type="text" placeholder="請輸入單號" clearable />
      </MeQueryItem>
      <MeQueryItem label="店名" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入店名" clearable />
      </MeQueryItem>

      <!-- <MeQueryItem label="狀態" :label-width="50">
        <n-select v-model:value="queryItems.status" :options="status_options" placeholder="選擇狀態" clearable />
      </MeQueryItem> -->

      <MeQueryItem label="類型" :label-width="50">
        <n-select v-model:value="queryItems.type" :options="type_options" placeholder="選擇類型" clearable />
      </MeQueryItem>
      <MeQueryItem label="時間" :label-width="50">
        <n-date-picker v-model:value="queryItems.yearMonth" type="month" placeholder="請選擇年月份" clearable />
      </MeQueryItem>
    </MeCrud>

    <MeModal ref="modalRef" width="520px">
      <n-form v-if="modalAction === 'edit'" ref="modalFormRef" label-placement="left" label-align="left"
        :label-width="80" :model="modalForm" :rules="rules">
        <n-form-item label="店名:" path="id">
          {{ modalForm.name }}
        </n-form-item>
        <n-form-item label="叫貨時段:" path="call_time">
          <n-space vertical>
            <span v-for="val, index in routeAndTime" :key="index">{{ val }}</span>
          </n-space>
        </n-form-item>
        <n-form-item label="出貨日期:" path="reserved_date">
          <span class="text-#ff0000">{{ formatDate(modalForm.reserved_date) }}</span>
        </n-form-item>
        <n-form-item label="籃子樣式:" path="break_day">
          {{ modalForm.bagStyle }}
        </n-form-item>
        <n-form-item label="休息日:" path="break_day">
          {{ breakDateText }}
        </n-form-item>

        <!-- <n-form-item label="狀態:" path="status">
          <n-radio-group v-model:value="modalForm.status">
            <n-space>
              <n-radio :checked="modalForm.status === 1" :value="1" label="已結"></n-radio>
              <n-radio :checked="modalForm.status === 0" :value="0" label="未結"></n-radio>
            </n-space>
          </n-radio-group>
        </n-form-item> -->

        <n-form-item v-if="roleCode === 'SUPER_ADMIN'" label="總金額:" path="total_price">
          {{ modalForm.total_price !== null && modalForm.total_price !== undefined ?
            Number(modalForm.total_price).toFixed(1) : '' }}
        </n-form-item>
        <n-form-item label="類型:" path="type">
          <span v-if="modalForm.type === 'overLimit'" class="text-#ff0000">大量</span>
          <span v-else-if="modalForm.type !== 'overLimit'" class="text-#ff0000">一般</span>
        </n-form-item>
        <n-form-item label="備註:" path="remarks">
          <n-input v-model:value="modalForm.remarks" type="textarea" placeholder="e.g.吐司對角切"></n-input>
        </n-form-item>
        <NDataTable :columns="productColumns" :data="modalForm.product_items" class="mt-10" />
      </n-form>
      <n-list v-else-if="modalAction === 'view'">
        <n-list-item>
          <n-space vertical>
            <n-space>
              <span>編號:</span>
              <span>{{ modalForm.order_no }}</span>
            </n-space>
            <n-space>
              <span>店名:</span>
              <span>{{ modalForm.name }}</span>
            </n-space>
            <n-space>
              <span>籃子樣式:</span>
              <span>{{ modalForm.bagStyle }}</span>
            </n-space>
            <n-space>
              <span>休息日:</span>
              <span> {{ breakDateText }}</span>
            </n-space>
            <n-space>
              <span>叫貨時段:</span>
              <n-space vertical>
                <span v-for="val, index in routeAndTime" :key="index">{{ val }}</span>
              </n-space>
            </n-space>
            <n-space>
              <span>出貨日期:</span>
              <span class="text-#ff0000">{{ formatDate(modalForm.reserved_date) }}</span>
            </n-space>
            <n-space v-if="roleCode === 'SUPER_ADMIN'">
              <span>總金額:</span>
              <span class="text-#2563eb">{{ modalForm.total_price !== null && modalForm.total_price !== undefined ?
                Number(modalForm.total_price).toFixed(1) : '' }}</span>
            </n-space>
            <n-space>
              <span>類型:</span>
              <span v-if="modalForm.type === 'overLimit'" class="text-#ff0000">大量</span>
              <span v-else-if="modalForm.type !== 'overLimit'">一般</span>
            </n-space>
            <n-space>
              <span>備註:</span>
              <span class="text-#2563eb">{{ modalForm.remarks }}</span>
            </n-space>
            <NDataTable :columns="viewProductColumns" :data="modalForm.product_items" />
          </n-space>
        </n-list-item>
      </n-list>
      <template v-if="modalAction === 'view'" #footer></template>
    </MeModal>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeModal, MeQueryItem } from '@/components'
import { useCrud } from '@/composables'
import { NButton, NDataTable, NInputNumber } from 'naive-ui'
import api from './api'
import { computed } from 'vue';
import { formatDate, format_AM_PM_time, isArray } from '@/utils';
import { useUserStore } from '@/store'

const $table = ref(null)
const userStore = useUserStore()
const roleCode = userStore.roles[0].code;

onMounted(() => {
  $table.value?.handleSearch()
})

const {
  modalRef,
  modalFormRef,
  modalForm,
  modalAction,
  handleEdit,
  handleDelete,
  handleView
} = useCrud({
  name: '訂單',
  initForm: {
    id: null, call_time: { start: null, end: null }, bagStyle: null, break_day: null, status: 'true', exceed: 'false', enable: true
  },
  doUpdate: handleUpdate,
  doDelete: handleDestory,
  refresh: () => $table.value?.handleSearch(),
})

const rules = {
}
const queryItems = ref({})

const columns = [
  { title: '編號', key: 'order_no', width: 50, ellipis: ({ tooltip: true }) },
  { title: '店名', key: 'name', width: 50 },
  { title: '籃子樣式', key: 'bagStyle', width: 50 },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null,
    key: roleCode === 'SUPER_ADMIN' ? 'total_price' : null,
    width: roleCode === 'SUPER_ADMIN' ? 80 : 0,
    render(row) {
      return roleCode === 'SUPER_ADMIN' ? (row.total_price !== null && row.total_price !== undefined ? Number(row.total_price).toFixed(1) : '') : null
    }
  },
  {
    title: '出貨日期', key: 'reserved_date', width: 50, render(row) {
      return formatDate(row.reserved_date)
    }
  },
  {
    title: '類型', key: 'type', width: 50, render(row) {
      if (row.type === 'normal' || row.type === 'today' || row.type == 'reserve') {
        return '一般'
      } else if (row.type === 'overLimit') {
        return '大量'
      } else {
        return '--'
      }
    }
  },
  {
    title: '詳細資料', key: 'detail', width: 50, render(row) {
      return [
        h(
          NButton,
          {
            size: 'medium',
            type: 'primary',
            text: true,
            onClick: () => handleView(row, '詳細資料')
          },
          { icon: () => h('i', { class: 'i-gg:enter' }) }
        )]
    }
  },
  {
    title: '備註', key: 'remarks', width: 50
  },
  {
    title: '操作',
    key: 'actions',
    width: 50,
    render(row) {
      return [
        h(
          NButton,
          {
            size: 'small',
            type: 'primary',
            text: true,
            onClick: () => handleEdit(row, '編輯訂單')
          },
          {
            default: () => '',
            icon: () => h('i', { class: 'i-material-symbols:edit-outline' })
          }
        ),
        // h(
        //   NButton,
        //   {
        //     size: 'small',
        //     type: 'error',
        //     text: true,
        //     onClick: () => handleDelete(row.id)
        //   },
        //   {
        //     default: () => '',
        //     icon: () => h('i', { class: 'i-material-symbols:delete-outline' })
        //   }
        // )
      ]
    }
  },
]

const productColumns = [
  { title: '名稱', key: 'name', width: 150 },
  {
    title: '單價',
    key: 'unit_price',
    width: 80,
    render(row) {
      return row.unit_price !== null && row.unit_price !== undefined ? Number(row.unit_price).toFixed(1) : ''
    }
  },
  {
    title: '數量',
    key: 'qt',
    render(row) {
      return h(NInputNumber, {
        value: row.qt,
        clearable: true,
        onUpdateValue(v) {
          row.qt = v
          calculate()
        }
      })
    }
  },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null,
    key: 'price',
    width: roleCode === 'SUPER_ADMIN' ? 80 : 0,
    render(row) {
      return roleCode === 'SUPER_ADMIN' ? h('span', { class: 'text-#2563eb' },
        row.qt ? (row.unit_price * row.qt).toFixed(1) : '0.0'
      ) : null
    }
  }
]

const viewProductColumns = [
  { title: '名稱', key: 'name', width: 80 },
  {
    title: '單價', key: 'unit_price', width: 80, render(row) {
      return row.unit_price !== null && row.unit_price !== undefined ? Number(row.unit_price).toFixed(1) : ''
    }
  },
  { title: '數量', key: 'qt', width: 80 },
  {
    title: roleCode === 'SUPER_ADMIN' ? '金額' : null, key: roleCode === 'SUPER_ADMIN' ? 'price' : null, width: roleCode === 'SUPER_ADMIN' ? 80 : 0, render(row) {
      return roleCode === 'SUPER_ADMIN' ? (row.unit_price * row.qt).toFixed(1) : null
    }
  }
]

const breakDateText = computed(() => {
  if (modalForm.value.break_day === null) {
    return '-'
  } else {
    return modalForm.value.break_day.length ?
      modalForm.value.break_day.join(',') : '-'
  }
})

const routeAndTime = computed(() => {
  const call_time = modalForm.value.call_time;
  if (isArray(call_time)) {
    let textArr = [];
    call_time.forEach(val => {
      const endTime = format_AM_PM_time(val.call_time_end)
      const text = `${val.name} ${endTime} 前`
      textArr.push(text);
    })
    return textArr;
  } else {
    const end = call_time.call_time_end ? call_time.call_time_end : null;
    const endTime = format_AM_PM_time(end)
    if (end) {
      return [`${call_time.name} ${endTime} 前`]
    } else {
      return ['-']
    }
  }
}
)

const type_options = [{ label: '一般', value: 0 }, { label: '大量', value: 1 }]
const status_options = [{ label: '未結', value: 0 }, { label: '已結', value: 1 }]

function calculate() {
  let sum = 0
  modalForm.value.product_items.forEach(element => {
    let price = element.qt ? element.unit_price * element.qt : 0
    sum += price
  });
  modalForm.value.total_price = Number(sum.toFixed(1))
}

function handleUpdate() {

  if (modalForm.value.type === 'overLimit') {
    return api.updatePreOrder(modalForm.value)
  }

  return api.update(modalForm.value)
}

function handleDestory() {
  if (modalForm.value.type === 'overLimit') {
    return api.deletePreOrder(modalForm.value.id)
  }
  return api.delete(modalForm.value.id)
}

</script>