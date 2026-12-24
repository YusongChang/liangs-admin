<template>
  <CommonPage show-footer>

    <MeCrud ref="$table" v-model:query-items="queryItems" :scroll-x="1200" :columns="columns" :get-data="api.read"
      @onDataChange="handleDataChange" :remote="false">
      <MeQueryItem label="年" :label-width="50">
        <n-date-picker v-model:value="queryItems.year" type="year" placeholder="請選擇年" clearable
          @update:value="handleYear" />
      </MeQueryItem>
      <MeQueryItem label="月" :label-width="50">
        <n-date-picker v-model:value="queryItems.yearMonth" type="month" placeholder="請選擇月" clearable
          @update:value="handleYearMonth" />
      </MeQueryItem>
      <MeQueryItem label="名稱" :label-width="50">
        <n-input v-model:value="queryItems.name" type="text" placeholder="請輸入名稱" clearable />
      </MeQueryItem>
      <MeQueryItem label="主項目" :label-width="50">
        <n-select v-model:value="queryItems.category" :options="category_options" placeholder="選擇主項目" clearable />
      </MeQueryItem>
      <MeQueryItem label="子項目" :label-width="50">
        <n-select v-model:value="queryItems.flavour" :options="flavour_options" placeholder="選擇數量" clearable />
      </MeQueryItem>
    </MeCrud>

    <AppCard bordered bg="#ffffff dark:black" class="flex mb-30 min-h-60 rounded-4">
      <n-scrollbar x-scrollable>
        <n-space :size="[32, 16]" class="p-10">
          <MeQueryItem label="名稱" :label-width="50">
            <n-select v-model:value="queryItems.productId" :options="product_options" placeholder="選擇名稱" clearable />
          </MeQueryItem>
        </n-space>
      </n-scrollbar>
      <div class="flex-shrink-0 p-10">
        <n-button attr-type="submit" class="ml-20" type="primary" @click="handleStatistic">
          <i class="i-solar:chart-bold mr-4" />
          統計
        </n-button>
      </div>
    </AppCard>

    <n-card class="mt-12" :title="statisticTitle" segmented>
      <div class="h-400">
        <VChart :option="trendOption" autoresize />
      </div>
    </n-card>

  </CommonPage>
</template>

<script setup>
import { MeCrud, MeQueryItem } from '@/components'
import { NButton } from 'naive-ui'
import api from './api'
import { BarChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

const $table = ref(null)
const queryItems = ref({ yearMonth: Date.now() })
const category_options = ref([])
const flavour_options = ref([])
const product_options = ref([])
const timeKey = ref('yearMonth')

onMounted(() => {
  $table.value?.handleSearch()
  categoryList()
  flavourList()
  productList()
})

const columns = ref([
  {
    title: '日期', key: '', width: 80, ellipis: ({ tooltip: true }), render(row) {

      return row?.year ?? row.yearMonth
    }
  },
  { title: '名稱', key: 'name', width: 80 },
  { title: '主項目', key: 'category', width: 80 },
  { title: '子項目', key: 'flavour', width: 80 },
  { title: '銷售數量', key: 'sales_volume', width: 80 },
  {
    title: '總成本',
    key: 'total_cost',
    width: 80,
    render(row) {
      return row.total_cost !== null && row.total_cost !== undefined ? Number(row.total_cost).toFixed(1) : ''
    }
  },
  {
    title: '總賣價',
    key: 'sales_income',
    width: 80,
    render(row) {
      return row.sales_income !== null && row.sales_income !== undefined ? Number(row.sales_income).toFixed(1) : ''
    }
  },
  {
    title: '總利潤',
    key: 'revenue',
    width: 80,
    render(row) {
      return row.revenue !== null && row.revenue !== undefined ? Number(row.revenue).toFixed(1) : ''
    }
  }
])

echarts.use([
  TooltipComponent,
  GridComponent,
  LegendComponent,
  BarChart,
  CanvasRenderer
])
const statisticTitle = ref('')

const trendOption = reactive({
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      crossStyle: {
        color: '#999',
      },
    },
  },
  legend: {
    top: '5%',
    data: [''],
  },
  toolbax: {
    feature: {
      restore: { show: true }
    }
  },
  xAxis: [
    {
      type: 'category',
      data: [],
      axisPointer: {
        type: 'shadow',
      },
    },
  ],
  yAxis: [
    {
      type: 'value',
      min: 0,
      max: 500,
      interval: 100,
      axisLabel: {
        formatter: '{value}',
      },
    },
    {
      type: 'value',
      min: 0,
      max: 500,
      interval: 100,
      axisLabel: {
        formatter: '{value}',
      },
    },
  ],
  series: [
    {
      name: '',
      yAxisIndex: 1,
      type: 'bar',
      data: [],
    },
  ],
})

