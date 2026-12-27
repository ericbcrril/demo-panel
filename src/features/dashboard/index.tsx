import { useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  ClipboardList,
  Users,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Overview } from './components/overview'

const orders = [
  { id: 'CR-1048', customer: 'Cliente de muestra 1', item: 'Comida corrida', total: '$145', status: 'Listo' },
  { id: 'CR-1047', customer: 'Cliente de muestra 2', item: 'Enchiladas verdes', total: '$120', status: 'En cocina' },
  { id: 'CR-1046', customer: 'Cliente de muestra 3', item: 'Chilaquiles', total: '$110', status: 'Entregado' },
]

const inventory = [
  { item: 'Tortilla de maíz', stock: '18 kg', status: 'En existencia' },
  { item: 'Queso fresco', stock: '2 kg', status: 'Por reponer' },
  { item: 'Tomate', stock: '9 kg', status: 'En existencia' },
]

const customers = [
  { name: 'Cliente de muestra 1', visits: '6 visitas', spent: '$870' },
  { name: 'Cliente de muestra 2', visits: '4 visitas', spent: '$520' },
  { name: 'Cliente de muestra 3', visits: '3 visitas', spent: '$390' },
]

function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: string[][]
}) {
  return (
    <div className='overflow-x-auto'>
      <table className='w-full min-w-[480px] text-left text-sm'>
        <thead className='border-b text-muted-foreground'>
          <tr>{headers.map((header) => <th className='p-3 font-medium' key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className='border-b last:border-0' key={row[0]}>
              {row.map((cell, index) => <td className='p-3' key={`${row[0]}-${index}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SummaryCard({
  label,
  value,
  note,
  icon: Icon,
  down,
}: {
  label: string
  value: string
  note: string
  icon: typeof Wallet
  down?: boolean
}) {
  const Trend = down ? ArrowDownRight : ArrowUpRight
  return (
    <Card>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
        <CardTitle className='text-sm font-medium'>{label}</CardTitle>
        <Icon className='size-4 text-muted-foreground' />
      </CardHeader>
      <CardContent>
        <div className='text-2xl font-bold'>{value}</div>
        <p className='mt-1 flex items-center gap-1 text-xs text-muted-foreground'>
          <Trend className='size-3' /> {note}
        </p>
      </CardContent>
    </Card>
  )
}

export function Dashboard() {
  const [tab, setTab] = useState('resumen')

  return (
    <>
      <Header className='justify-between'>
        <div className='flex items-center gap-3'>
          <div className='font-semibold'>La Cocina de Rosa</div>
        </div>
        <ThemeSwitch />
      </Header>
      <Main>
        <div className='mb-5 flex flex-wrap items-end justify-between gap-3'>
          <div>
            <p className='text-sm text-muted-foreground'>Panel de operación · Guadalajara, México</p>
            <h1 className='mt-1 text-2xl font-bold tracking-tight'>Resumen del negocio</h1>
          </div>
          <Button variant='outline' onClick={() => setTab('reporte')}>Ver reporte semanal</Button>
        </div>
        <p className='mb-5 rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground'>
          Demo conceptual de BuboLabs. Todos los nombres, pedidos y cifras son datos ficticios.
        </p>
        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <TabsList className='flex h-auto flex-wrap justify-start gap-1'>
            <TabsTrigger value='resumen'>Resumen</TabsTrigger>
            <TabsTrigger value='pedidos'>Pedidos</TabsTrigger>
            <TabsTrigger value='inventario'>Inventario</TabsTrigger>
            <TabsTrigger value='clientes'>Clientes</TabsTrigger>
            <TabsTrigger value='reporte'>Reporte 7 días</TabsTrigger>
          </TabsList>
          <TabsContent value='resumen' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
              <SummaryCard label='Ventas de hoy' value='$8,420' note='12% más que ayer' icon={Wallet} />
              <SummaryCard label='Pedidos activos' value='8' note='3 en preparación' icon={ClipboardList} />
              <SummaryCard label='Productos en inventario' value='24' note='2 requieren reposición' icon={Boxes} down />
              <SummaryCard label='Clientes esta semana' value='63' note='9 clientes nuevos' icon={Users} />
            </div>
            <div className='grid gap-4 xl:grid-cols-7'>
              <Card className='xl:col-span-4'>
                <CardHeader>
                  <CardTitle>Ventas de los últimos 7 días</CardTitle>
                  <CardDescription>Ingresos diarios en pesos mexicanos</CardDescription>
                </CardHeader>
                <CardContent className='ps-2'><Overview /></CardContent>
              </Card>
              <Card className='xl:col-span-3'>
                <CardHeader>
                  <CardTitle>Pedidos recientes</CardTitle>
                  <CardDescription>Actividad ficticia para mostrar el flujo</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className='space-y-5'>
                    {orders.map((order) => (
                      <div className='flex items-center justify-between gap-3 text-sm' key={order.id}>
                        <div><p className='font-medium'>{order.customer}</p><p className='text-muted-foreground'>{order.item} · {order.id}</p></div>
                        <div className='text-right'><p className='font-medium'>{order.total}</p><p className='text-xs text-muted-foreground'>{order.status}</p></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          <TabsContent value='pedidos'>
            <Card>
              <CardHeader><CardTitle>Pedidos</CardTitle><CardDescription>Seguimiento de pedidos de ejemplo.</CardDescription></CardHeader>
              <CardContent><DataTable headers={['Folio', 'Cliente', 'Pedido', 'Total', 'Estado']} rows={orders.map((order) => [order.id, order.customer, order.item, order.total, order.status])} /></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='inventario'>
            <Card>
              <CardHeader><CardTitle>Inventario</CardTitle><CardDescription>Existencias de ingredientes con alertas de reposición.</CardDescription></CardHeader>
              <CardContent><DataTable headers={['Producto', 'Existencia', 'Estado']} rows={inventory.map((item) => [item.item, item.stock, item.status])} /></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='clientes'>
            <Card>
              <CardHeader><CardTitle>Clientes</CardTitle><CardDescription>Resumen de visitas y consumo; identidades ficticias.</CardDescription></CardHeader>
              <CardContent><DataTable headers={['Cliente', 'Frecuencia', 'Consumo acumulado']} rows={customers.map((customer) => [customer.name, customer.visits, customer.spent])} /></CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='reporte' className='space-y-4'>
            <Card>
              <CardHeader><CardTitle>Reporte de los últimos 7 días</CardTitle><CardDescription>Ventas simuladas por día, en MXN.</CardDescription></CardHeader>
              <CardContent className='ps-2'><Overview /></CardContent>
            </Card>
            <div className='grid gap-4 sm:grid-cols-3'>
              <SummaryCard label='Venta total' value='$48,260' note='Periodo de 7 días' icon={Wallet} />
              <SummaryCard label='Pedidos completados' value='186' note='Promedio de 26 por día' icon={ClipboardList} />
              <SummaryCard label='Ticket promedio' value='$260' note='Por pedido' icon={Users} />
            </div>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
