import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  Check,
  ClipboardList,
  Clock3,
  Minus,
  Plus,
  Search,
  ShoppingBasket,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Overview } from './components/overview'

type OrderStatus = 'Nuevo' | 'En cocina' | 'Listo' | 'Entregado'
type Order = {
  id: string
  customer: string
  phone: string
  item: string
  quantity: number
  total: number
  status: OrderStatus
  time: string
  service: string
  note: string
}
type Ingredient = {
  id: string
  name: string
  stock: number
  unit: string
  minimum: number
}
type Customer = { name: string; visits: number; spent: number }

const storageKey = 'bubolabs-cocina-rosa-panel-v1'
const orderStatuses: OrderStatus[] = [
  'Nuevo',
  'En cocina',
  'Listo',
  'Entregado',
]
const menu = [
  { name: 'Comida corrida', price: 145 },
  { name: 'Enchiladas verdes', price: 120 },
  { name: 'Chilaquiles', price: 110 },
  { name: 'Pozole rojo', price: 135 },
  { name: 'Tacos dorados', price: 115 },
  { name: 'Flautas de pollo', price: 125 },
  { name: 'Enfrijoladas', price: 110 },
  { name: 'Sopes', price: 95 },
  { name: 'Quesadillas', price: 90 },
  { name: 'Molletes', price: 85 },
  { name: 'Torta ahogada', price: 145 },
  { name: 'Caldo tlalpeño', price: 130 },
  { name: 'Ensalada de la casa', price: 120 },
  { name: 'Agua fresca', price: 35 },
  { name: 'Flan casero', price: 45 },
  { name: 'Arroz con leche', price: 40 },
  { name: 'Tostadas', price: 105 },
  { name: 'Tamales', price: 50 },
]
const seededStatuses: OrderStatus[] = [
  'Nuevo',
  'Nuevo',
  'En cocina',
  'En cocina',
  'En cocina',
  'Listo',
  'Listo',
  'Listo',
]
const seedOrders: Order[] = Array.from({ length: 35 }, (_, index) => {
  const item = menu[index % menu.length]
  const quantity = (index % 3) + 1
  const timeInMinutes = 11 * 60 + 45 - index * 8
  return {
    id: `CR-${1082 - index}`,
    customer: `Cliente ficticio ${String((index % 12) + 1).padStart(2, '0')}`,
    phone: '',
    item: item.name,
    quantity,
    total: item.price * quantity,
    status: seededStatuses[index] ?? 'Entregado',
    time: `${String(Math.floor(timeInMinutes / 60)).padStart(2, '0')}:${String(timeInMinutes % 60).padStart(2, '0')}`,
    service: index % 2 === 0 ? 'Recoger' : 'Entrega',
    note: '',
  }
})
const seedInventory: Ingredient[] = [
  {
    id: 'tortilla',
    name: 'Tortilla de maíz',
    stock: 4,
    unit: 'kg',
    minimum: 5,
  },
  { id: 'queso', name: 'Queso fresco', stock: 2, unit: 'kg', minimum: 4 },
  { id: 'tomate', name: 'Tomate', stock: 1, unit: 'kg', minimum: 3 },
  { id: 'crema', name: 'Crema', stock: 1, unit: 'lt', minimum: 3 },
  { id: 'aceite', name: 'Aceite vegetal', stock: 2, unit: 'lt', minimum: 4 },
  { id: 'pollo', name: 'Pollo', stock: 2, unit: 'kg', minimum: 5 },
]
const seedCustomers: Customer[] = Array.from({ length: 12 }, (_, index) => {
  const visits = (index % 7) + 2
  return {
    name: `Cliente ficticio ${String(index + 1).padStart(2, '0')}`,
    visits,
    spent: visits * (145 + (index % 4) * 15),
  }
})
const seedDeliveredOrderIds = new Set(
  seedOrders
    .filter((order) => order.status === 'Entregado')
    .map((order) => order.id)
)

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(value)

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === 'string' &&
    orderStatuses.some((status) => status === value)
  )
}

function isStoredOrder(value: unknown): value is Order {
  if (typeof value !== 'object' || value === null) return false
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'customer' in value &&
    typeof value.customer === 'string' &&
    'phone' in value &&
    typeof value.phone === 'string' &&
    'item' in value &&
    typeof value.item === 'string' &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    'total' in value &&
    typeof value.total === 'number' &&
    'status' in value &&
    isOrderStatus(value.status) &&
    'time' in value &&
    typeof value.time === 'string' &&
    'service' in value &&
    typeof value.service === 'string' &&
    'note' in value &&
    typeof value.note === 'string'
  )
}

