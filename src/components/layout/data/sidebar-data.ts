import {
  LayoutDashboard,
  Command,
} from 'lucide-react'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'Administración',
    email: 'Datos ficticios',
    avatar: '',
  },
  teams: [
    {
      name: 'La Cocina de Rosa',
      logo: Command,
      plan: 'Panel de negocio · Demo',
    },
  ],
  navGroups: [
    {
      title: 'Negocio',
      items: [
        {
          title: 'Panel principal',
          url: '/',
          icon: LayoutDashboard,
        },
      ],
    },
  ],
}
