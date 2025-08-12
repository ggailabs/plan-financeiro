import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  CreditCardIcon,
  ChartBarIcon,
  TagIcon,
  CogIcon,
  PlusCircleIcon,
  BanknotesIcon,
  TrophyIcon,
  ChartPieIcon,
} from '@heroicons/react/24/outline';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: HomeIcon },
  { name: 'Transações', href: '/transactions', icon: CreditCardIcon },
  { name: 'Categorias', href: '/categories', icon: TagIcon },
  { name: 'Orçamentos', href: '/budgets', icon: BanknotesIcon },
  { name: 'Investimentos', href: '/investments', icon: ChartBarIcon },
  { name: 'Metas', href: '/goals', icon: TrophyIcon },
  { name: 'Roda da Vida', href: '/roda-da-vida', icon: ChartPieIcon },
  { name: 'Nova Transação', href: '/transactions/new', icon: PlusCircleIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  return (
    <>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo - Mobile */}
        <div className="flex items-center justify-center py-6 px-4 border-b border-gray-200 md:hidden">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-multiplique rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-multiplique-primary">MULTIPLIQUE</h1>
              <p className="text-xs text-gray-500">Planejador Financeiro</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {navigation.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    `group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-multiplique-light text-multiplique-primary border-r-4 border-multiplique-primary'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-multiplique-primary'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className="mr-3 h-5 w-5 flex-shrink-0"
                    aria-hidden="true"
                  />
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* WhatsApp Integration Status */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
              <span className="text-xs text-green-700 font-medium">
                WhatsApp Conectado
              </span>
            </div>
            <p className="text-xs text-green-600 mt-1">
              Envie suas transações via WhatsApp
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;