function isIngredient(value: unknown): value is Ingredient {
  if (typeof value !== 'object' || value === null) return false
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'stock' in value &&
    typeof value.stock === 'number' &&
    'unit' in value &&
    typeof value.unit === 'string' &&
    'minimum' in value &&
    typeof value.minimum === 'number'
  )
}

function isCustomer(value: unknown): value is Customer {
  if (typeof value !== 'object' || value === null) return false
  return (
    'name' in value &&
    typeof value.name === 'string' &&
    'visits' in value &&
    typeof value.visits === 'number' &&
    'spent' in value &&
    typeof value.spent === 'number'
  )
}

function readDemoState() {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return null
  const state: unknown = JSON.parse(saved)
  if (
    typeof state !== 'object' ||
    state === null ||
    !('orders' in state) ||
    !('inventory' in state) ||
    !('customers' in state) ||
    !Array.isArray(state.orders) ||
    !Array.isArray(state.inventory) ||
    !Array.isArray(state.customers)
  ) {
    throw new Error('El formato guardado no es válido.')
  }
  if (
    !state.orders.every(isStoredOrder) ||
    !state.inventory.every(isIngredient) ||
    !state.customers.every(isCustomer)
  ) {
    throw new Error('Los datos guardados no son válidos.')
  }
  return {
    orders: state.orders,
    inventory: state.inventory,
    customers: state.customers,
  }
}

