import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Language = 'fr' | 'en' | 'zh';

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

const translations: Record<Language, Record<string, string>> = {
  fr: {
    // Navigation
    dashboard: 'Dashboard',
    companies: 'Entreprises',
    users: 'Utilisateurs',
    products: 'Produits',
    sales: 'Ventes',
    subscriptions: 'Abonnements',
    payments: 'Paiements',
    alerts: 'Alertes',
    reports: 'Rapports',
    system: 'Configuration',
    maintenance: 'Maintenance',
    logout: 'Déconnexion',
    login: 'Connexion',
    // Dashboard
    dailyRevenue: 'Revenu du jour',
    dailySales: 'Ventes du jour',
    productsInStock: 'Produits en stock',
    unreadAlerts: 'Alertes non lues',
    weeklySales: 'Ventes de la semaine',
    revenueByDay: 'Revenus par jour',
    // Common
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    search: 'Rechercher',
    filter: 'Filtrer',
    actions: 'Actions',
    status: 'Statut',
    active: 'Actif',
    inactive: 'Inactif',
    // Products
    productName: 'Nom du produit',
    code: 'Code',
    stock: 'Stock',
    purchasePrice: 'Prix d\'achat',
    sellingPrice: 'Prix de vente',
    lowStock: 'Stock faible',
    // Sales
    saleNumber: 'Numéro',
    date: 'Date',
    customer: 'Client',
    amount: 'Montant',
    items: 'Articles',
    newSale: 'Nouvelle vente',
    // Alerts
    markAsRead: 'Marquer comme lu',
    markAllAsRead: 'Tout marquer comme lu',
    noAlerts: 'Aucune alerte',
    // Reports
    generateReport: 'Générer un rapport',
    reportType: 'Type de rapport',
    dailySalesReport: 'Ventes quotidiennes',
    monthlySummary: 'Résumé mensuel',
    downloadPDF: 'Télécharger PDF',
    // Settings
    theme: 'Thème',
    language: 'Langue',
    defaultTheme: 'Thème par défaut',
    setDefaultTheme: 'Définir le thème par défaut',
  },
  en: {
    // Navigation
    dashboard: 'Dashboard',
    companies: 'Companies',
    users: 'Users',
    products: 'Products',
    sales: 'Sales',
    subscriptions: 'Subscriptions',
    payments: 'Payments',
    alerts: 'Alerts',
    reports: 'Reports',
    system: 'System',
    maintenance: 'Maintenance',
    logout: 'Logout',
    login: 'Login',
    // Dashboard
    dailyRevenue: 'Daily Revenue',
    dailySales: 'Daily Sales',
    productsInStock: 'Products in Stock',
    unreadAlerts: 'Unread Alerts',
    weeklySales: 'Weekly Sales',
    revenueByDay: 'Revenue by Day',
    // Common
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    search: 'Search',
    filter: 'Filter',
    actions: 'Actions',
    status: 'Status',
    active: 'Active',
    inactive: 'Inactive',
    // Products
    productName: 'Product Name',
    code: 'Code',
    stock: 'Stock',
    purchasePrice: 'Purchase Price',
    sellingPrice: 'Selling Price',
    lowStock: 'Low Stock',
    // Sales
    saleNumber: 'Number',
    date: 'Date',
    customer: 'Customer',
    amount: 'Amount',
    items: 'Items',
    newSale: 'New Sale',
    // Alerts
    markAsRead: 'Mark as Read',
    markAllAsRead: 'Mark All as Read',
    noAlerts: 'No Alerts',
    // Reports
    generateReport: 'Generate Report',
    reportType: 'Report Type',
    dailySalesReport: 'Daily Sales',
    monthlySummary: 'Monthly Summary',
    downloadPDF: 'Download PDF',
    // Settings
    theme: 'Theme',
    language: 'Language',
    defaultTheme: 'Default Theme',
    setDefaultTheme: 'Set Default Theme',
  },
  zh: {
    // Navigation
    dashboard: '仪表板',
    companies: '公司',
    users: '用户',
    products: '产品',
    sales: '销售',
    subscriptions: '订阅',
    payments: '付款',
    alerts: '警报',
    reports: '报告',
    system: '系统',
    maintenance: '维护',
    logout: '登出',
    login: '登录',
    // Dashboard
    dailyRevenue: '每日收入',
    dailySales: '每日销售',
    productsInStock: '库存产品',
    unreadAlerts: '未读警报',
    weeklySales: '每周销售',
    revenueByDay: '每日收入',
    // Common
    add: '添加',
    edit: '编辑',
    delete: '删除',
    save: '保存',
    cancel: '取消',
    search: '搜索',
    filter: '筛选',
    actions: '操作',
    status: '状态',
    active: '活跃',
    inactive: '非活跃',
    // Products
    productName: '产品名称',
    code: '代码',
    stock: '库存',
    purchasePrice: '采购价格',
    sellingPrice: '销售价格',
    lowStock: '库存不足',
    // Sales
    saleNumber: '编号',
    date: '日期',
    customer: '客户',
    amount: '金额',
    items: '项目',
    newSale: '新销售',
    // Alerts
    markAsRead: '标记为已读',
    markAllAsRead: '全部标记为已读',
    noAlerts: '无警报',
    // Reports
    generateReport: '生成报告',
    reportType: '报告类型',
    dailySalesReport: '每日销售',
    monthlySummary: '月度摘要',
    downloadPDF: '下载PDF',
    // Settings
    theme: '主题',
    language: '语言',
    defaultTheme: '默认主题',
    setDefaultTheme: '设置默认主题',
  },
};

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'fr',
      setLanguage: (language: Language) => {
        set({ language });
      },
    }),
    {
      name: 'language-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export const useTranslation = () => {
  const language = useLanguageStore((state) => state.language);
  return (key: string): string => {
    return translations[language][key] || key;
  };
};
