import React, { useState, useEffect, useMemo } from 'react';
import { getInventory, getFinanceEntries } from '../services/mockApiService';
import type { InventoryItem, FinanceEntry } from '../types';
import { Card } from './common/Card';
import { BookUser, FileText, Landmark, BarChart3, ArrowLeft, Briefcase, FileSignature, BookOpen, Scaling, Layers, Activity, Plus, Pencil, X, Trash2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { useCurrency } from './CurrencyContext';
import { formatCurrency } from './common/formatters';

// --- MOCK DATA FOR NEW COMPONENTS ---
const initialMockChartOfAccounts: Ledger[] = [
    { id: 'coa-1', name: 'Cash in Hand', group: 'Current Assets', type: 'Asset', balance: 12500 },
    { id: 'coa-2', name: 'Bank Account', group: 'Current Assets', type: 'Asset', balance: 85200 },
    { id: 'coa-3', name: 'Accounts Receivable', group: 'Current Assets', type: 'Asset', balance: 42500 },
    { id: 'coa-4', name: 'Tractor', group: 'Fixed Assets', type: 'Asset', balance: 350000 },
    { id: 'coa-5', name: 'Capital Account', group: 'Capital Account', type: 'Liability', balance: 450000 },
    { id: 'coa-6', name: 'AgriSupplies Inc.', group: 'Current Liabilities', type: 'Liability', balance: 2500 },
    { id: 'coa-7', name: 'Seed Purchase', group: 'Direct Expenses', type: 'Expense', balance: 4000 },
    { id: 'coa-8', name: 'Fertilizer Purchase', group: 'Direct Expenses', type: 'Expense', balance: 2500 },
    { id: 'coa-9', name: 'Crop Sale', group: 'Direct Incomes', type: 'Income', balance: 37500 },
    { id: 'coa-10', name: 'Fuel Expenses', group: 'Indirect Expenses', type: 'Expense', balance: 300 },
    { id: 'coa-11', name: 'Labor Payments', group: 'Direct Expenses', type: 'Expense', balance: 1750 },
    { id: 'coa-12', name: 'Government Subsidy', group: 'Indirect Incomes', type: 'Income', balance: 5000 },
];

const mockRatios = {
    currentRatio: 2.5,
    grossProfitMargin: 0.65,
    netProfitMargin: 0.35,
    debtToEquity: 0.1
};

// --- TYPE DEFINITIONS ---
type View = 'main' | 'chartOfAccounts' | 'vouchers' | 'dayBook' | 'banking' | 'balanceSheet' | 'pnl' | 'stockSummary' | 'ratioAnalysis' | 'moreReports';

type Ledger = {
    id: string;
    name: string;
    group: string;
    type: 'Asset' | 'Liability' | 'Income' | 'Expense';
    balance: number;
};

// --- VOUCHER-SPECIFIC TYPES ---
type VoucherEntryLine = {
    id: number;
    drCr: 'Dr' | 'Cr';
    ledgerId: string;
    amount: number;
};
type VoucherType = 'Payment' | 'Receipt' | 'Sales' | 'Purchase' | 'Journal' | 'Contra';


// --- MAIN COMPONENT ---
export const InventoryFinance: React.FC = () => {
    const [view, setView] = useState<View>('main');
    const [chartOfAccounts, setChartOfAccounts] = useState<Ledger[]>(initialMockChartOfAccounts);
    const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false);
    const [editingLedger, setEditingLedger] = useState<Ledger | null>(null);

    const handleOpenLedgerModal = (ledger: Ledger | null) => {
        setEditingLedger(ledger);
        setIsLedgerModalOpen(true);
    };

    const handleCloseLedgerModal = () => {
        setEditingLedger(null);
        setIsLedgerModalOpen(false);
    };

    const handleSaveLedger = (ledgerData: Omit<Ledger, 'id'> | Ledger) => {
        if ('id' in ledgerData) { // Editing
            setChartOfAccounts(prev => prev.map(acc => acc.id === ledgerData.id ? ledgerData : acc));
        } else { // Creating
            const newLedger: Ledger = { ...ledgerData, id: `coa-${Date.now()}`, balance: ledgerData.balance || 0 };
            setChartOfAccounts(prev => [...prev, newLedger]);
        }
        handleCloseLedgerModal();
    };

    const renderView = () => {
        switch(view) {
            case 'chartOfAccounts': return <ChartOfAccountsView accounts={chartOfAccounts} onEdit={handleOpenLedgerModal} onCreate={() => handleOpenLedgerModal(null)} />;
            case 'vouchers': return <VoucherView accounts={chartOfAccounts} setView={setView} />;
            case 'dayBook': return <DayBookView />;
            case 'banking': return <BankingView />;
            case 'balanceSheet': return <BalanceSheetView accounts={chartOfAccounts} />;
            case 'pnl': return <ProfitAndLossView accounts={chartOfAccounts} />;
            case 'stockSummary': return <StockSummaryView />;
            case 'ratioAnalysis': return <RatioAnalysisView />;
            case 'moreReports': return <MoreReportsView />;
            default: return <FinanceDashboard setView={setView} accounts={chartOfAccounts} />;
        }
    };
    
    return (
        <div className="space-y-6">
             <div className="flex items-center">
                {view !== 'main' && view !== 'vouchers' && (
                    <button onClick={() => setView('main')} className="p-2 rounded-full hover:bg-slate-100 mr-2">
                        <ArrowLeft size={20} />
                    </button>
                )}
                { view !== 'vouchers' && <h1 className="text-3xl font-bold text-on-surface">Inventory & Finance</h1> }
            </div>
            <div className="transition-all duration-300">
                {renderView()}
            </div>
            {isLedgerModalOpen && (
                <LedgerModal 
                    ledger={editingLedger}
                    onClose={handleCloseLedgerModal}
                    onSave={handleSaveLedger}
                />
            )}
        </div>
    );
};


