import React from 'react';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  ShieldCheck, 
  Cpu, 
  Settings, 
  LogOut,
  Plus,
  Search,
  Bell,
  MessageSquare,
  TrendingUp,
  CreditCard,
  Database,
  Send,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { MOCK_ACCOUNTS, MOCK_TRANSACTIONS, MOCK_APIS } from './constants';
import { analyzeFinances, forgeApi } from './services/geminiService';
import accountApiSpec from './data/account_api_spec.json';
import balanceCheckApiSpec from './data/balance_check_api_spec.json';
import transactionDetailsApiSpec from './data/transaction_details_api_spec.json';
import investmentTransactionsApiSpec from './data/investment_transactions_api_spec.json';
import outageMaintenanceApiSpec from './data/outage_maintenance_api_spec.json';
import clearDataApiSpec from './data/clear_data_api_spec.json';
import customerDemographicsApiSpec from './data/customer_demographics_api_spec.json';
import repeatingTerminateApiSpec from './data/repeating_payments_terminate_api_spec.json';
import sepaTransferApiSpec from './data/sepa_transfer_api_spec.json';
import payeeEligibilityApiSpec from './data/payee_eligibility_api_spec.json';
import repeatingInquiryApiSpec from './data/repeating_payments_inquiry_api_spec.json';
import adhocTransfersApiSpec from './data/adhoc_transfers_api_spec.json';
import tokenManagementApiSpec from './data/token_management_api_spec.json';
import clientRegistrationApiSpec from './data/client_registration_api_spec.json';
import { Transaction, Account, ApiDefinition } from './types';

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon className={cn("w-5 h-5 transition-transform duration-200", active ? "" : "group-hover:scale-110")} />
    <span className="font-medium">{label}</span>
  </button>
);

