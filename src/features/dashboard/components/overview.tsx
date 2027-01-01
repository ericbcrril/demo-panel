import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const data = [
  { name: 'Lun', total: 6240 },
  { name: 'Mar', total: 7180 },
  { name: 'Mié', total: 5920 },
  { name: 'Jue', total: 8460 },
  { name: 'Vie', total: 9320 },
  { name: 'Sáb', total: 10140 },
  { name: 'Dom', total: 1000 },
]

export function Overview({
  additionalSales = 0,
}: {
  additionalSales?: number
}) {
  const chartData = data.map((day, index) =>
    index === data.length - 1
      ? { ...day, total: day.total + additionalSales }
      : day
  )

  return (
    <ResponsiveContainer width='100%' height={290}>
      <BarChart data={chartData}>
        <XAxis
          dataKey='name'
          stroke='#496769'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          direction='ltr'
          stroke='#496769'
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Bar dataKey='total' fill='#0F766E' radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