// --- DASHBOARD & MENU COMPONENTS ---
const dashboardSections = [
    { 
        title: 'Masters',
        icon: <BookUser className="text-indigo-500" />,
        items: [
            { label: 'Chart of Accounts', view: 'chartOfAccounts' as View, description: 'Create, alter, and manage ledgers.'},
        ]
    },
    { 
        title: 'Transactions',
        icon: <FileSignature className="text-blue-500" />,
        items: [
            { label: 'Vouchers', view: 'vouchers' as View, description: 'Enter daily transactions.'},
            { label: 'Day Book', view: 'dayBook' as View, description: 'View all daily entries.'},
        ]
    },
    { 
        title: 'Utilities',
        icon: <Briefcase className="text-orange-500" />,
        items: [
            { label: 'Banking', view: 'banking' as View, description: 'Manage bank transactions.' },
        ]
    },
    { 
        title: 'Reports',
        icon: <BarChart3 className="text-green-500" />,
        items: [
            { label: 'Balance Sheet', view: 'balanceSheet' as View, description: 'Financial position snapshot.' },
            { label: 'Profit & Loss A/C', view: 'pnl' as View, description: 'View income and expenses.' },
            { label: 'Stock Summary', view: 'stockSummary' as View, description: 'View inventory levels.' },
            { label: 'Ratio Analysis', view: 'ratioAnalysis' as View, description: 'Analyze financial health.' },
            { label: 'Display More Reports', view: 'moreReports' as View, description: 'Access all other reports.' },
        ]
    }
];

const FinancialKPICard: React.FC<{ title: string, value: string, icon: React.ReactElement, colorClass: string }> = ({ title, value, icon, colorClass }) => {
    return (
        <div className={`p-4 rounded-lg flex items-center space-x-3 bg-slate-50 border-l-4 ${colorClass}`}>
            <div className="flex-shrink-0">
                {icon}
            </div>
            <div>
                <p className="text-sm text-slate-500 font-medium">{title}</p>
                <p className="text-xl font-bold text-on-surface">{value}</p>
            </div>
        </div>
    );
};