const Card = ({ children, className, title, subtitle, action }: { children: React.ReactNode, className?: string, title?: string, subtitle?: string, action?: React.ReactNode }) => (
  <div className={cn("bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden", className)}>
    {(title || subtitle || action) && (
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          {title && <h3 className="font-semibold text-slate-900">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [isAiLoading, setIsAiLoading] = React.useState(false);
  const [aiResponse, setAiResponse] = React.useState<string | null>(null);
  const [chatInput, setChatInput] = React.useState('');
  const [apis, setApis] = React.useState<ApiDefinition[]>(MOCK_APIS);
  const [forgingApiId, setForgingApiId] = React.useState<string | null>(null);
  const [forgeResult, setForgeResult] = React.useState<string | null>(null);
  const [forgeResults, setForgeResults] = React.useState<Record<string, string>>({});
  const [activeForgeModel, setActiveForgeModel] = React.useState<string>("Gemini 3.1 Pro");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Simulate processing a folder or multiple files
    const newApis: ApiDefinition[] = Array.from(files).map((file, index) => ({
      id: `uploaded-${Date.now()}-${index}`,
      name: file.name.replace(/\.(json|yaml|yml)$/, ''),
      version: '1.0.0',
      status: 'active',
      endpoints: Math.floor(Math.random() * 20) + 5,
      lastSync: new Date().toLocaleString().slice(0, 16)
    }));

    setApis(prev => [...newApis, ...prev]);
    setActiveTab('forge');
  };

  const handleAiChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    setIsAiLoading(true);
    const response = await analyzeFinances(MOCK_TRANSACTIONS, chatInput);
    setAiResponse(response);
    setIsAiLoading(false);
    setChatInput('');
  };

  const handleForge = async (api: ApiDefinition) => {
    setForgingApiId(api.id);
    setActiveTab('forge-result');
    setForgeResults({});
    setForgeResult(null);
    
    let specToForge: any = api;
    if (api.id === 'api-accounts') specToForge = accountApiSpec;
    if (api.id === 'api-balance-check') specToForge = balanceCheckApiSpec;
    if (api.id === 'api-transactions') specToForge = transactionDetailsApiSpec;
    if (api.id === 'api-investments') specToForge = investmentTransactionsApiSpec;
    if (api.id === 'api-outage') specToForge = outageMaintenanceApiSpec;
    if (api.id === 'api-clear-data') specToForge = clearDataApiSpec;
    if (api.id === 'api-demographics') specToForge = customerDemographicsApiSpec;
    if (api.id === 'api-repeating-terminate') specToForge = repeatingTerminateApiSpec;
    if (api.id === 'api-sepa') specToForge = sepaTransferApiSpec;
    if (api.id === 'api-payee-eligibility') specToForge = payeeEligibilityApiSpec;
    if (api.id === 'api-repeating-inquiry') specToForge = repeatingInquiryApiSpec;
    if (api.id === 'api-adhoc-transfers') specToForge = adhocTransfersApiSpec;
    if (api.id === 'api-token-mgmt') specToForge = tokenManagementApiSpec;
    if (api.id === 'api-client-reg') specToForge = clientRegistrationApiSpec;
    
    const models = [   
      { name: "Gemini 3.1 Flash Lite", id: "gemini-3.1-flash-lite" },
      { name: "Gemini 3.1 Pro", id: "3-flash-preview-12-2025" },
      { name: "Gemini 3.1 Flash", id: "gemini-3.1-flash" },
      { name: "Gemini 2.5 Pro", id: "gemini-3.1-pro-preview" },
      { name: "Gemini 2.5 Flash", id: "gemini-3.1-flash-lite-preview" }
    ];

    const promises = models.map(async (model) => {
      try {
        const result = await forgeApi(specToForge, model.id);
        setForgeResults(prev => ({ ...prev, [model.name]: result }));
      } catch (err) {
        setForgeResults(prev => ({ ...prev, [model.name]: "Error forging with this model." }));
      }
    });

    await Promise.all(promises);
    setForgingApiId(null);
    
    // Mark as forged
    setApis(prev => prev.map(a => a.id === api.id ? { ...a, isForged: true } : a));
  };

  const handleForgeAll = async () => {
    setActiveTab('forge-result');
    setForgingApiId('all');
    setForgeResults({});
    setForgeResult("");

    const models = [
      { name: "Gemini 3.1 Flash Lite", id: "gemini-3.1-flash-lite-preview" },
      { name: "Gemini 3.1 Pro", id: "gemini-3.1-pro-preview" },
      { name: "Gemini 3.1 Flash", id: "gemini-3.1-flash-preview" },
      { name: "Gemini 2.5 Pro", id: "gemini-2.5-pro-preview" },
      { name: "Gemini 2.5 Flash", id: "gemini-2.5-flash-preview" }
    ];

    // Shuffle the APIs list for processing
    const shuffledApis = [...apis].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < shuffledApis.length; i += 5) {
      const chunk = shuffledApis.slice(i, i + 5);
      
      // Process batch of 5 APIs simultaneously, each using a different model
      const chunkResults = await Promise.all(chunk.map(async (api, index) => {
        const model = models[index % models.length];
        try {
          const result = await forgeApi(api, model.id);
          return `### ${api.name}\n**Engine:** ${model.name}\n\n${result}`;
        } catch (err) {
          return `### ${api.name}\n**Engine:** ${model.name}\n\n*Error: Failed to forge this API spec.*`;
        }
      }));

      // Append results to the UI incrementally
      setForgeResult(prev => (prev ? prev + '\n\n---\n\n' : '') + chunkResults.join('\n\n---\n\n'));

      // If there's another batch, wait 30 seconds to respect rate limits
      if (i + 5 < shuffledApis.length) {
        await new Promise(resolve => setTimeout(resolve, 30000));
      }
    }

    setForgeResult(prev => `## Global Batch Forge Report\n\nSuccessfully processed ${apis.length} APIs in batches of 5 with 30s cooldowns.\n\n` + prev);
    setApis(prev => prev.map(a => ({ ...a, isForged: true })));
    setForgingApiId(null);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0">
          <Plus className="w-4 h-4 text-blue-600" />
          Send Money
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0">
          <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
          Request
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0">
          <CreditCard className="w-4 h-4 text-purple-600" />
          Card Settings
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors shrink-0">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          Security Audit
        </button>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_ACCOUNTS.map((account) => (
          <motion.div
            key={account.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
          >
            <Card className="relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wallet className="w-16 h-16 text-blue-600" />
              </div>
              <p className="text-sm font-medium text-slate-500">{account.name}</p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                ${account.balance.toLocaleString()}
              </h2>
              <div className="flex items-center gap-2 mt-4">
                <span className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded">
                  {account.accountNumber}
                </span>
                <span className={cn(
                  "text-[10px] uppercase font-bold px-2 py-1 rounded-full",
                  account.type === 'checking' ? "bg-blue-50 text-blue-600" :
                  account.type === 'savings' ? "bg-emerald-50 text-emerald-600" : "bg-purple-50 text-purple-600"
                )}>
                  {account.type}
                </span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2" title="Cash Flow Analysis" subtitle="Monthly income vs expenses">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                { name: 'Jan', income: 4000, expense: 2400 },
                { name: 'Feb', income: 3000, expense: 1398 },
                { name: 'Mar', income: 2000, expense: 9800 },
                { name: 'Apr', income: 2780, expense: 3908 },
                { name: 'May', income: 1890, expense: 4800 },
                { name: 'Jun', income: 2390, expense: 3800 },
              ]}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="income" stroke="#2563eb" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" stroke="#f43f5e" fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* AI Advisor Quick View */}
        <Card title="Nexus AI Advisor" className="bg-slate-900 text-white border-none shadow-xl shadow-blue-900/20">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Financial Health</p>
                <p className="text-xs text-slate-400">Analysis complete</p>
              </div>
            </div>
            
            <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <p className="text-sm text-slate-300 leading-relaxed">
                "Your spending in **Dining** is up 15% this month. Consider setting a cap of $400 to stay on track for your savings goal."
              </p>
            </div>

            <button 
              onClick={() => setActiveTab('ai')}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              Full Analysis
            </button>
          </div>
        </Card>

        {/* System Status / Outage Maintenance */}
        <Card title="System Status" className="bg-emerald-50 border-emerald-100">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                <Database className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-900">All Systems Operational</p>
                <p className="text-xs text-emerald-600">Last check: 2 mins ago</p>
              </div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg border border-emerald-200">
              <p className="text-[10px] font-bold text-emerald-800 uppercase mb-1">Upcoming Maintenance</p>
              <p className="text-xs text-emerald-700">
                Scheduled outage for **SEPA Core** on March 20th, 02:00 - 04:00 UTC.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card title="Recent Activity" action={<button className="text-blue-600 text-sm font-medium hover:underline">View All</button>}>
        <div className="space-y-1">
          {MOCK_TRANSACTIONS.map((tx) => (
            <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors group">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center",
                  tx.type === 'income' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-600"
                )}>
                  {tx.type === 'income' ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{tx.description}</p>
                  <p className="text-xs text-slate-500">{tx.category} • {tx.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={cn(
                  "font-bold",
                  tx.type === 'income' ? "text-emerald-600" : "text-slate-900"
                )}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                </p>
                <p className="text-[10px] text-slate-400 uppercase font-bold">{tx.status}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  const renderApiForge = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">API Forge</h1>
          <p className="text-slate-500">Manage and deploy FAPI-compliant banking integrations</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            multiple 
            accept=".json,.yaml,.yml"
            className="hidden" 
          />
          <button 
            onClick={handleForgeAll}
            className="bg-slate-900 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-slate-800 transition-colors"
          >
            <Cpu className="w-4 h-4" />
            Forge All
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Import API Spec
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {apis.map((api) => (
          <motion.div key={api.id} layout>
            <Card className="relative group">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-slate-100 rounded-xl group-hover:bg-blue-50 transition-colors">
                  <Database className="w-6 h-6 text-slate-600 group-hover:text-blue-600" />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className={cn(
                    "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                    api.status === 'active' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                  )}>
                    {api.status}
                  </div>
                  {api.isForged && (
                    <div className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-600 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Forged
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">{api.name}</h3>
              <p className="text-sm text-slate-500 mt-1">Version {api.version}</p>
              
              <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  FAPI v1.0
                </span>
                <span>{api.endpoints} Endpoints</span>
              </div>
              
              <div className="mt-4 flex gap-2">
                <button className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                  Documentation
                </button>
                <button 
                  onClick={() => handleForge(api)}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Forge App
                </button>
              </div>
            </Card>
          </motion.div>
        ))}
        
        <button className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-all group">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-blue-50">
            <Plus className="w-6 h-6" />
          </div>
          <span className="font-medium">Add New Integration</span>
        </button>
      </div>

      <Card title="Security & Compliance" subtitle="Financial-grade API (FAPI) Standards">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-50 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">mTLS Enforcement</h4>
                <p className="text-sm text-slate-500">Mutual TLS is required for all production endpoints to ensure client authenticity.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 shrink-0 rounded-lg bg-purple-50 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">JWS Request Signing</h4>
                <p className="text-sm text-slate-500">All API requests must be signed using JSON Web Signature to prevent tampering.</p>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <h4 className="font-semibold text-slate-900 mb-2">Compliance Status</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Open Banking UK</span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">PASSED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">CDR Australia</span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">PASSED</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">FDX (US)</span>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">IN PROGRESS</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderAiAdvisor = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Nexus AI Advisor</h1>
        <p className="text-slate-500">Intelligent financial insights powered by Gemini</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col min-h-[600px]">
        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div className="bg-slate-100 rounded-2xl rounded-tl-none p-4 max-w-[80%]">
              <p className="text-slate-800">Hello! I'm Nexus AI. I've analyzed your recent transactions. How can I help you optimize your finances today?</p>
            </div>
          </div>

          <AnimatePresence>
            {aiResponse && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5 text-white" />
                </div>
                <div className="bg-slate-100 rounded-2xl rounded-tl-none p-4 max-w-[80%] prose prose-slate prose-sm">
                  <Markdown>{aiResponse}</Markdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isAiLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shrink-0 animate-pulse">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div className="bg-slate-100 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <form onSubmit={handleAiChat} className="relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about your spending, savings goals, or budget..."
              className="w-full pl-4 pr-12 py-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
            <button 
              type="submit"
              disabled={isAiLoading || !chatInput.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </form>
          <div className="flex flex-wrap gap-2 mt-4">
            {["Analyze my spending", "How can I save $500?", "Review my subscriptions"].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setChatInput(suggestion)}
                className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:border-blue-300 hover:text-blue-600 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderForgeResult = () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setActiveTab('forge')}
          className="text-slate-500 hover:text-slate-900 flex items-center gap-2 font-medium"
        >
          <ArrowDownLeft className="w-4 h-4 rotate-45" />
          Back to Forge
        </button>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50">
            Export Code
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">
            Deploy to Prod
          </button>
        </div>
      </div>

      <Card className="min-h-[600px]">
        {forgingApiId ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <div className="text-center">
              <h3 className="text-xl font-bold text-slate-900">
                {forgingApiId === 'all' ? 'Forging All APIs...' : 'Forging Production App...'}
              </h3>
              <p className="text-slate-500">Applying FAPI security layers and generating banking logic</p>
            </div>
          </div>
        ) : (
          <div className="prose prose-slate max-w-none">
            <h1 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-emerald-500" />
              Forge Report: Production-Ready FAPI App
            </h1>

            {Object.keys(forgeResults).length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-100 pb-4">
                {Object.keys(forgeResults).map(modelName => (
                  <button
                    key={modelName}
                    onClick={() => setActiveForgeModel(modelName)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      activeForgeModel === modelName
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                  >
                    {modelName}
                  </button>
                ))}
              </div>
            )}

            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Markdown>
                {forgeResult || forgeResults[activeForgeModel] || "No report generated yet."}
              </Markdown>
            </div>
          </div>
        )}
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">Nexus Bank</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={Database} label="API Forge" active={activeTab === 'forge'} onClick={() => setActiveTab('forge')} />
          <SidebarItem icon={Send} label="Transfers" active={activeTab === 'transfers'} onClick={() => setActiveTab('transfers')} />
          <SidebarItem icon={MessageSquare} label="AI Advisor" active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
          <SidebarItem icon={CreditCard} label="Cards" active={activeTab === 'cards'} onClick={() => setActiveTab('cards')} />
          <SidebarItem icon={TrendingUp} label="Investments" active={activeTab === 'invest'} onClick={() => setActiveTab('invest')} />
          <SidebarItem icon={User} label="Profile" active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
        </nav>

        <div className="p-4 mt-auto border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-500 uppercase">System Status</span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">FAPI Gateway: Online</p>
            <p className="text-[10px] text-slate-400 font-medium">AI Core: v3.1 Flash</p>
          </div>
          <SidebarItem icon={Settings} label="Settings" onClick={() => {}} />
          <SidebarItem icon={LogOut} label="Logout" onClick={() => {}} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search transactions, APIs, or help..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-white hover:text-slate-900 rounded-xl transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">Alex Rivera</p>
                <p className="text-[10px] font-bold text-blue-600 uppercase">Premium Member</p>
              </div>
              <img 
                src="https://picsum.photos/seed/alex/100/100" 
                alt="Profile" 
                className="w-10 h-10 rounded-xl border-2 border-white shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'forge' && renderApiForge()}
            {activeTab === 'forge-result' && renderForgeResult()}
            {activeTab === 'ai' && renderAiAdvisor()}
            {activeTab === 'transfers' && renderTransfers()}
            {activeTab === 'cards' && renderCards()}
            {activeTab === 'invest' && renderInvestments()}
            {activeTab === 'profile' && renderProfile()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );

  function renderTransfers() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Money Movement</h1>
            <p className="text-slate-500">Secure FAPI-compliant transfers and payment management</p>
          </div>
          <div className="flex gap-3">
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors">
              <Plus className="w-4 h-4" />
              New Transfer
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* SEPA Transfer Form */}
            <Card title="SEPA Transfer" subtitle="Instant Euro Payments">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">From Account</label>
                    <select className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500">
                      {MOCK_ACCOUNTS.map(acc => <option key={acc.id}>{acc.name} ({acc.accountNumber})</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Amount (EUR)</label>
                    <input type="number" placeholder="0.00" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Recipient IBAN</label>
                  <input type="text" placeholder="EE00 0000 0000 0000 0000" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <button className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Confirm SEPA Transfer
                </button>
              </div>
            </Card>

            {/* Repeating Payments */}
            <Card title="Repeating Payments" subtitle="Manage your standing instructions">
              <div className="space-y-4">
                {[
                  { id: 'si1', name: 'Rent Payment', amount: 1200, frequency: 'Monthly', next: '2024-04-01' },
                  { id: 'si2', name: 'Gym Membership', amount: 45, frequency: 'Monthly', next: '2024-03-28' },
                  { id: 'si3', name: 'Savings Transfer', amount: 500, frequency: 'Weekly', next: '2024-03-22' },
                ].map((si) => (
                  <div key={si.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{si.name}</p>
                        <p className="text-xs text-slate-500">{si.frequency} • Next: {si.next}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-bold text-slate-900">${si.amount}</p>
                      <button className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Adhoc Multiple Transfers */}
            <Card title="Batch Payments" subtitle="Adhoc Multiple Transfers">
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-700 font-medium leading-relaxed">
                    Process multiple payments simultaneously. Ideal for payroll or vendor settlements.
                  </p>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Selected Payees</span>
                    <span className="font-bold text-slate-900">0</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Total Amount</span>
                    <span className="font-bold text-slate-900">$0.00</span>
                  </div>
                </div>
                <button className="w-full py-3 border-2 border-dashed border-slate-200 text-slate-500 rounded-xl font-medium hover:border-blue-300 hover:text-blue-600 transition-all flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Payee to Batch
                </button>
                <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50" disabled>
                  Execute Batch Payment
                </button>
              </div>
            </Card>

            {/* Payee Eligibility */}
            <Card title="Payee Verification" subtitle="Eligibility Check">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="Search payees..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-medium text-slate-600">Global SWIFT Network: Connected</span>
                  </div>
                  <div className="flex items-center gap-3 p-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-medium text-slate-600">SEPA Instant: Active</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  function renderCards() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Card Management</h1>
            <p className="text-slate-500">Manage your physical and virtual payment methods</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors">
            <Plus className="w-4 h-4" />
            Issue Virtual Card
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <motion.div 
              initial={{ rotateY: -10, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              className="relative w-full h-56 bg-gradient-to-br from-blue-600 to-indigo-900 rounded-2xl p-8 text-white shadow-2xl shadow-blue-200 overflow-hidden group cursor-pointer"
            >
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <Cpu className="w-32 h-32" />
              </div>
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-xs font-medium opacity-70 uppercase tracking-widest">Nexus Platinum</p>
                  <p className="text-lg font-bold">Alex Rivera</p>
                </div>
                <div className="w-12 h-8 bg-amber-400/20 rounded-md border border-amber-400/30 flex items-center justify-center">
                  <div className="w-6 h-4 bg-amber-400/40 rounded-sm" />
                </div>
              </div>
              <div className="mt-12">
                <p className="text-2xl font-mono tracking-[0.2em]">**** **** **** 4582</p>
              </div>
              <div className="mt-4 flex justify-between items-end">
                <div className="flex gap-6">
                  <div>
                    <p className="text-[10px] opacity-60 uppercase">Expiry</p>
                    <p className="text-sm font-medium">09/28</p>
                  </div>
                  <div>
                    <p className="text-[10px] opacity-60 uppercase">CVV</p>
                    <p className="text-sm font-medium">***</p>
                  </div>
                </div>
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-rose-500/80" />
                  <div className="w-8 h-8 rounded-full bg-amber-500/80" />
                </div>
              </div>
            </motion.div>

            <Card title="Card Controls">
              <div className="space-y-4">
                {[
                  { icon: ShieldCheck, label: "Freeze Card", desc: "Temporarily disable all transactions", color: "text-blue-600" },
                  { icon: Search, label: "View PIN", desc: "Securely reveal your card PIN", color: "text-slate-600" },
                  { icon: Bell, label: "Transaction Alerts", desc: "Get notified for every spend", color: "text-emerald-600" },
                  { icon: LogOut, label: "Terminate Card", desc: "Permanently disable this card", color: "text-rose-600" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-white transition-colors", item.color)}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{item.label}</p>
                        <p className="text-xs text-slate-500">{item.desc}</p>
                      </div>
                    </div>
                    <div className="w-10 h-6 bg-slate-200 rounded-full relative">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card title="Spending Limits">
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">Daily Limit</span>
                    <span className="font-bold text-slate-900">$2,500 / $5,000</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-blue-600 rounded-full" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">Online Purchases</span>
                    <span className="font-bold text-slate-900">$850 / $2,000</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="w-[42%] h-full bg-emerald-500 rounded-full" />
                  </div>
                </div>
              </div>
            </Card>

            <Card title="Recent Card Activity">
              <div className="space-y-4">
                {MOCK_TRANSACTIONS.slice(0, 3).map(tx => (
                  <div key={tx.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <Search className="w-4 h-4 text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tx.description}</p>
                        <p className="text-[10px] text-slate-500">{tx.date}</p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-slate-900">-${tx.amount}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  function renderProfile() {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Customer Profile</h1>
            <p className="text-slate-500">Manage your personal information and demographics</p>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors">
            Edit Profile
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 flex flex-col items-center text-center py-10">
            <div className="relative">
              <img 
                src="https://picsum.photos/seed/alex/200/200" 
                alt="Profile" 
                className="w-32 h-32 rounded-3xl border-4 border-white shadow-xl mb-4"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-6 right-0 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Alex Rivera</h3>
            <p className="text-sm text-slate-500">Premium Member since 2021</p>
            <div className="mt-6 w-full px-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase">
                <span>Verification Status</span>
                <span className="text-emerald-600">Verified</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="w-full h-full bg-emerald-500" />
              </div>
            </div>
          </Card>

          <Card className="md:col-span-2" title="Demographics & Identity">
            <div className="grid grid-cols-2 gap-6">
              {[
                { label: "Full Name", value: "Alexandro Rivera" },
                { label: "Email Address", value: "alex.rivera@nexus.bank" },
                { label: "Phone Number", value: "+1 (555) 012-3456" },
                { label: "Date of Birth", value: "May 14, 1992" },
                { label: "Nationality", value: "United States" },
                { label: "Employment", value: "Senior Software Architect" },
                { label: "Residential Status", value: "Resident" },
                { label: "Tax ID", value: "XXX-XX-9876" }
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-4">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-xs text-amber-800 leading-relaxed">
                Your demographics data is protected by FAPI-compliant encryption. Only authorized banking modules can access this information.
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  function renderInvestments() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Investment Portfolio</h1>
            <p className="text-slate-500">Track and grow your wealth with AI-guided strategies</p>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50">
              Portfolio Rebalance
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-2 hover:bg-blue-700 transition-colors">
              <TrendingUp className="w-4 h-4" />
              Trade
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2" title="Performance History">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                  { name: 'Mon', value: 42000 },
                  { name: 'Tue', value: 43500 },
                  { name: 'Wed', value: 41000 },
                  { name: 'Thu', value: 44800 },
                  { name: 'Fri', value: 46200 },
                  { name: 'Sat', value: 45900 },
                  { name: 'Sun', value: 47500 },
                ]}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="value" stroke="#10b981" fillOpacity={1} fill="url(#colorValue)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="space-y-6">
            <Card title="Asset Allocation">
              <div className="h-[200px] w-full flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 border-[12px] border-blue-600 rounded-full" />
                  <div className="absolute inset-0 border-[12px] border-emerald-500 rounded-full clip-path-half rotate-90" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-xs text-slate-400">Total</p>
                    <p className="text-sm font-bold">$47.5k</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full" />
                    <span className="text-slate-600">Stocks</span>
                  </div>
                  <span className="font-bold">65%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                    <span className="text-slate-600">Crypto</span>
                  </div>
                  <span className="font-bold">25%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full" />
                    <span className="text-slate-600">Cash</span>
                  </div>
                  <span className="font-bold">10%</span>
                </div>
              </div>
            </Card>

            <Card title="AI Strategy" className="bg-emerald-900 text-white border-none">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider">Bullish Outlook</span>
                </div>
                <p className="text-xs text-emerald-100 leading-relaxed">
                  "Market indicators suggest a strong recovery in the tech sector. I recommend increasing your exposure to **Cloud Infrastructure** by 5%."
                </p>
                <button className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors">
                  Execute Strategy
                </button>
              </div>
            </Card>
          </div>
        </div>

        <Card title="Top Holdings">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { name: "Apple Inc.", symbol: "AAPL", price: "$182.52", change: "+1.2%", color: "text-emerald-600" },
              { name: "Bitcoin", symbol: "BTC", price: "$64,210", change: "-0.5%", color: "text-rose-600" },
              { name: "NVIDIA", symbol: "NVDA", price: "$875.30", change: "+4.8%", color: "text-emerald-600" },
              { name: "Ethereum", symbol: "ETH", price: "$3,450", change: "+2.1%", color: "text-emerald-600" }
            ].map((stock, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-all cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-slate-400">{stock.symbol}</span>
                  <span className={cn("text-xs font-bold", stock.color)}>{stock.change}</span>
                </div>
                <p className="font-bold text-slate-900">{stock.name}</p>
                <p className="text-lg font-mono mt-1">{stock.price}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }
}
