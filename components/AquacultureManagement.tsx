import React, { useState, useEffect, useMemo } from 'react';
import { 
    getFishPonds, 
    getFishBatches, 
    getAquacultureTransactions, 
    addAquacultureTransaction,
    addFishPond,
    updateFishPond,
    getFeedingRecordsByPondId,
    addFeedingRecordAqua,
    updateFeedingRecordAqua,
    deleteFeedingRecordAqua
} from '../services/mockApiService';
import type { FishPond, FishBatch, AquacultureTransaction, PaymentMethod, FeedingRecordAqua } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { Fish, Plus, Thermometer, Droplets, Wind, AlertTriangle, ShoppingCart, ArrowUpDown, X, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useCurrency } from './CurrencyContext';
import { formatCurrency } from './common/formatters';

type Tab = 'ponds' | 'transactions';
const paymentMethods: PaymentMethod[] = ['Cash', 'E-Banking', 'Online', 'Card', 'UPI', 'Other'];

type SortConfig<T> = {
  key: keyof T;
  direction: 'ascending' | 'descending';
} | null;

const useSortableData = <T extends object>(items: T[], config: SortConfig<T> = null) => {
    const [sortConfig, setSortConfig] = useState(config);
    const sortedItems = useMemo(() => {
        let sortableItems = [...items];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [items, sortConfig]);
    const requestSort = (key: keyof T) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };
    return { items: sortedItems, requestSort, sortConfig };
};

const getSortIcon = <T,>(key: keyof T, config: SortConfig<T>) => {
    if (!config || config.key !== key) return <ArrowUpDown size={14} className="opacity-30" />;
    return config.direction === 'ascending' ? '▲' : '▼';
};