const FinanceDashboard = ({ setView, accounts }: { setView: (v: View) => void, accounts: Ledger[] }) => {
    const { currency } = useCurrency();
    const summary = useMemo(() => {
        const totalAssets = accounts.filter(a => a.type === 'Asset').reduce((sum, a) => sum + a.balance, 0);
        const totalLiabilities = accounts.filter(a => a.type === 'Liability').reduce((sum, a) => sum + a.balance, 0);
        const totalIncome = accounts.filter(a => a.type === 'Income').reduce((sum, a) => sum + a.balance, 0);
        const totalExpenses = accounts.filter(a => a.type === 'Expense').reduce((sum, a) => sum + a.balance, 0);
        const netProfit = totalIncome - totalExpenses;
        return { totalAssets, totalLiabilities, totalIncome, totalExpenses, netProfit };
    }, [accounts]);
    
    return (
        <div className="space-y-6">
            <Card>
                <h2 className="text-xl font-bold mb-4">Financial Summary</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <FinancialKPICard title="Total Assets" value={formatCurrency(summary.totalAssets, currency.symbol)} icon={<Landmark size={24} className="text-green-600"/>} colorClass="border-green-500" />
                    <FinancialKPICard title="Total Liabilities" value={formatCurrency(summary.totalLiabilities, currency.symbol)} icon={<Briefcase size={24} className="text-orange-600"/>} colorClass="border-orange-500" />
                    <FinancialKPICard title="Total Income" value={formatCurrency(summary.totalIncome, currency.symbol)} icon={<TrendingUp size={24} className="text-blue-600"/>} colorClass="border-blue-500" />
                    <FinancialKPICard title="Total Expenses" value={formatCurrency(summary.totalExpenses, currency.symbol)} icon={<TrendingDown size={24} className="text-red-600"/>} colorClass="border-red-500" />
                    <FinancialKPICard 
                        title="Net Profit/Loss" 
                        value={formatCurrency(summary.netProfit, currency.symbol)} 
                        icon={<DollarSign size={24} className={summary.netProfit >= 0 ? "text-green-600" : "text-red-600"}/>} 
                        colorClass={summary.netProfit >= 0 ? "border-green-500" : "border-red-500"} 
                    />
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dashboardSections.map(section => (
                    <Card key={section.title}>
                        <h2 className="text-xl font-bold flex items-center mb-4 pb-2 border-b">
                            {React.cloneElement(section.icon, { size: 24, className: 'mr-3' })}
                            {section.title}
                        </h2>
                        <div className="space-y-3">
                            {section.items.map(item => (
                                <button key={item.view} onClick={() => setView(item.view)} className="block text-left w-full p-3 rounded-lg hover:bg-slate-100 transition">
                                    <p className="font-semibold text-primary">{item.label}</p>
                                    <p className="text-xs text-slate-500">{item.description}</p>
                                </button>
                            ))}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
};

// --- SUB-VIEW COMPONENTS ---
// FIX: Changed to React.FC to implicitly handle the 'children' prop and fix TypeScript errors.
const SectionWrapper: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; }> = ({ title, icon, children }) => (
    <Card>
        <h2 className="text-xl font-bold flex items-center mb-4">
            {icon}
            {title}
        </h2>
        {children}
    </Card>
);

const ChartOfAccountsView = ({ accounts, onEdit, onCreate }: { accounts: Ledger[], onEdit: (ledger: Ledger) => void, onCreate: () => void }) => {
    return (
        <SectionWrapper title="Chart of Accounts" icon={<BookUser className="mr-3 text-indigo-500" />}>
            <div className="flex justify-end mb-4">
                <button onClick={onCreate} className="flex items-center text-sm px-4 py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition">
                    <Plus size={16} className="mr-1"/> Create Ledger
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-700"><tr>
                        <th className="px-4 py-3">Account Name</th>
                        <th className="px-4 py-3">Group</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3 text-center">Actions</th>
                    </tr></thead>
                    <tbody>
                        {accounts.map(acc => (
                            <tr key={acc.id} className="border-b hover:bg-blue-50">
                                <td className="px-4 py-3 font-medium">{acc.name}</td>
                                <td className="px-4 py-3 text-slate-600">{acc.group}</td>
                                <td className={`px-4 py-3 font-semibold ${acc.type === 'Asset' || acc.type === 'Income' ? 'text-green-600' : 'text-red-600'}`}>{acc.type}</td>
                                <td className="px-4 py-3 text-center">
                                    <button onClick={() => onEdit(acc)} className="p-1 text-slate-500 hover:text-primary rounded-full hover:bg-slate-200 transition" title="Alter Ledger">
                                        <Pencil size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </SectionWrapper>
    )
};

const VoucherView = ({ accounts, setView }: { accounts: Ledger[]; setView: (v: View) => void }) => {
    const { currency } = useCurrency();
    const [activeVoucherType, setActiveVoucherType] = useState<VoucherType>('Payment');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [narration, setNarration] = useState('');
    const [mainAccountId, setMainAccountId] = useState(''); // For payment/receipt/contra
    const [lineItems, setLineItems] = useState([
        { id: Date.now(), drCr: 'Dr' as 'Dr'|'Cr', ledgerId: '', amount: 0 },
    ]);

    useEffect(() => {
        // Reset form when voucher type changes
        setMainAccountId('');
        setNarration('');
        if (activeVoucherType === 'Payment' || activeVoucherType === 'Receipt') {
            setLineItems([{ id: Date.now(), drCr: 'Dr', ledgerId: '', amount: 0 }]);
        } else if (activeVoucherType === 'Journal') {
            setLineItems([
                { id: Date.now(), drCr: 'Dr', ledgerId: '', amount: 0 },
                { id: Date.now() + 1, drCr: 'Cr', ledgerId: '', amount: 0 },
            ]);
        } else {
            setLineItems([]);
            setMainAccountId('');
        }
    }, [activeVoucherType]);

    const handleLineItemChange = (id: number, field: string, value: any) => {
        setLineItems(items => items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const addLineItem = () => {
        const newItem = { id: Date.now(), drCr: 'Dr' as 'Dr'|'Cr', ledgerId: '', amount: 0 };
        if (activeVoucherType === 'Journal') {
            const drTotal = lineItems.filter(i => i.drCr === 'Dr').reduce((sum, i) => sum + (i.amount || 0), 0);
            const crTotal = lineItems.filter(i => i.drCr === 'Cr').reduce((sum, i) => sum + (i.amount || 0), 0);
            newItem.drCr = drTotal > crTotal ? 'Cr' : 'Dr';
        }
        setLineItems(items => [...items, newItem]);
    };

    const removeLineItem = (id: number) => {
        const minRows = activeVoucherType === 'Journal' ? 2 : 1;
        if (lineItems.length > minRows) {
            setLineItems(items => items.filter(item => item.id !== id));
        }
    };
    
    const voucherTypes: { name: VoucherType; key: string; }[] = [
        { name: 'Payment', key: 'F5' }, { name: 'Receipt', key: 'F6' }, { name: 'Contra', key: 'F4' },
        { name: 'Journal', key: 'F7' }, { name: 'Sales', key: 'F8' }, { name: 'Purchase', key: 'F9' },
    ];
    
    const { drTotal, crTotal } = useMemo(() => {
        let dr = 0, cr = 0;
        if (activeVoucherType === 'Payment') {
            cr = lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);
            dr = cr;
        } else if (activeVoucherType === 'Receipt') {
            dr = lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);
            cr = dr;
        } else if (activeVoucherType === 'Journal') {
            lineItems.forEach(item => {
                if (item.drCr === 'Dr') dr += (item.amount || 0);
                else cr += (item.amount || 0);
            });
        }
        return { drTotal: dr, crTotal: cr };
    }, [lineItems, activeVoucherType]);

    const renderVoucherForm = () => {
        const isSimpleVoucher = activeVoucherType === 'Payment' || activeVoucherType === 'Receipt';
        const isJournal = activeVoucherType === 'Journal';
        const isComplexVoucher = activeVoucherType === 'Sales' || activeVoucherType === 'Purchase' || activeVoucherType === 'Contra';

        if (isComplexVoucher) {
            return <div className="text-center p-8 text-slate-500">This voucher entry form will be implemented here.</div>;
        }

        return (
            <form>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Voucher No.</label>
                        <input type="text" readOnly value="Auto" className="mt-1 w-full p-2 border rounded-md bg-slate-100" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 w-full p-2 border rounded-md bg-white"/>
                    </div>
                </div>
                
                {isSimpleVoucher && (
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700">Account</label>
                        <select value={mainAccountId} onChange={e => setMainAccountId(e.target.value)} className="mt-1 w-full p-2 border rounded-md bg-white">
                            <option value="">-- Select Cash/Bank Account --</option>
                            {accounts.filter(a => a.group === 'Current Assets' || a.group === 'Bank Account').map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                        </select>
                    </div>
                )}
                
                <h3 className="text-lg font-semibold mb-2">Particulars</h3>
                <div className="overflow-x-auto -mx-6 px-6">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-100">
                            <tr>
                                {isJournal && <th className="p-2 text-left font-semibold text-slate-600">Dr/Cr</th>}
                                <th className="p-2 text-left font-semibold text-slate-600">Account Name</th>
                                <th className="p-2 text-right font-semibold text-slate-600">{isJournal ? 'Debit' : 'Amount'}</th>
                                {isJournal && <th className="p-2 text-right font-semibold text-slate-600">Credit</th>}
                                <th className="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {lineItems.map(item => (
                                <tr key={item.id} className="border-b">
                                    {isJournal && (
                                        <td className="p-1"><select value={item.drCr} onChange={e => handleLineItemChange(item.id, 'drCr', e.target.value)} className="w-full p-2 border-0 rounded-md bg-white focus:ring-1 focus:ring-primary"><option>Dr</option><option>Cr</option></select></td>
                                    )}
                                    <td className="p-1">
                                        <select value={item.ledgerId} onChange={e => handleLineItemChange(item.id, 'ledgerId', e.target.value)} className="w-full p-2 border-0 rounded-md bg-white focus:ring-1 focus:ring-primary">
                                            <option value="">-- Select Ledger --</option>
                                            {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="p-1">
                                        <input type="number" step="0.01" value={item.amount || ''} disabled={isJournal && item.drCr === 'Cr'} onChange={e => handleLineItemChange(item.id, 'amount', parseFloat(e.target.value))} className="w-full p-2 text-right border-0 rounded-md bg-white focus:ring-1 focus:ring-primary disabled:bg-slate-100" />
                                    </td>
                                    {isJournal && (
                                        <td className="p-1"><input type="number" step="0.01" value={item.amount || ''} disabled={item.drCr === 'Dr'} onChange={e => handleLineItemChange(item.id, 'amount', parseFloat(e.target.value))} className="w-full p-2 text-right border-0 rounded-md bg-white focus:ring-1 focus:ring-primary disabled:bg-slate-100" /></td>
                                    )}
                                    <td className="p-1 text-center"><button type="button" onClick={() => removeLineItem(item.id)} className="p-1 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={14}/></button></td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan={1}><button type="button" onClick={addLineItem} className="text-sm text-primary font-semibold py-2 px-1 hover:underline">+ Add Row</button></td>
                                <td className="p-2 text-right font-bold border-t-2">{isJournal ? 'Total' : ''}</td>
                                <td className="p-2 text-right font-bold border-t-2">{formatCurrency(drTotal, currency.symbol)}</td>
                                {isJournal && <td className="p-2 text-right font-bold border-t-2">{formatCurrency(crTotal, currency.symbol)}</td>}
                                <td></td>
                            </tr>
                            {isJournal && drTotal !== crTotal && (
                                <tr><td colSpan={5} className="text-right text-red-600 text-xs font-semibold pr-2">Totals do not match! Difference: {formatCurrency(Math.abs(drTotal - crTotal), currency.symbol)}</td></tr>
                            )}
                        </tfoot>
                    </table>
                </div>

                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700">Narration</label>
                    <textarea value={narration} onChange={e => setNarration(e.target.value)} rows={2} className="mt-1 w-full p-2 border rounded-md bg-white"></textarea>
                </div>
            </form>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <button onClick={() => setView('main')} className="p-2 rounded-full hover:bg-slate-100 mr-2">
                    <ArrowLeft size={20} />
                </button>
                <h1 className="text-3xl font-bold text-on-surface">Voucher Entry</h1>
            </div>
            <Card>
                <div className="border-b">
                    <nav className="-mb-px flex space-x-4 overflow-x-auto">
                        {voucherTypes.map(vt => (
                            <button key={vt.name} onClick={() => setActiveVoucherType(vt.name)} className={`py-3 px-2 whitespace-nowrap text-sm font-medium border-b-2 ${activeVoucherType === vt.name ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                                {vt.name} <span className="text-xs text-slate-400">({vt.key})</span>
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="mt-6 px-2">
                    {renderVoucherForm()}
                </div>
                <div className="mt-6 flex justify-end space-x-3 pt-4 border-t">
                    <button onClick={() => setView('main')} className="px-4 py-2 rounded-lg font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300">Cancel</button>
                    <button type="submit" className="px-4 py-2 rounded-lg font-bold bg-primary text-white hover:bg-primary-dark">Save Voucher</button>
                </div>
            </Card>
        </div>
    );
};

const DayBookView = () => {
    const [finance, setFinance] = useState<FinanceEntry[]>([]);
    const { currency } = useCurrency();
    useEffect(() => { getFinanceEntries().then(setFinance); }, []);
    return (
         <SectionWrapper title="Day Book" icon={<BookOpen className="mr-3 text-blue-500" />}>
            <div className="mb-4"><input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="p-2 border rounded-lg border-slate-300"/></div>
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-700"><tr>
                        <th className="px-4 py-3">Particulars</th>
                        <th className="px-4 py-3">Voucher Type</th>
                        <th className="px-4 py-3 text-right">Debit</th>
                        <th className="px-4 py-3 text-right">Credit</th>
                    </tr></thead>
                    <tbody>
                        {finance.map(entry => (
                            <tr key={entry.id} className="border-b hover:bg-blue-50">
                                <td className="px-4 py-3 font-medium">{entry.category}</td>
                                <td className="px-4 py-3">{entry.type === 'Expense' ? 'Payment' : 'Receipt'}</td>
                                <td className="px-4 py-3 text-right">{entry.type === 'Expense' ? formatCurrency(entry.amount, currency.symbol) : '-'}</td>
                                <td className="px-4 py-3 text-right">{entry.type === 'Income' ? formatCurrency(entry.amount, currency.symbol) : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </SectionWrapper>
    )
};

const BankingView = () => <SectionWrapper title="Banking" icon={<Landmark className="mr-3 text-orange-500" />}><p className="text-slate-500">Banking features like reconciliation, deposit slips, and cheque printing will be available here.</p></SectionWrapper>;

const BalanceSheetView = ({ accounts }: { accounts: Ledger[] }) => {
    const { currency } = useCurrency();
    const assets = accounts.filter(a => a.type === 'Asset');
    const liabilities = accounts.filter(a => a.type === 'Liability');
    const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);

    return (
        <SectionWrapper title="Balance Sheet" icon={<Scaling className="mr-3 text-green-500" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ReportTable title="Liabilities" items={liabilities} total={totalLiabilities} currencySymbol={currency.symbol} />
                <ReportTable title="Assets" items={assets} total={totalAssets} currencySymbol={currency.symbol} />
            </div>
        </SectionWrapper>
    );
};
const ProfitAndLossView = ({ accounts }: { accounts: Ledger[] }) => {
    const { currency } = useCurrency();
    const expenses = accounts.filter(a => a.type === 'Expense');
    const incomes = accounts.filter(a => a.type === 'Income');
    const totalExpenses = expenses.reduce((sum, a) => sum + a.balance, 0);
    const totalIncomes = incomes.reduce((sum, l) => sum + l.balance, 0);
    const netProfit = totalIncomes - totalExpenses;
    
    const pnlItems = {
        expenses: [...expenses],
        incomes: [...incomes],
    }

    if (netProfit > 0) {
        pnlItems.expenses.push({ id: 'pnl-np', name: 'Net Profit', group: '', type: 'Expense', balance: netProfit });
    } else if (netProfit < 0) {
        pnlItems.incomes.push({ id: 'pnl-nl', name: 'Net Loss', group: '', type: 'Income', balance: -netProfit });
    }

    return (
        <SectionWrapper title="Profit & Loss Account" icon={<FileText className="mr-3 text-green-500" />}>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ReportTable title="Expenses" items={pnlItems.expenses} total={totalExpenses + (netProfit > 0 ? netProfit : 0)} currencySymbol={currency.symbol} />
                <ReportTable title="Incomes" items={pnlItems.incomes} total={totalIncomes + (netProfit < 0 ? -netProfit : 0)} currencySymbol={currency.symbol} />
            </div>
        </SectionWrapper>
    );
};
const StockSummaryView = () => {
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const { currency } = useCurrency();
    useEffect(() => { getInventory().then(setInventory); }, []);
    
    return (
        <SectionWrapper title="Stock Summary" icon={<Layers className="mr-3 text-green-500" />}>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-100 text-xs uppercase text-slate-700"><tr>
                        <th className="px-4 py-3">Item Name</th>
                        <th className="px-4 py-3 text-right">Quantity</th>
                        <th className="px-4 py-3 text-right">Unit Cost</th>
                        <th className="px-4 py-3 text-right">Stock Value</th>
                    </tr></thead>
                    <tbody>
                        {inventory.map(item => (
                            <tr key={item.id} className="border-b hover:bg-blue-50">
                                <td className="px-4 py-3 font-medium">{item.name}</td>
                                <td className="px-4 py-3 text-right">{item.quantity.toLocaleString()} {item.unit}</td>
                                <td className="px-4 py-3 text-right">{formatCurrency(item.unitCost, currency.symbol)}</td>
                                <td className="px-4 py-3 text-right font-semibold">{formatCurrency(item.unitCost * item.quantity, currency.symbol)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </SectionWrapper>
    );
};
const RatioAnalysisView = () => (
     <SectionWrapper title="Ratio Analysis" icon={<Activity className="mr-3 text-green-500" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <RatioCard title="Current Ratio" value={mockRatios.currentRatio.toFixed(2)} interpretation="Healthy liquidity." />
            <RatioCard title="Gross Profit Margin" value={`${(mockRatios.grossProfitMargin * 100).toFixed(1)}%`} interpretation="Strong profitability on sales." />
            <RatioCard title="Net Profit Margin" value={`${(mockRatios.netProfitMargin * 100).toFixed(1)}%`} interpretation="Good overall efficiency." />
            <RatioCard title="Debt-to-Equity" value={mockRatios.debtToEquity.toFixed(2)} interpretation="Low leverage, financially stable." />
        </div>
    </SectionWrapper>
);

const MoreReportsView = () => (
    <SectionWrapper title="More Reports" icon={<BarChart3 className="mr-3 text-green-500" />}>
        <p className="text-slate-500">More reports like Trial Balance, Cash Flow Statements, and Accounts Receivable/Payable will be available here.</p>
    </SectionWrapper>
);

// --- HELPER & MODAL COMPONENTS ---

const LedgerModal = ({ ledger, onClose, onSave }: { ledger: Ledger | null, onClose: () => void, onSave: (data: Omit<Ledger, 'id'> | Ledger) => void }) => {
    const isEditing = !!ledger;
    const [formData, setFormData] = useState({
        name: ledger?.name || '',
        group: ledger?.group || '',
        type: ledger?.type || 'Expense',
        balance: ledger?.balance || 0,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const isNumber = e.target.getAttribute('type') === 'number';
        setFormData(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || 0 : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            onSave({ ...ledger, ...formData });
        } else {
            onSave(formData);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-2xl shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
                    <h2 className="text-xl font-bold">{isEditing ? 'Alter Ledger' : 'Create New Ledger'}</h2>
                    <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-800"><X size={24} /></button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Ledger Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full p-2 border rounded-lg border-slate-300" required />
                    </div>
                    <div>
                        <label htmlFor="group" className="block text-sm font-medium text-gray-700">Group</label>
                        <input type="text" name="group" id="group" value={formData.group} onChange={handleChange} className="mt-1 block w-full p-2 border rounded-lg border-slate-300" required placeholder="e.g., Current Assets, Direct Expenses"/>
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700">Account Type</label>
                        <select name="type" id="type" value={formData.type} onChange={handleChange} className="mt-1 block w-full p-2 border rounded-lg bg-white border-slate-300">
                            <option value="Asset">Asset</option>
                            <option value="Liability">Liability</option>
                            <option value="Income">Income</option>
                            <option value="Expense">Expense</option>
                        </select>
                    </div>
                     { !isEditing && (
                        <div>
                            <label htmlFor="balance" className="block text-sm font-medium text-gray-700">Opening Balance</label>
                            <input type="number" name="balance" id="balance" value={formData.balance} onChange={handleChange} className="mt-1 block w-full p-2 border rounded-lg border-slate-300" />
                        </div>
                    )}
                </div>
                <div className="mt-6 flex justify-end space-x-3 pt-4 border-t border-slate-200">
                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg font-semibold bg-slate-200 text-slate-700 hover:bg-slate-300">Cancel</button>
                    <button type="submit" className="px-4 py-2 rounded-lg font-bold bg-primary text-white hover:bg-primary-dark">
                        {isEditing ? 'Save Changes' : 'Create Ledger'}
                    </button>
                </div>
            </form>
        </div>
    )
};


const ReportTable = ({ title, items, total, currencySymbol }: { title: string; items: { name: string, balance: number }[]; total: number; currencySymbol: string }) => (
    <div className="border rounded-lg overflow-hidden">
        <h3 className="text-lg font-bold bg-slate-100 p-3">{title}</h3>
        <table className="w-full text-sm">
            <tbody>
                {items.map(item => (
                    <tr key={item.name} className="border-t">
                        <td className="p-2">{item.name}</td>
                        <td className="p-2 text-right">{formatCurrency(item.balance, currencySymbol)}</td>
                    </tr>
                ))}
            </tbody>
            <tfoot className="bg-slate-100 font-bold">
                <tr className="border-t-2 border-slate-300">
                    <td className="p-2">Total</td>
                    <td className="p-2 text-right">{formatCurrency(total, currencySymbol)}</td>
                </tr>
            </tfoot>
        </table>
    </div>
);

const RatioCard = ({ title, value, interpretation }: { title: string, value: string, interpretation: string }) => (
    <div className="bg-slate-50 p-4 rounded-lg">
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-3xl font-bold text-primary">{value}</p>
        <p className="text-xs text-slate-400 mt-1">{interpretation}</p>
    </div>
);