async function categoryList() {
  const data = await api.readCategory();
  category_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}

async function flavourList() {
  const data = await api.readFlavour();
  flavour_options.value = data.pageData.map(v => { return { label: v.name, value: v.id } })
}

async function productList() {
  const data = await api.readProduct();
  product_options.value = data.pageData.map(v => { return { label: v.name, value: v.id, name: v.name } })
}

function handleYear(yearTimestamp) {
  if (yearTimestamp !== null) {
    timeKey.value = 'year'
    queryItems.value.yearMonth = null;
  }
}

function handleYearMonth(yearMonthTimestamp) {
  if (yearMonthTimestamp !== null) {
    timeKey.value = 'yearMonth'
    queryItems.value.year = null
  }
}

async function handleStatistic() {

  const filtered = product_options.value.filter(val => val.value === queryItems.value.productId)


  if (!filtered.length) {
    return
  }

  const data = await api.sale({ year: queryItems.value.year, yearMonth: queryItems.value.yearMonth, product_id: queryItems.value.productId })

  let seriesData = []

  if (timeKey.value === 'year') { // 取該年的每一個月

    trendOption.xAxis[0].data = // x 軸
      Array.from({ length: 12 }).map((_, index) => {
        const axis = index + 1
        seriesData.push(0) // 先放入空值
        return axis
      })
  } else if (timeKey.value === 'yearMonth') { // 取該月的每一日
    const timestamp = queryItems.value.yearMonth ? queryItems.value.yearMonth : Date.now()
    let today = new Date(timestamp);
    let lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    let lastDate = new Date(lastDayOfMonth)
    let dateLength = lastDate.getDate()
    trendOption.xAxis[0].data = // x 軸
      Array.from({ length: dateLength }).map((_, index) => {
        const axis = index + 1
        seriesData.push(0) // 先放入空值
        return axis
      })
  }
  let max = 0
  const indexText = timeKey.value === 'year' ? 'month' : 'day'
  seriesData.forEach((val, index) => {
    data.pageData.forEach(d => {
      if (d[indexText] === index + 1) seriesData[index] = d.revenue // 核對 x 軸 日期並賦值
    })
  })

  max = Math.max(...seriesData)

  const maxString = `${max}`
  const pattern = /\d/
  const result = maxString.match(pattern)

  if (!result.length) return

  const resultNum = parseInt(result[0])
  let interval = 1
  Array.from({ length: maxString.length - 1 }).forEach(element => {
    interval *= 10
  });

  interval = parseInt(interval);
  const resultMax = resultNum * interval + interval

  trendOption.yAxis[0].max = resultMax // 左側
  trendOption.yAxis[0].interval = interval
  trendOption.yAxis[1].max = resultMax // 右側
  trendOption.yAxis[1].interval = interval

  statisticTitle.value = filtered[0].name + '利潤統計'
  trendOption.legend.data = [filtered[0].name + '利潤數量']
  trendOption.series[0].name = filtered[0].name + '利潤數量'
  trendOption.series[0].data = seriesData
}

function handleDataChange() {
  statisticTitle.value = null
  queryItems.value.productId = null
  trendOption.xAxis[0].data = []
  trendOption.legend.data = []
  trendOption.series[0].name = null
  trendOption.series[0].data = []
}
</script>