export const AquacultureManagement: React.FC = () => {
    const [ponds, setPonds] = useState<FishPond[]>([]);
    const [batches, setBatches] = useState<FishBatch[]>([]);
    const [transactions, setTransactions] = useState<AquacultureTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('ponds');
    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
    const [isPondModalOpen, setIsPondModalOpen] = useState(false);

    const fetchData = () => {
        setLoading(true);
        Promise.all([getFishPonds(), getFishBatches(), getAquacultureTransactions()]).then(([pondData, batchData, transactionData]) => {
            setPonds(pondData);
            setBatches(batchData);
            setTransactions(transactionData);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const { items: sortedTransactions, requestSort, sortConfig } = useSortableData(transactions, { key: 'date', direction: 'descending' });

    const handleSaveTransaction = async (data: Omit<AquacultureTransaction, 'id'>) => {
        await addAquacultureTransaction(data);
        fetchData();
        setIsTransactionModalOpen(false);
    };

    const handleSavePond = async (data: FishPond | Omit<FishPond, 'id'|'farmId'>) => {
        if ('id' in data) {
            await updateFishPond(data);
        } else {
            await addFishPond({ ...data, farmId: 'farm-1' });
        }
        fetchData();
        setIsPondModalOpen(false);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }

    const tabItems: {id: Tab, label: string, icon: React.ReactNode}[] = [
        { id: 'ponds', label: 'Ponds', icon: <Fish size={16} /> },
        { id: 'transactions', label: 'Transactions', icon: <ShoppingCart size={16} /> },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-on-surface">Aquaculture Management</h1>
             <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    {tabItems.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                                activeTab === tab.id
                                ? 'border-primary text-primary'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                           {tab.icon} <span>{tab.label}</span>
                        </button>
                    ))}
                </nav>
            </div>
            
            {activeTab === 'ponds' && <PondsView ponds={ponds} batches={batches} onUpdate={fetchData} onAddPond={() => setIsPondModalOpen(true)} />}
            {activeTab === 'transactions' && <TransactionsView items={sortedTransactions} requestSort={requestSort} sortConfig={sortConfig} onAdd={() => setIsTransactionModalOpen(true)} />}

            {isTransactionModalOpen && <AquacultureTransactionModal ponds={ponds} onClose={() => setIsTransactionModalOpen(false)} onSave={handleSaveTransaction} />}
            {isPondModalOpen && <PondModal pond={null} onClose={() => setIsPondModalOpen(false)} onSave={handleSavePond} />}
        </div>
    );
};

const PondsView = ({ ponds, batches, onUpdate, onAddPond }: { ponds: FishPond[], batches: FishBatch[], onUpdate: () => void, onAddPond: () => void }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-end space-x-2">
            <button onClick={onAddPond} className="flex items-center justify-center px-4 py-2 bg-primary text-white font-bold rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-2" />Add Pond</button>
        </div>
        {ponds.map(pond => (
            <PondCard key={pond.id} pond={pond} batches={batches.filter(b => b.pondId === pond.id)} onUpdate={onUpdate} />
        ))}
    </div>
);

// FIX: Changed component to React.FC to correctly handle the special 'key' prop.
const PondCard: React.FC<{ pond: FishPond; batches: FishBatch[]; onUpdate: () => void; }> = ({ pond, batches, onUpdate }) => {
    const [isPondEditModalOpen, setIsPondEditModalOpen] = useState(false);
    const [isFeedLogModalOpen, setIsFeedLogModalOpen] = useState(false);
    const [editingFeedRecord, setEditingFeedRecord] = useState<FeedingRecordAqua | null>(null);
    const [deletingFeedRecordId, setDeletingFeedRecordId] = useState<string | null>(null);

    const [isHistoryVisible, setIsHistoryVisible] = useState(false);
    const [history, setHistory] = useState<FeedingRecordAqua[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const hasAlert = pond.ph < 6.5 || pond.ph > 8.5 || pond.dissolvedOxygen < 5;

    const handleSavePond = async (data: FishPond) => {
        await updateFishPond(data);
        onUpdate();
        setIsPondEditModalOpen(false);
    };

    const toggleHistory = async () => {
        const newVisibility = !isHistoryVisible;
        setIsHistoryVisible(newVisibility);
        if (newVisibility) {
            setHistoryLoading(true);
            const records = await getFeedingRecordsByPondId(pond.id);
            setHistory(records);
            setHistoryLoading(false);
        }
    };
    
    const refreshHistory = async () => {
        setHistoryLoading(true);
        const records = await getFeedingRecordsByPondId(pond.id);
        setHistory(records);
        setHistoryLoading(false);
        if (!isHistoryVisible) {
            setIsHistoryVisible(true);
        }
    };

    const handleSaveFeedRecord = async (recordData: Omit<FeedingRecordAqua, 'id' | 'pondId'> | FeedingRecordAqua) => {
        if ('id' in recordData) {
            await updateFeedingRecordAqua(recordData);
        } else {
            await addFeedingRecordAqua({ ...recordData, pondId: pond.id });
        }
        setIsFeedLogModalOpen(false);
        setEditingFeedRecord(null);
        await refreshHistory();
    };

    const handleDeleteRecord = async () => {
        if (deletingFeedRecordId) {
            await deleteFeedingRecordAqua(deletingFeedRecordId);
            setDeletingFeedRecordId(null);
            await refreshHistory();
        }
    };

    return (
        <>
            <Card className={`transition-all ${hasAlert ? 'border-2 border-red-400' : ''}`}>
                <h2 className="text-xl font-semibold mb-4">{pond.name} <span className="text-sm font-normal text-slate-500">({pond.dimensions})</span></h2>
                {hasAlert && (<div className="flex items-center text-sm text-red-600 bg-red-100 p-2 rounded-md mb-4"><AlertTriangle size={16} className="mr-2"/><span>Water quality parameters are outside optimal range!</span></div>)}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                   <WaterQualityParam icon={<Thermometer size={20}/>} value={pond.waterTemperature} unit="°C" label="Temperature" />
                   <WaterQualityParam icon={<Droplets size={20}/>} value={pond.ph} unit="pH" label="Acidity" />
                   <WaterQualityParam icon={<Wind size={20}/>} value={pond.dissolvedOxygen} unit="mg/L" label="Dissolved O₂" />
                </div>
                <div className="border-t pt-4">
                    <h3 className="font-semibold mb-2">Current Batches</h3>
                    <div className="space-y-2">
                        {batches.length > 0 ? batches.map(batch => (
                            <div key={batch.id} className="p-3 bg-slate-50 rounded-lg flex justify-between items-center">
                                <div><p className="font-bold">{batch.species}</p><p className="text-xs text-slate-500">Stocked: {batch.stockDate}</p></div>
                                <div><p className="font-bold">{batch.quantity.toLocaleString()} fish</p><p className="text-xs text-slate-500">Avg. Weight: {batch.averageWeight}g</p></div>
                            </div>
                        )) : <p className="text-sm text-slate-500">No batches in this pond.</p>}
                    </div>
                </div>

                <div className="flex items-center justify-end space-x-2 mt-4 border-t pt-4">
                    <button onClick={() => setIsPondEditModalOpen(true)} className="flex items-center text-sm px-3 py-1.5 bg-slate-100 text-slate-700 font-semibold rounded-md hover:bg-slate-200 transition"><Edit size={14} className="mr-1"/> Edit Pond</button>
                    <button onClick={() => setIsFeedLogModalOpen(true)} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/>Log Feeding</button>
                </div>

                <div className="mt-4 border-t pt-4">
                    <button onClick={toggleHistory} className="w-full flex justify-between items-center font-semibold text-slate-700">
                        <span>Feeding History</span>
                        {isHistoryVisible ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    {isHistoryVisible && (
                        <div className="mt-2 space-y-2">
                            {historyLoading ? <Spinner /> : history.length > 0 ? history.map(record => (
                                <div key={record.id} className="p-2 bg-slate-100 rounded-md flex justify-between items-center">
                                    <div>
                                        <p className="text-sm font-medium">{record.date}: {record.feedType}</p>
                                        <p className="text-xs text-slate-500">{record.quantity} kg</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => setEditingFeedRecord(record)} className="p-1 text-slate-500 hover:text-primary rounded-full" aria-label="Edit record"><Edit size={14}/></button>
                                        <button onClick={() => setDeletingFeedRecordId(record.id)} className="p-1 text-slate-500 hover:text-red-500 rounded-full" aria-label="Delete record"><Trash2 size={14}/></button>
                                    </div>
                                </div>
                            )) : <p className="text-sm text-center text-slate-500 py-4">No feeding records found.</p>}
                        </div>
                    )}
                </div>
            </Card>

            {isPondEditModalOpen && <PondModal pond={pond} onClose={() => setIsPondEditModalOpen(false)} onSave={handleSavePond} />}
            {isFeedLogModalOpen && <FeedRecordModal record={null} onClose={() => setIsFeedLogModalOpen(false)} onSave={handleSaveFeedRecord} />}
            {editingFeedRecord && <FeedRecordModal record={editingFeedRecord} onClose={() => setEditingFeedRecord(null)} onSave={handleSaveFeedRecord} />}
            {deletingFeedRecordId && <ConfirmationModal 
                onClose={() => setDeletingFeedRecordId(null)}
                onConfirm={handleDeleteRecord}
                title="Delete Feeding Record"
                message="Are you sure you want to delete this feeding record? This action cannot be undone."
            />}
        </>
    );
};


const WaterQualityParam = ({ icon, value, unit, label }: { icon: React.ReactNode, value: number, unit: string, label: string }) => (
    <div className="flex items-center space-x-3 p-2">
        <div className="text-primary">{icon}</div>
        <div>
            <p className="font-bold text-lg">{value} <span className="text-sm font-normal text-slate-500">{unit}</span></p>
            <p className="text-xs text-slate-500">{label}</p>
        </div>
    </div>
);

const TransactionsView = ({ items, requestSort, sortConfig, onAdd }: { items: AquacultureTransaction[], requestSort: (k: keyof AquacultureTransaction) => void, sortConfig: SortConfig<AquacultureTransaction>, onAdd: () => void }) => {
    const { currency } = useCurrency();
    return (
    <Card>
        <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Aquaculture Transactions</h2><button onClick={onAdd} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/> Add Transaction</button></div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-700"><tr>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('date')}>Date {getSortIcon('date', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('type')}>Type {getSortIcon('type', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Species</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('quantity')}>Quantity {getSortIcon('quantity', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('totalAmount')}>Amount {getSortIcon('totalAmount', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Party</th>
            </tr></thead>
            <tbody>{items.map(item => (
                <tr key={item.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3">{new Date(item.date).toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${item.type === 'Purchase' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{item.type}</span></td>
                    <td className="px-4 py-3 font-medium">{item.species}</td>
                    <td className="px-4 py-3">{item.quantity.toLocaleString()}</td>
                    <td className={`px-4 py-3 font-semibold ${item.type === 'Purchase' ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(item.totalAmount, currency.symbol)}</td>
                    <td className="px-4 py-3">{item.party.name}</td>
                </tr>
            ))}</tbody>
        </table></div>
    </Card>
)};

const PondModal = ({ pond, onClose, onSave }: { pond: FishPond | null, onClose: () => void, onSave: (data: any) => void }) => {
    const isEditing = !!pond;
    const [formData, setFormData] = useState({
        name: pond?.name || '',
        dimensions: pond?.dimensions || '',
        waterTemperature: pond?.waterTemperature || 25,
        ph: pond?.ph || 7.0,
        dissolvedOxygen: pond?.dissolvedOxygen || 6.0
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(isEditing ? { ...pond, ...formData } : formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Pond' : 'Add New Pond'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <input name="name" placeholder="Pond Name" value={formData.name} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                    <input name="dimensions" placeholder="Dimensions (e.g. 50m x 25m x 2m)" value={formData.dimensions} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                    <div className="grid grid-cols-3 gap-4">
                        <div><label className="text-xs">Temp (°C)</label><input name="waterTemperature" type="number" step="0.1" value={formData.waterTemperature} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">pH</label><input name="ph" type="number" step="0.1" value={formData.ph} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">D.O. (mg/L)</label><input name="dissolvedOxygen" type="number" step="0.1" value={formData.dissolvedOxygen} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Add Pond'}</button></div>
            </form>
        </div>
    );
};

const FeedRecordModal = ({ record, onClose, onSave }: { record: FeedingRecordAqua | null, onClose: () => void, onSave: (data: any) => void }) => {
    const isEditing = !!record;
    const [formData, setFormData] = useState({
        date: record?.date || new Date().toISOString().split('T')[0],
        feedType: record?.feedType || '',
        quantity: record?.quantity || 0,
    });
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({...prev, [name]: type === 'number' ? parseFloat(value) : value}));
    };
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(isEditing ? { ...record, ...formData } : formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Feeding Record' : 'Log New Feeding'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <div><label className="text-xs">Date</label><input name="date" type="date" value={formData.date} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                    <input name="feedType" placeholder="Feed Type" value={formData.feedType} onChange={handleChange} required className="w-full p-2 border rounded-md" />
                    <div><label className="text-xs">Quantity (kg)</label><input name="quantity" type="number" step="0.1" value={formData.quantity} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Add Record'}</button></div>
            </form>
        </div>
    );
};

const ConfirmationModal = ({ onClose, onConfirm, title, message }: { onClose: () => void, onConfirm: () => void, title: string, message: string }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
        <div className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-lg">{title}</h3>
            <p className="text-sm text-slate-600 mt-2">{message}</p>
            <div className="mt-6 flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200 font-semibold text-slate-700 hover:bg-slate-300">Cancel</button>
                <button onClick={onConfirm} className="px-4 py-2 rounded-md bg-red-600 font-semibold text-white hover:bg-red-700">Confirm Delete</button>
            </div>
        </div>
    </div>
);

const AquacultureTransactionModal: React.FC<{ponds: FishPond[], onClose: () => void, onSave: (data: Omit<AquacultureTransaction, 'id'>) => void}> = ({ponds, onClose, onSave}) => {
    const { currency } = useCurrency();
    const [formData, setFormData] = useState({
        type: 'Sale' as 'Sale'|'Purchase',
        date: new Date().toISOString().slice(0, 16),
        pondId: '',
        species: 'Tilapia' as FishBatch['species'],
        quantity: 0,
        averageWeight: 0,
        party: { name: '' },
        totalAmount: 0,
        paymentMethod: 'Cash' as PaymentMethod,
        notes: '',
    });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'partyName') {
            setFormData(prev => ({...prev, party: { name: value }}));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">Log Aquaculture Transaction</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <select name="type" value={formData.type} onChange={handleChange} className="p-2 border rounded-md bg-white"><option>Sale</option><option>Purchase</option></select>
                        <input name="date" type="datetime-local" value={formData.date} onChange={handleChange} required className="p-2 border rounded-md" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Pond</label>
                        <select name="pondId" value={formData.pondId} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md bg-white">
                            <option value="">-- Select Pond --</option>
                            {ponds.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div><label className="text-xs">Species</label><select name="species" value={formData.species} onChange={handleChange} className="w-full p-2 border rounded-md bg-white"><option>Tilapia</option><option>Catfish</option><option>Trout</option></select></div>
                        <div><label className="text-xs">Quantity</label><input name="quantity" type="number" value={formData.quantity} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">Avg. Weight (g)</label><input name="averageWeight" type="number" value={formData.averageWeight} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                    </div>
                     <div>
                        <label className="text-sm font-medium">Party (Buyer/Seller Name)</label>
                        <input name="partyName" value={formData.party.name} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs">Total Amount ({currency.symbol})</label><input name="totalAmount" type="number" value={formData.totalAmount} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">Payment Method</label><select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="w-full p-2 border rounded-md bg-white">{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">Save Transaction</button></div>
            </form>
        </div>
    );
};