function getInitialDemoState() {
  try {
    return { data: readDemoState(), error: null }
  } catch (error) {
    return { data: null, error }
  }
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: (string | number)[][]
}) {
  return (
    <>
      <div className='hidden overflow-x-auto md:block'>
        <table className='w-full text-left text-sm'>
          <thead className='border-b text-xs text-muted-foreground'>
            <tr>
              {headers.map((header) => (
                <th className='px-4 py-3 font-medium' key={header}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                className='border-b transition-colors last:border-0 hover:bg-muted/50'
                key={row[0]}
              >
                {row.map((cell, index) => (
                  <td
                    className='px-4 py-3 tabular-nums'
                    key={`${row[0]}-${index}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='space-y-3 md:hidden'>
        {rows.map((row) => (
          <article className='rounded-xl border bg-background p-4' key={row[0]}>
            <h3 className='font-semibold'>{row[0]}</h3>
            <dl className='mt-3 grid gap-2 text-sm'>
              {row.slice(1).map((cell, index) => (
                <div
                  className='flex justify-between gap-4'
                  key={`${row[0]}-${index}`}
                >
                  <dt className='text-muted-foreground'>
                    {headers[index + 1]}
                  </dt>
                  <dd className='text-right font-medium tabular-nums'>
                    {cell}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </>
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
  icon: LucideIcon
  down?: boolean
}) {
  const Trend = down ? ArrowDownRight : ArrowUpRight
  return (
    <Card className='gap-4 rounded-2xl border-border/80 py-5 shadow-sm transition-shadow duration-200 hover:shadow-md'>
      <CardHeader className='flex flex-row items-center justify-between space-y-0 px-5 pb-0'>
        <CardTitle className='text-sm font-medium text-muted-foreground'>
          {label}
        </CardTitle>
        <div className='flex size-9 items-center justify-center rounded-xl bg-accent text-primary'>
          <Icon aria-hidden='true' className='size-4' />
        </div>
      </CardHeader>
      <CardContent className='px-5'>
        <div className='font-[family-name:var(--font-sora)] text-3xl font-semibold tracking-tight tabular-nums'>
          {value}
        </div>
        <p className='mt-2 flex items-center gap-1 text-xs text-muted-foreground'>
          <Trend aria-hidden='true' className='size-3 text-primary' />
          {note}
        </p>
      </CardContent>
    </Card>
  )
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const style: Record<OrderStatus, string> = {
    Nuevo: 'bg-amber-100 text-amber-900',
    'En cocina': 'bg-teal-100 text-teal-900',
    Listo: 'bg-emerald-100 text-emerald-900',
    Entregado: 'bg-muted text-muted-foreground',
  }
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-3 text-xs font-medium ${style[status]}`}
    >
      {status}
    </span>
  )
}

export function Dashboard() {
  const [initialState] = useState(getInitialDemoState)
  const [tab, setTab] = useState('resumen')
  const [orders, setOrders] = useState(initialState.data?.orders ?? seedOrders)
  const [inventory, setInventory] = useState(
    initialState.data?.inventory ?? seedInventory
  )
  const [customers, setCustomers] = useState(
    initialState.data?.customers ?? seedCustomers
  )
  const [newOrderOpen, setNewOrderOpen] = useState(false)
  const [orderFilter, setOrderFilter] = useState<OrderStatus | 'Todos'>('Todos')
  const [orderSearch, setOrderSearch] = useState('')
  const todayLabel = new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  useEffect(() => {
    if (initialState.error) {
      toast.error('No se pudo recuperar el estado guardado de la demo.')
    }
  }, [initialState.error])

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ orders, inventory, customers })
      )
    } catch {
      toast.error('No se pudieron guardar los cambios de la demo.')
    }
  }, [orders, inventory, customers])

  const lowStock = inventory.filter((item) => item.stock <= item.minimum)
  const activeOrders = orders.filter((order) => order.status !== 'Entregado')
  const completedDemoOrders = orders.filter(
    (order) =>
      order.status === 'Entregado' && !seedDeliveredOrderIds.has(order.id)
  )
  const reportExtraSales = completedDemoOrders.reduce(
    (total, order) => total + order.total,
    0
  )
  const visibleOrders = useMemo(
    () =>
      orders.filter((order) => {
        const matchesStatus =
          orderFilter === 'Todos' || order.status === orderFilter
        const query = orderSearch.trim().toLocaleLowerCase('es-MX')
        const matchesSearch =
          !query ||
          `${order.id} ${order.customer} ${order.item}`
            .toLocaleLowerCase('es-MX')
            .includes(query)
        return matchesStatus && matchesSearch
      }),
    [orderFilter, orderSearch, orders]
  )

  function advanceOrder(order: Order) {
    const index = orderStatuses.indexOf(order.status)
    const nextStatus =
      orderStatuses[Math.min(index + 1, orderStatuses.length - 1)]
    if (nextStatus === order.status) return
    setOrders((current) =>
      current.map((item) =>
        item.id === order.id ? { ...item, status: nextStatus } : item
      )
    )
    if (nextStatus === 'Entregado') {
      setInventory((current) =>
        current.map((item) => {
          if (item.id === 'tortilla') {
            return {
              ...item,
              stock: Math.max(0, item.stock - order.quantity * 0.25),
            }
          }
          if (item.id === 'queso') {
            return {
              ...item,
              stock: Math.max(0, item.stock - order.quantity * 0.1),
            }
          }
          return item
        })
      )
      setCustomers((current) => {
        const customer = current.find((item) => item.name === order.customer)
        if (!customer) {
          return [
            ...current,
            { name: order.customer, visits: 1, spent: order.total },
          ]
        }
        return current.map((item) =>
          item.name === order.customer
            ? {
                ...item,
                visits: item.visits + 1,
                spent: item.spent + order.total,
              }
            : item
        )
      })
    }
    toast.success(
      `Pedido ${order.id}: ${nextStatus.toLocaleLowerCase('es-MX')}.`
    )
  }

  function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const customer = String(formData.get('customer') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const item = menu.find((entry) => entry.name === formData.get('item'))
    const quantity = Number(formData.get('quantity'))
    const service = String(formData.get('service') ?? 'Recoger')
    if (
      !customer ||
      !phone ||
      !item ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      toast.error('Revisa los datos del pedido antes de guardarlo.')
      return
    }
    const nextNumber =
      Math.max(
        1048,
        ...orders.map((order) => Number(order.id.replace('CR-', '')))
      ) + 1
    const newOrder: Order = {
      id: `CR-${nextNumber}`,
      customer,
      phone,
      item: item.name,
      quantity,
      total: item.price * quantity,
      status: 'Nuevo',
      time: new Intl.DateTimeFormat('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date()),
      service,
      note: String(formData.get('note') ?? '').trim(),
    }
    setOrders((current) => [newOrder, ...current])
    setNewOrderOpen(false)
    event.currentTarget.reset()
    toast.success('Pedido creado y agregado a la cocina.')
  }

  function adjustStock(itemId: string, delta: number) {
    setInventory((current) =>
      current.map((item) =>
        item.id === itemId
          ? { ...item, stock: Math.max(0, item.stock + delta) }
          : item
      )
    )
    toast.success('Existencia actualizada.')
  }

  function resetDemo() {
    setOrders(seedOrders)
    setInventory(seedInventory)
    setCustomers(seedCustomers)
    setOrderFilter('Todos')
    setOrderSearch('')
    toast.success('La demo volvió a sus datos de ejemplo.')
  }

  const whatsappUrl =
    'https://wa.me/523336265402?text=Hola%2C%20quiero%20conocer%20el%20panel%20de%20La%20Cocina%20de%20Rosa.'

  return (
    <>
      <Header className='justify-between border-b border-border/70 bg-background/90 backdrop-blur'>
        <div className='flex min-w-0 items-center gap-3'>
          <div className='min-w-0'>
            <p className='truncate text-sm font-semibold'>La Cocina de Rosa</p>
            <p className='hidden text-xs text-muted-foreground sm:block'>
              Operación de restaurante · Guadalajara
            </p>
          </div>
          <span className='hidden rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold tracking-wide text-primary uppercase sm:inline-flex'>
            Demo
          </span>
        </div>
        <ThemeSwitch />
      </Header>
      <Main
        id='content'
        className='space-y-6 px-4 py-5 sm:space-y-8 sm:px-7 sm:py-8'
      >
        <section
          aria-label='Servicio de BuboLabs'
          className='flex flex-col gap-3 rounded-2xl bg-[#041a1d] p-4 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6'
        >
          <div>
            <p className='text-sm font-semibold'>
              Demo de BuboLabs <span className='px-1 text-white/40'>·</span>{' '}
              servicio desde <span className='text-amber-300'>$699 USD</span>
            </p>
            <p className='mt-1 text-xs text-white/70'>
              Pedidos, inventario y ventas en un solo lugar.
            </p>
          </div>
          <Button
            asChild
            className='min-h-11 w-full rounded-xl bg-[#F59E0B] px-5 font-semibold text-[#0B3B3E] hover:bg-amber-300 sm:w-auto'
          >
            <a href={whatsappUrl} target='_blank' rel='noreferrer'>
              Conocer el panel
            </a>
          </Button>
        </section>

        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-semibold tracking-[0.16em] text-primary uppercase'>
              Operación diaria
            </p>
            <h1 className='mt-2 text-2xl font-semibold tracking-tight sm:text-3xl'>
              Resumen del negocio
            </h1>
            <p className='mt-2 text-sm text-muted-foreground'>
              {todayLabel} <span className='px-1'>·</span> Turno matutino
            </p>
          </div>
          <div className='flex flex-col gap-2 min-[440px]:flex-row'>
            <Button
              variant='outline'
              className='min-h-11 rounded-xl'
              onClick={resetDemo}
            >
              Restablecer demo
            </Button>
            <Button
              className='min-h-11 rounded-xl bg-[#F59E0B] font-semibold text-[#0B3B3E] hover:bg-amber-300'
              onClick={() => setNewOrderOpen(true)}
            >
              <Plus aria-hidden='true' />
              Nuevo pedido
            </Button>
          </div>
        </div>

        <p className='sr-only' aria-live='polite'>
          Datos ficticios de demostración. Cambios guardados en este
          dispositivo.
        </p>

        <Tabs value={tab} onValueChange={setTab} className='gap-5 sm:gap-6'>
          <TabsList className='flex h-auto w-full max-w-full justify-start gap-1 overflow-x-auto rounded-xl bg-white p-1 shadow-sm lg:w-fit'>
            {[
              ['resumen', 'Resumen'],
              ['pedidos', 'Pedidos'],
              ['inventario', 'Inventario'],
              ['clientes', 'Clientes'],
              ['reporte', 'Reporte 7 días'],
            ].map(([value, label]) => (
              <TabsTrigger
                className='min-h-11 flex-none rounded-lg px-4 data-[state=active]:bg-[#0B3B3E] data-[state=active]:text-white data-[state=active]:shadow-sm'
                key={value}
                value={value}
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value='resumen' className='space-y-5'>
            {lowStock.length > 0 && (
              <div
                className='flex flex-col gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5'
                role='status'
              >
                <div className='flex gap-3'>
                  <div className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-900'>
                    <Boxes aria-hidden='true' className='size-5' />
                  </div>
                  <div>
                    <p className='font-semibold text-amber-950'>
                      {lowStock.length} ingredientes necesitan atención
                    </p>
                    <p className='mt-1 text-sm text-amber-900/80'>
                      {lowStock
                        .slice(0, 3)
                        .map((item) => item.name)
                        .join(' · ')}
                      {lowStock.length > 3 ? ' y más' : ''}
                    </p>
                  </div>
                </div>
                <Button
                  variant='outline'
                  className='min-h-11 rounded-xl border-amber-300 bg-white text-amber-950 hover:bg-amber-100'
                  onClick={() => setTab('inventario')}
                >
                  Revisar inventario
                </Button>
              </div>
            )}

            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
              <SummaryCard
                label='Ventas de hoy'
                value={formatCurrency(8420 + reportExtraSales)}
                note='12% más que ayer'
                icon={Wallet}
              />
              <SummaryCard
                label='Pedidos activos'
                value={String(activeOrders.length)}
                note='En preparación o por entregar'
                icon={ClipboardList}
              />
              <SummaryCard
                label='Ingredientes por reponer'
                value={String(lowStock.length)}
                note='Stock mínimo alcanzado'
                icon={Boxes}
                down
              />
              <SummaryCard
                label='Clientes esta semana'
                value='63'
                note='9 clientes nuevos'
                icon={Users}
              />
            </div>

            <div className='grid gap-5 xl:grid-cols-5'>
              <Card className='rounded-2xl border-border/80 py-5 shadow-sm xl:col-span-3'>
                <CardHeader className='px-5 pb-0 sm:px-6'>
                  <CardTitle className='text-base'>
                    Ventas de los últimos 7 días
                  </CardTitle>
                  <CardDescription>
                    Ingresos diarios en pesos mexicanos · cifras de ejemplo
                  </CardDescription>
                </CardHeader>
                <CardContent className='px-3 pt-4 sm:px-5'>
                  <Overview additionalSales={reportExtraSales} />
                  <p className='sr-only'>
                    Ventas simuladas: lunes $6,240; martes $7,180; miércoles
                    $5,920; jueves $8,460; viernes $9,320; sábado $10,140 y
                    domingo $1,000.
                    {reportExtraSales > 0
                      ? ` Pedidos nuevos entregados durante esta demo: ${formatCurrency(reportExtraSales)}.`
                      : ''}
                  </p>
                </CardContent>
              </Card>

              <Card className='rounded-2xl border-border/80 py-5 shadow-sm xl:col-span-2'>
                <CardHeader className='flex flex-row items-start justify-between px-5 pb-4 sm:px-6'>
                  <div>
                    <CardTitle className='text-base'>
                      Pedidos recientes
                    </CardTitle>
                    <CardDescription className='mt-1'>
                      Actividad ficticia de hoy
                    </CardDescription>
                  </div>
                  <Button
                    variant='ghost'
                    className='min-h-11 rounded-xl text-primary'
                    onClick={() => setTab('pedidos')}
                  >
                    Ver todos
                  </Button>
                </CardHeader>
                <CardContent className='space-y-3 px-5 sm:px-6'>
                  {orders.slice(0, 4).map((order) => (
                    <div
                      className='flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3'
                      key={order.id}
                    >
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-semibold'>
                          {order.customer}
                        </p>
                        <p className='mt-1 truncate text-xs text-muted-foreground'>
                          {order.item} · {order.id}
                        </p>
                      </div>
                      <div className='shrink-0 text-right'>
                        <p className='text-sm font-semibold tabular-nums'>
                          {formatCurrency(order.total)}
                        </p>
                        <div className='mt-1'>
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            <Card className='rounded-2xl border-border/80 py-5 shadow-sm'>
              <CardHeader className='px-5 pb-4 sm:px-6'>
                <CardTitle className='text-base'>Recorrido rápido</CardTitle>
                <CardDescription>
                  Tres tareas clave para operar el restaurante.
                </CardDescription>
              </CardHeader>
              <CardContent className='grid gap-3 px-5 sm:grid-cols-3 sm:px-6'>
                {[
                  {
                    title: '1. Crear pedido',
                    text: 'Registra cliente y platillo en menos de un minuto.',
                    action: () => setNewOrderOpen(true),
                    icon: ShoppingBasket,
                    label: 'Crear pedido',
                  },
                  {
                    title: '2. Revisar inventario',
                    text: `${lowStock.length} ingredientes requieren seguimiento.`,
                    action: () => setTab('inventario'),
                    icon: Boxes,
                    label: 'Ver inventario',
                  },
                  {
                    title: '3. Consultar ventas',
                    text: 'Revisa la actividad de la semana en una gráfica clara.',
                    action: () => setTab('reporte'),
                    icon: Wallet,
                    label: 'Ver reporte',
                  },
                ].map((step) => (
                  <button
                    className='group flex min-h-24 items-start gap-3 rounded-xl border border-border/80 bg-background p-4 text-left transition-colors duration-200 hover:border-primary/40 hover:bg-accent focus-visible:outline'
                    key={step.title}
                    onClick={step.action}
                  >
                    <step.icon
                      aria-hidden='true'
                      className='mt-0.5 size-5 shrink-0 text-primary'
                    />
                    <span>
                      <span className='block font-semibold'>{step.title}</span>
                      <span className='mt-1 block text-sm text-muted-foreground'>
                        {step.text}
                      </span>
                      <span className='sr-only'>{step.label}</span>
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='pedidos' className='space-y-4'>
            <Card className='rounded-2xl border-border/80 py-5 shadow-sm'>
              <CardHeader className='gap-4 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-6'>
                <div>
                  <CardTitle className='text-lg'>Pedidos</CardTitle>
                  <CardDescription className='mt-1'>
                    Avanza cada pedido por su etapa hasta entregarlo.
                  </CardDescription>
                </div>
                <div className='flex flex-col gap-2 sm:flex-row'>
                  <label className='relative block'>
                    <Search
                      aria-hidden='true'
                      className='absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
                    />
                    <Input
                      className='min-h-11 rounded-xl ps-9'
                      onChange={(event) => setOrderSearch(event.target.value)}
                      placeholder='Buscar pedido'
                      value={orderSearch}
                    />
                    <span className='sr-only'>
                      Buscar pedido, cliente o platillo
                    </span>
                  </label>
                  <Button
                    className='min-h-11 rounded-xl bg-[#F59E0B] font-semibold text-[#0B3B3E] hover:bg-amber-300'
                    onClick={() => setNewOrderOpen(true)}
                  >
                    <Plus aria-hidden='true' /> Nuevo pedido
                  </Button>
                </div>
              </CardHeader>
              <CardContent className='space-y-4 px-5 sm:px-6'>
                <div
                  className='flex gap-2 overflow-x-auto pb-1'
                  aria-label='Filtrar pedidos'
                >
                  {(['Todos', ...orderStatuses] as const).map((status) => (
                    <Button
                      aria-pressed={orderFilter === status}
                      className='min-h-11 shrink-0 rounded-full px-4'
                      key={status}
                      onClick={() => setOrderFilter(status)}
                      variant={orderFilter === status ? 'default' : 'outline'}
                    >
                      {status}
                    </Button>
                  ))}
                </div>
                {visibleOrders.length ? (
                  <div className='grid gap-3 lg:grid-cols-2'>
                    {visibleOrders.map((order) => {
                      const nextStatus =
                        orderStatuses[
                          Math.min(
                            orderStatuses.indexOf(order.status) + 1,
                            orderStatuses.length - 1
                          )
                        ]
                      const complete = order.status === 'Entregado'
                      return (
                        <article
                          className='rounded-2xl border border-border/80 bg-background p-4 transition-shadow duration-200 hover:shadow-sm sm:p-5'
                          key={order.id}
                        >
                          <div className='flex items-start justify-between gap-3'>
                            <div>
                              <p className='font-semibold'>{order.id}</p>
                              <p className='mt-1 text-sm text-muted-foreground'>
                                {order.time} · {order.service}
                              </p>
                            </div>
                            <StatusBadge status={order.status} />
                          </div>
                          <div className='mt-4 border-t border-border/70 pt-4'>
                            <p className='font-medium'>{order.customer}</p>
                            <p className='mt-1 text-sm text-muted-foreground'>
                              {order.quantity} × {order.item}
                            </p>
                            {order.note && (
                              <p className='mt-2 text-sm text-muted-foreground'>
                                Nota: {order.note}
                              </p>
                            )}
                            <div className='mt-4 flex items-center justify-between gap-3'>
                              <p className='font-semibold tabular-nums'>
                                {formatCurrency(order.total)}
                              </p>
                              <Button
                                className='min-h-11 rounded-xl'
                                disabled={complete}
                                onClick={() => advanceOrder(order)}
                                variant={complete ? 'outline' : 'default'}
                              >
                                {complete ? (
                                  <>
                                    <Check aria-hidden='true' /> Entregado
                                  </>
                                ) : (
                                  <>
                                    <Clock3 aria-hidden='true' /> Marcar{' '}
                                    {nextStatus.toLocaleLowerCase('es-MX')}
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                ) : (
                  <div className='rounded-2xl border border-dashed p-8 text-center'>
                    <ClipboardList
                      aria-hidden='true'
                      className='mx-auto size-8 text-muted-foreground'
                    />
                    <p className='mt-3 font-semibold'>
                      No hay pedidos con ese filtro
                    </p>
                    <p className='mt-1 text-sm text-muted-foreground'>
                      Prueba otra búsqueda o registra un pedido nuevo.
                    </p>
                    <Button
                      className='mt-4 min-h-11 rounded-xl'
                      onClick={() => setNewOrderOpen(true)}
                    >
                      Crear pedido
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='inventario'>
            <Card className='rounded-2xl border-border/80 py-5 shadow-sm'>
              <CardHeader className='px-5 pb-4 sm:px-6'>
                <CardTitle className='text-lg'>Inventario de cocina</CardTitle>
                <CardDescription>
                  Ajusta existencias y atiende las alertas de stock mínimo.
                </CardDescription>
              </CardHeader>
              <CardContent className='space-y-3 px-5 sm:px-6'>
                {inventory.map((item) => {
                  const low = item.stock <= item.minimum
                  return (
                    <article
                      className='flex flex-col gap-4 rounded-2xl border border-border/80 bg-background p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5'
                      key={item.id}
                    >
                      <div className='flex min-w-0 items-center gap-3'>
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${low ? 'bg-amber-100 text-amber-900' : 'bg-accent text-primary'}`}
                        >
                          <Boxes aria-hidden='true' className='size-5' />
                        </div>
                        <div>
                          <p className='font-semibold'>{item.name}</p>
                          <p className='mt-1 text-sm text-muted-foreground'>
                            Mínimo: {item.minimum} {item.unit}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center justify-between gap-4 sm:justify-end'>
                        <div className='text-left sm:min-w-24 sm:text-right'>
                          <p className='font-semibold tabular-nums'>
                            {item.stock.toLocaleString('es-MX', {
                              maximumFractionDigits: 2,
                            })}{' '}
                            {item.unit}
                          </p>
                          <p
                            className={`mt-1 text-xs font-medium ${low ? 'text-amber-900' : 'text-primary'}`}
                          >
                            {low ? 'Por reponer' : 'En existencia'}
                          </p>
                        </div>
                        <div className='flex items-center gap-2'>
                          <Button
                            aria-label={`Registrar salida de ${item.name}`}
                            className='size-11 rounded-xl'
                            disabled={item.stock <= 0}
                            onClick={() => adjustStock(item.id, -1)}
                            variant='outline'
                          >
                            <Minus aria-hidden='true' />
                          </Button>
                          <Button
                            aria-label={`Registrar entrada de ${item.name}`}
                            className='size-11 rounded-xl'
                            onClick={() => adjustStock(item.id, 1)}
                            variant='outline'
                          >
                            <Plus aria-hidden='true' />
                          </Button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='clientes'>
            <Card className='rounded-2xl border-border/80 py-5 shadow-sm'>
              <CardHeader className='px-5 pb-4 sm:px-6'>
                <CardTitle className='text-lg'>Clientes frecuentes</CardTitle>
                <CardDescription>
                  Muestra de historial de compras y visitas; datos ficticios.
                </CardDescription>
              </CardHeader>
              <CardContent className='px-5 sm:px-6'>
                <DataTable
                  headers={['Cliente', 'Visitas', 'Consumo acumulado']}
                  rows={customers.map((customer) => [
                    customer.name,
                    `${customer.visits} visitas`,
                    formatCurrency(customer.spent),
                  ])}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='reporte' className='space-y-5'>
            <Card className='rounded-2xl border-border/80 py-5 shadow-sm'>
              <CardHeader className='px-5 pb-0 sm:px-6'>
                <CardTitle className='text-lg'>
                  Reporte de los últimos 7 días
                </CardTitle>
                <CardDescription>
                  Ventas simuladas por día, en pesos mexicanos.
                </CardDescription>
              </CardHeader>
              <CardContent className='px-3 pt-4 sm:px-5'>
                <Overview additionalSales={reportExtraSales} />
                <p className='sr-only'>
                  Lunes $6,240; martes $7,180; miércoles $5,920; jueves $8,460;
                  viernes $9,320; sábado $10,140; domingo $1,000.
                  {reportExtraSales > 0
                    ? ` Pedidos nuevos entregados: ${formatCurrency(reportExtraSales)}.`
                    : ''}
                </p>
              </CardContent>
            </Card>
            <div className='grid gap-4 sm:grid-cols-3'>
              <SummaryCard
                label='Venta total'
                value={formatCurrency(48260 + reportExtraSales)}
                note='Periodo de 7 días'
                icon={Wallet}
              />
              <SummaryCard
                label='Pedidos completados'
                value={String(186 + completedDemoOrders.length)}
                note='Promedio de 26 por día'
                icon={ClipboardList}
              />
              <SummaryCard
                label='Ticket promedio'
                value='$260'
                note='Por pedido'
                icon={ShoppingBasket}
              />
            </div>
          </TabsContent>
        </Tabs>
        <p className='pb-2 text-center text-xs text-muted-foreground'>
          Datos ficticios para demostración · Los cambios se guardan en este
          dispositivo
        </p>
      </Main>

      <Dialog open={newOrderOpen} onOpenChange={setNewOrderOpen}>
        <DialogContent className='max-h-[90svh] overflow-y-auto rounded-2xl sm:max-w-xl'>
          <DialogHeader>
            <DialogTitle className='text-xl'>Registrar pedido</DialogTitle>
            <DialogDescription>
              Agrega un pedido de ejemplo a la operación de hoy.
            </DialogDescription>
          </DialogHeader>
          <form className='space-y-4' onSubmit={createOrder}>
            <div className='grid gap-4 sm:grid-cols-2'>
              <label className='space-y-2 text-sm font-medium'>
                Nombre del cliente
                <Input
                  autoComplete='name'
                  className='min-h-11 rounded-xl'
                  name='customer'
                  placeholder='Nombre'
                  required
                />
              </label>
              <label className='space-y-2 text-sm font-medium'>
                Teléfono
                <Input
                  autoComplete='tel'
                  className='min-h-11 rounded-xl'
                  inputMode='tel'
                  minLength={10}
                  name='phone'
                  pattern='[0-9]{10,15}'
                  placeholder='10 dígitos'
                  required
                  title='Escribe entre 10 y 15 dígitos, sin espacios.'
                />
              </label>
              <label className='space-y-2 text-sm font-medium'>
                Platillo
                <select
                  className='min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                  defaultValue={menu[0].name}
                  name='item'
                >
                  {menu.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} · {formatCurrency(item.price)}
                    </option>
                  ))}
                </select>
              </label>
              <label className='space-y-2 text-sm font-medium'>
                Cantidad
                <Input
                  className='min-h-11 rounded-xl'
                  defaultValue={1}
                  max={10}
                  min={1}
                  name='quantity'
                  type='number'
                />
              </label>
              <label className='space-y-2 text-sm font-medium sm:col-span-2'>
                Modalidad
                <select
                  className='min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                  defaultValue='Recoger'
                  name='service'
                >
                  <option>Recoger</option>
                  <option>Entrega</option>
                </select>
              </label>
              <label className='space-y-2 text-sm font-medium sm:col-span-2'>
                Nota para cocina{' '}
                <span className='font-normal text-muted-foreground'>
                  (opcional)
                </span>
                <textarea
                  className='min-h-20 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'
                  maxLength={160}
                  name='note'
                  placeholder='Indicaciones especiales'
                  rows={3}
                />
              </label>
            </div>
            <DialogFooter className='pt-2'>
              <Button
                className='min-h-11 rounded-xl'
                onClick={() => setNewOrderOpen(false)}
                type='button'
                variant='outline'
              >
                Cancelar
              </Button>
              <Button
                className='min-h-11 rounded-xl bg-[#F59E0B] font-semibold text-[#0B3B3E] hover:bg-amber-300'
                type='submit'
              >
                Crear pedido
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
