import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getAnimals, getMaternityRecords, addAnimal, updateAnimal, addMaternityRecord, updateMaternityRecord, getLivestockTransactions, addLivestockTransaction, getZonesByFarmId } from '../services/mockApiService';
import { analyzeLivestockImage, streamChatResponse } from '../services/geminiService';
import type { Animal, MaternityRecord, LivestockTransaction, PaymentMethod, LivestockHealthAnalysis, ChatMessage, Zone } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { Plus, X, Beef, HeartPulse, ArrowUpDown, Pencil, ShoppingCart, Home, Bot, PawPrint, AlertTriangle, SendHorizontal, Paperclip, User as UserIcon, DollarSign } from 'lucide-react';
// FIX: Corrected import path for useCurrency from './common/CurrencyContext' to './CurrencyContext'.
import { useCurrency } from './CurrencyContext';
import { formatCurrency } from './common/formatters';
import { Link } from 'react-router-dom';

type Tab = 'home' | 'roster' | 'departments' | 'maternity' | 'transactions' | 'aiDoctor';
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
                const valA = a[sortConfig.key];
                const valB = b[sortConfig.key];
                if (valA < valB) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (valA > valB) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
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
    if (!config || config.key !== key) {
        return <ArrowUpDown size={14} className="opacity-30" />;
    }
    return config.direction === 'ascending' ? '▲' : '▼';
};


export const StockManagement: React.FC = () => {
    const [animals, setAnimals] = useState<Animal[]>([]);
    const [maternityRecords, setMaternityRecords] = useState<MaternityRecord[]>([]);
    const [transactions, setTransactions] = useState<LivestockTransaction[]>([]);
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('home');
    
    const [isAnimalModalOpen, setIsAnimalModalOpen] = useState(false);
    const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
    
    const [isMaternityModalOpen, setIsMaternityModalOpen] = useState(false);
    const [editingMaternity, setEditingMaternity] = useState<MaternityRecord | null>(null);

    const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);

    const fetchData = () => {
        setLoading(true);
        Promise.all([
            getAnimals(), 
            getMaternityRecords(), 
            getLivestockTransactions(),
            getZonesByFarmId('farm-1')
        ]).then(([animalData, maternityData, transactionData, zoneData]) => {
            setAnimals(animalData);
            setMaternityRecords(maternityData);
            setTransactions(transactionData);
            setZones(zoneData);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchData();
    }, []);

    const { items: sortedAnimals, requestSort: requestAnimalSort, sortConfig: animalSortConfig } = useSortableData(animals, {key: 'tagId', direction: 'ascending'});
    const { items: sortedMaternity, requestSort: requestMaternitySort, sortConfig: maternitySortConfig } = useSortableData(maternityRecords, {key: 'expectedDueDate', direction: 'ascending'});
    const { items: sortedTransactions, requestSort: requestTransactionSort, sortConfig: transactionSortConfig } = useSortableData(transactions, {key: 'date', direction: 'descending'});


    const handleSaveAnimal = async (data: Animal | Omit<Animal, 'id' | 'farmId'>) => {
        if ('id' in data) {
            await updateAnimal(data);
        } else {
            await addAnimal({ ...data, farmId: 'farm-1' }); // Mock farmId
        }
        fetchData();
        setIsAnimalModalOpen(false);
        setEditingAnimal(null);
    };

    const handleSaveMaternity = async (data: MaternityRecord | Omit<MaternityRecord, 'id' | 'animalTagId'>) => {
        if ('id' in data) {
            await updateMaternityRecord(data);
        } else {
            await addMaternityRecord(data);
        }
        fetchData();
        setIsMaternityModalOpen(false);
        setEditingMaternity(null);
    };

    const handleSaveTransaction = async (data: Omit<LivestockTransaction, 'id'>) => {
        await addLivestockTransaction(data);
        fetchData();
        setIsTransactionModalOpen(false);
    };

    const tabItems: {id: Tab, label: string, icon: React.ReactNode}[] = [
        { id: 'home', label: 'Home', icon: <Home size={16} /> },
        { id: 'roster', label: 'Roster', icon: <Beef size={16} /> },
        { id: 'departments', label: 'Herd Management', icon: <PawPrint size={16} /> },
        { id: 'maternity', label: 'Maternity', icon: <HeartPulse size={16} />},
        { id: 'transactions', label: 'Transactions', icon: <ShoppingCart size={16} /> },
        { id: 'aiDoctor', label: 'AI Doctor', icon: <Bot size={16} /> },
    ];
    
    const renderContent = () => {
        if(loading) return <div className="flex justify-center p-8"><Spinner /></div>
        switch(activeTab) {
            case 'home': return <LivestockHome animals={animals} maternityRecords={maternityRecords} setActiveTab={setActiveTab} />;
            case 'roster': return <AnimalRosterTable items={sortedAnimals} requestSort={requestAnimalSort} sortConfig={animalSortConfig} onAdd={() => { setEditingAnimal(null); setIsAnimalModalOpen(true); }} onEdit={(animal) => { setEditingAnimal(animal); setIsAnimalModalOpen(true); }} />;
            case 'departments': return <DepartmentsView animals={animals} />;
            case 'maternity': return <MaternityWatchTable items={sortedMaternity} requestSort={requestMaternitySort} sortConfig={maternitySortConfig} onAdd={() => { setEditingMaternity(null); setIsMaternityModalOpen(true); }} onEdit={(record) => { setEditingMaternity(record); setIsMaternityModalOpen(true); }}/>;
            case 'transactions': return <LivestockTransactionsTable items={sortedTransactions} requestSort={requestTransactionSort} sortConfig={transactionSortConfig} onAdd={() => setIsTransactionModalOpen(true)} />;
            case 'aiDoctor': return <AIDoctorView />;
            default: return null;
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-on-surface">Livestock Management</h1>
            
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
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

            <div className="transition-all duration-300">
                {renderContent()}
            </div>
            
            {isAnimalModalOpen && <AnimalModal animal={editingAnimal} zones={zones} onClose={() => { setIsAnimalModalOpen(false); setEditingAnimal(null); }} onSave={handleSaveAnimal} />}
            {isMaternityModalOpen && <MaternityModal record={editingMaternity} animals={animals} onClose={() => setIsMaternityModalOpen(false)} onSave={handleSaveMaternity} />}
            {isTransactionModalOpen && <LivestockTransactionModal animals={animals} onClose={() => setIsTransactionModalOpen(false)} onSave={handleSaveTransaction} />}

        </div>
    );
};

const LivestockHome: React.FC<{animals: Animal[], maternityRecords: MaternityRecord[], setActiveTab: (tab: Tab) => void}> = ({ animals, maternityRecords, setActiveTab }) => {
    const speciesCount = useMemo(() => {
        return animals.reduce((acc, animal) => {
            acc[animal.species] = (acc[animal.species] || 0) + 1;
            return acc;
        }, {} as Record<Animal['species'], number>);
    }, [animals]);
    
    const healthAlerts = useMemo(() => animals.filter(a => a.healthStatus && a.healthStatus.level !== 'Watch'), [animals]);
    const upcomingMaternity = useMemo(() => {
        const today = new Date();
        const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
        return maternityRecords.filter(r => r.outcome === 'In Progress' && new Date(r.expectedDueDate) <= nextMonth);
    }, [maternityRecords]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1 space-y-4">
                 <h2 className="text-xl font-semibold">Herd Summary</h2>
                 <div className="space-y-2">
                    {Object.entries(speciesCount).map(([species, count]) => (
                        <div key={species} className="flex justify-between items-center p-2 bg-slate-100 rounded-md">
                            <span className="font-bold">{species}</span>
                            <span className="text-lg font-bold text-primary-dark">{count}</span>
                        </div>
                    ))}
                </div>
                <button onClick={() => setActiveTab('roster')} className="w-full text-sm mt-2 px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition">View Full Roster</button>
            </Card>
            <Card className="lg:col-span-2 space-y-4">
                <h2 className="text-xl font-semibold">Priority Watchlist</h2>
                 <div>
                    <h3 className="font-semibold text-red-600 mb-2">Health Alerts</h3>
                    {healthAlerts.length > 0 ? (
                        <div className="space-y-2">
                        {healthAlerts.map(a => <div key={a.id} className="p-2 bg-red-50 rounded-md text-sm"><b>{a.tagId} ({a.breed}):</b> {a.healthStatus?.note}</div>)}
                        </div>
                    ) : <p className="text-sm text-slate-500">No critical health alerts.</p>}
                </div>
                 <div className="border-t pt-4">
                    <h3 className="font-semibold text-blue-600 mb-2">Upcoming Maternity Events</h3>
                     {upcomingMaternity.length > 0 ? (
                        <div className="space-y-2">
                        {upcomingMaternity.map(r => <div key={r.id} className="p-2 bg-blue-50 rounded-md text-sm"><b>{r.animalTagId}</b> due around <b>{r.expectedDueDate}</b>.</div>)}
                        </div>
                    ) : <p className="text-sm text-slate-500">No maternity events in the next 30 days.</p>}
                     <button onClick={() => setActiveTab('maternity')} className="text-sm mt-2 text-primary font-semibold hover:underline">View Maternity Records &rarr;</button>
                </div>
            </Card>
        </div>
    );
};

const AnimalRosterTable = ({ items, requestSort, sortConfig, onAdd, onEdit }: { items: Animal[], requestSort: (k: keyof Animal) => void, sortConfig: SortConfig<Animal>, onAdd: () => void, onEdit: (a: Animal) => void }) => (
    <Card>
        <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Animal Roster</h2><button onClick={onAdd} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/> Add Animal</button></div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-700"><tr>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('tagId')}>Tag ID {getSortIcon('tagId', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('species')}>Species {getSortIcon('species', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Breed</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('location')}>Location {getSortIcon('location', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('status')}>Status {getSortIcon('status', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Actions</th>
            </tr></thead>
            <tbody>{items.map(item => (
                <tr key={item.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{item.tagId}</td>
                    <td className="px-4 py-3">{item.species}</td>
                    <td className="px-4 py-3 text-slate-600">{item.breed}</td>
                    <td className="px-4 py-3 text-slate-600">{item.location}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${item.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'}`}>{item.status}</span></td>
                    <td className="px-4 py-3"><button onClick={() => onEdit(item)} className="p-1 text-slate-500 hover:text-primary"><Pencil size={16}/></button></td>
                </tr>
            ))}</tbody>
        </table></div>
    </Card>
);

const DepartmentsView = ({ animals }: { animals: Animal[] }) => {
    const departments = useMemo(() => {
        const grouped = animals.reduce((acc, animal) => {
            const key = `${animal.species} - ${animal.breed}`;
            if (!acc[key]) {
                acc[key] = { name: key, count: 0, locations: new Set() };
            }
            acc[key].count++;
            acc[key].locations.add(animal.location);
            return acc;
        }, {} as Record<string, {name: string, count: number, locations: Set<string>}>);
        return Object.values(grouped);
    }, [animals]);
    
    return (
        <Card>
            <h2 className="text-xl font-semibold mb-4">Herd Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map(dept => (
                    <div key={dept.name} className="p-4 border rounded-lg bg-slate-50">
                        <h3 className="font-bold text-primary-dark">{dept.name}</h3>
                        <p className="text-lg font-bold">{dept.count} Animals</p>
                        <p className="text-xs text-slate-500 mt-2">Locations: {Array.from(dept.locations).join(', ')}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const MaternityWatchTable = ({ items, requestSort, sortConfig, onAdd, onEdit }: { items: MaternityRecord[], requestSort: (k: keyof MaternityRecord) => void, sortConfig: SortConfig<MaternityRecord>, onAdd: () => void, onEdit: (r: MaternityRecord) => void }) => (
     <Card>
        <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Maternity Records</h2><button onClick={onAdd} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/> Add Record</button></div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-700"><tr>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('animalTagId')}>Animal Tag {getSortIcon('animalTagId', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('breedingDate')}>Breeding Date {getSortIcon('breedingDate', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('expectedDueDate')}>Expected Due Date {getSortIcon('expectedDueDate', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('outcome')}>Outcome {getSortIcon('outcome', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Actions</th>
            </tr></thead>
            <tbody>{items.map(item => (
                <tr key={item.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{item.animalTagId}</td>
                    <td className="px-4 py-3">{item.breedingDate}</td>
                    <td className="px-4 py-3 font-semibold">{item.expectedDueDate}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${item.outcome === 'Successful' ? 'bg-green-100 text-green-800' : (item.outcome === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800')}`}>{item.outcome}</span></td>
                    <td className="px-4 py-3"><button onClick={() => onEdit(item)} className="p-1 text-slate-500 hover:text-primary"><Pencil size={16}/></button></td>
                </tr>
            ))}</tbody>
        </table></div>
    </Card>
);

const LivestockTransactionsTable = ({ items, requestSort, sortConfig, onAdd }: { items: LivestockTransaction[], requestSort: (k: keyof LivestockTransaction) => void, sortConfig: SortConfig<LivestockTransaction>, onAdd: () => void }) => {
    const { currency } = useCurrency();
    return (
    <Card>
        <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-semibold">Livestock Transactions</h2><button onClick={onAdd} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/> Add Transaction</button></div>
        <div className="overflow-x-auto"><table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-700"><tr>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('date')}>Date {getSortIcon('date', sortConfig)}</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('type')}>Type {getSortIcon('type', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Tag ID</th>
                <th scope="col" className="px-4 py-3 cursor-pointer" onClick={() => requestSort('amount')}>Amount {getSortIcon('amount', sortConfig)}</th>
                <th scope="col" className="px-4 py-3">Party</th>
            </tr></thead>
            <tbody>{items.map(item => (
                <tr key={item.id} className="border-b hover:bg-slate-50">
                    <td className="px-4 py-3">{new Date(item.date).toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={`text-xs font-semibold rounded-full px-2.5 py-1 ${item.type === 'Purchase' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{item.type}</span></td>
                    <td className="px-4 py-3 font-medium">{item.tagId}</td>
                    <td className={`px-4 py-3 font-semibold ${item.type === 'Purchase' ? 'text-red-600' : 'text-green-600'}`}>{formatCurrency(item.amount, currency.symbol)}</td>
                    <td className="px-4 py-3">{item.party.name}</td>
                </tr>
            ))}</tbody>
        </table></div>
    </Card>
)};

const AnimalModal: React.FC<{ animal: Animal | null; zones: Zone[]; onClose: () => void; onSave: (data: any) => void; }> = ({ animal, zones, onClose, onSave }) => {
    const isEditing = !!animal;
    const [formData, setFormData] = useState({
        tagId: animal?.tagId || '',
        species: animal?.species || 'Cattle',
        breed: animal?.breed || '',
        birthDate: animal?.birthDate || '',
        status: animal?.status || 'Active',
        location: animal?.location || '',
        zoneId: animal?.zoneId,
    });
    const [locationType, setLocationType] = useState<'zone' | 'custom'>(
        animal?.zoneId ? 'zone' : 'custom'
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLocationTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const type = e.target.value as 'zone' | 'custom';
        setLocationType(type);
        if (type === 'custom') {
            setFormData(prev => ({ ...prev, zoneId: undefined, location: '' }));
        } else {
            // Set to first zone or empty if no zones
            const firstZone = zones[0];
            setFormData(prev => ({ 
                ...prev, 
                zoneId: firstZone?.id, 
                location: firstZone?.name || ''
            }));
        }
    };

    const handleZoneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const zoneId = e.target.value;
        const zone = zones.find(z => z.id === zoneId);
        setFormData(prev => ({
            ...prev,
            zoneId,
            location: zone?.name || ''
        }));
    };

    const handleCustomLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({
            ...prev,
            location: e.target.value,
            zoneId: undefined
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(isEditing ? { ...animal, ...formData } : formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Animal' : 'Add New Animal'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input name="tagId" placeholder="Tag ID" value={formData.tagId} onChange={handleChange} required className="p-2 border rounded-md" />
                        <select name="species" value={formData.species} onChange={handleChange} className="p-2 border rounded-md bg-white"><option>Cattle</option><option>Sheep</option><option>Pig</option><option>Chicken</option></select>
                    </div>
                    <input name="breed" placeholder="Breed" value={formData.breed} onChange={handleChange} required className="p-2 border rounded-md" />
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs">Date of Birth</label><input name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">Status</label><select name="status" value={formData.status} onChange={handleChange} className="w-full p-2 border rounded-md bg-white"><option>Active</option><option>Sold</option><option>Deceased</option></select></div>
                    </div>

                    <div className="pt-3 border-t">
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <div className="mt-2 flex items-center space-x-6">
                            <label className="flex items-center space-x-2"><input type="radio" value="zone" name="locationType" checked={locationType === 'zone'} onChange={handleLocationTypeChange} className="form-radio" /><span>Assign to Zone</span></label>
                            <label className="flex items-center space-x-2"><input type="radio" value="custom" name="locationType" checked={locationType === 'custom'} onChange={handleLocationTypeChange} className="form-radio" /><span>Custom Location</span></label>
                        </div>
                    </div>
                    
                    {locationType === 'zone' ? (
                        <div>
                            <select name="zoneId" value={formData.zoneId || ''} onChange={handleZoneChange} className="w-full mt-1 p-2 border rounded-md bg-white">
                                <option value="">-- Select a Zone --</option>
                                {zones.map(zone => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
                            </select>
                        </div>
                    ) : (
                        <div>
                            <input name="location" placeholder="e.g. Barn 3, Quarantine Pen" value={formData.location} onChange={handleCustomLocationChange} required className="w-full mt-1 p-2 border rounded-md"/>
                        </div>
                    )}
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Add Animal'}</button></div>
            </form>
        </div>
    );
};

const MaternityModal: React.FC<{record: MaternityRecord | null, animals: Animal[], onClose: () => void, onSave: (data: any) => void}> = ({record, animals, onClose, onSave}) => {
    const isEditing = !!record;
    const [formData, setFormData] = useState({
        animalId: record?.animalId || '',
        breedingDate: record?.breedingDate || '',
        expectedDueDate: record?.expectedDueDate || '',
        actualBirthDate: record?.actualBirthDate || '',
        outcome: record?.outcome || 'In Progress',
        offspringCount: record?.offspringCount || 0,
        notes: record?.notes || '',
    });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: (type === 'number') ? parseInt(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(isEditing ? { ...record, ...formData } : formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Maternity Record' : 'Add New Record'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <select name="animalId" value={formData.animalId} onChange={handleChange} required className="w-full p-2 border rounded-md bg-white">
                        <option value="">-- Select Animal --</option>
                        {animals.filter(a => a.status === 'Active').map(a => <option key={a.id} value={a.id}>{a.tagId} - {a.breed}</option>)}
                    </select>
                    <div className="grid grid-cols-2 gap-4">
                         <div><label className="text-xs">Breeding Date</label><input name="breedingDate" type="date" value={formData.breedingDate} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                         <div><label className="text-xs">Expected Due Date</label><input name="expectedDueDate" type="date" value={formData.expectedDueDate} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                         <div><label className="text-xs">Actual Birth Date</label><input name="actualBirthDate" type="date" value={formData.actualBirthDate} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                         <div><label className="text-xs">Offspring Count</label><input name="offspringCount" type="number" value={formData.offspringCount} onChange={handleChange} className="w-full p-2 border rounded-md"/></div>
                    </div>
                     <div><label className="text-xs">Outcome</label><select name="outcome" value={formData.outcome} onChange={handleChange} className="w-full p-2 border rounded-md bg-white"><option>In Progress</option><option>Successful</option><option>Failed</option></select></div>
                    <textarea name="notes" placeholder="Notes..." value={formData.notes} onChange={handleChange} rows={2} className="w-full p-2 border rounded-md"></textarea>
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Add Record'}</button></div>
            </form>
        </div>
    )
}

const LivestockTransactionModal: React.FC<{animals: Animal[], onClose: () => void, onSave: (data: Omit<LivestockTransaction, 'id'>) => void}> = ({animals, onClose, onSave}) => {
    const { currency } = useCurrency();
    const [formData, setFormData] = useState({
        type: 'Sale' as 'Sale'|'Purchase',
        date: new Date().toISOString().slice(0, 16),
        tagId: '',
        species: 'Cattle' as Animal['species'],
        breed: '',
        party: { name: '' },
        amount: 0,
        paymentMethod: 'Cash' as PaymentMethod,
        notes: '',
    });
    
    useEffect(() => {
        const selectedAnimal = animals.find(a => a.tagId === formData.tagId);
        if (selectedAnimal) {
            setFormData(prev => ({...prev, species: selectedAnimal.species, breed: selectedAnimal.breed }));
        }
    }, [formData.tagId, animals]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement|HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (name === 'partyName') {
            setFormData(prev => ({...prev, party: { name: value }}));
        } else {
            setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">Log Transaction</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <select name="type" value={formData.type} onChange={handleChange} className="p-2 border rounded-md bg-white"><option>Sale</option><option>Purchase</option></select>
                        <input name="date" type="datetime-local" value={formData.date} onChange={handleChange} required className="p-2 border rounded-md" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Animal Tag ID</label>
                        <input list="tagIds" name="tagId" value={formData.tagId} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" />
                        <datalist id="tagIds">{animals.map(a => <option key={a.id} value={a.tagId} />)}</datalist>
                    </div>
                     <div className="p-2 bg-slate-100 rounded-md text-sm"><b>Species:</b> {formData.species}, <b>Breed:</b> {formData.breed || 'N/A'}</div>
                     <div>
                        <label className="text-sm font-medium">Party (Buyer/Seller Name)</label>
                        <input name="partyName" value={formData.party.name} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs">Amount ({currency.symbol})</label><input name="amount" type="number" value={formData.amount} onChange={handleChange} required className="w-full p-2 border rounded-md"/></div>
                        <div><label className="text-xs">Payment Method</label><select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="w-full p-2 border rounded-md bg-white">{paymentMethods.map(m => <option key={m}>{m}</option>)}</select></div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">Save Transaction</button></div>
            </form>
        </div>
    )
}

const AIDoctorView: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 'initial-1', sender: 'ai', text: 'Hello! I am the Agri-AI Vet Assistant. Please upload an image of the animal you are concerned about, and I will provide a preliminary analysis. Note: This is not a substitute for professional veterinary advice.' }
    ]);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = (reader.result as string).split(',')[1];
            
            const userMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text: `Analyzing this image: ${file.name}` };
            setMessages(prev => [...prev, userMessage]);
            setLoading(true);

            try {
                const analysis = await analyzeLivestockImage(base64String, file.type);
                const aiMessage: ChatMessage = {
                    id: (Date.now() + 1).toString(),
                    sender: 'ai',
                    text: `Here is my analysis of the image:`,
                    imageAnalysis: analysis
                };
                setMessages(prev => [...prev, aiMessage]);
            } catch (error) {
                 const errorMessage: ChatMessage = { id: (Date.now() + 1).toString(), sender: 'ai', text: 'Sorry, I was unable to analyze that image. The AI model may be unavailable. Please try again later.' };
                 setMessages(prev => [...prev, errorMessage]);
            } finally {
                setLoading(false);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || loading) return;

        const userMessage: ChatMessage = { id: Date.now().toString(), sender: 'user', text: userInput };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setUserInput('');
        setLoading(true);

        const history = newMessages.map(msg => ({
            role: (msg.sender === 'ai' ? 'assistant' : 'user') as 'user' | 'assistant',
            content: msg.text
        }));

        const aiMessageId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, { id: aiMessageId, sender: 'ai', text: '' }]);

        try {
            const stream = await streamChatResponse(history, "You are an expert AI veterinarian. Analyze user queries and images of livestock. Provide a preliminary analysis of visible health issues. Always include a disclaimer that this is not a substitute for professional veterinary advice.");
            let fullText = "";
            for await (const chunk of stream) {
                fullText += chunk;
                setMessages(prev => prev.map(msg => msg.id === aiMessageId ? { ...msg, text: fullText } : msg));
            }
        } catch (error) {
            setMessages(prev => prev.map(msg => msg.id === aiMessageId ? { ...msg, text: 'Sorry, I encountered an error.' } : msg));
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <Card className="flex flex-col p-0 h-[calc(100vh-12rem)]">
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                         <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.sender === 'user' ? 'bg-slate-200' : 'bg-primary-light'}`}>
                            {msg.sender === 'user' ? <UserIcon className="text-slate-600" size={20}/> : <Bot className="text-primary" size={20}/>}
                        </div>
                        <div className={`max-w-md lg:max-w-xl p-3 rounded-lg text-sm ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-slate-100 text-on-surface'}`}>
                            <div className="whitespace-pre-wrap">{msg.text}</div>
                            {/* FIX: Add type guard to ensure imageAnalysis is LivestockHealthAnalysis */}
                            {msg.imageAnalysis && 'urgency' in msg.imageAnalysis && <LivestockAnalysisResult analysis={msg.imageAnalysis} />}
                        </div>
                    </div>
                ))}
                {loading && messages[messages.length-1].sender === 'user' && <div className="flex items-start space-x-3"><div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-light flex items-center justify-center"><Bot className="text-primary" size={20} /></div><div className="p-3 rounded-lg bg-slate-100"><Spinner/></div></div>}
            </div>
             <div className="border-t border-slate-200 p-4 bg-white">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading} className="p-3 text-slate-500 hover:text-primary rounded-full hover:bg-slate-100 transition disabled:opacity-50" aria-label="Attach image"><Paperclip size={20} /></button>
                    <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="Ask about symptoms or follow up..." className="flex-1 w-full py-2 px-4 border border-slate-300 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-primary" disabled={loading} />
                    <button type="submit" disabled={loading || !userInput.trim()} className="p-3 bg-primary text-white rounded-full hover:bg-primary-dark transition disabled:bg-slate-400" aria-label="Send message"><SendHorizontal size={20} /></button>
                </form>
            </div>
        </Card>
    );
};

const LivestockAnalysisResult: React.FC<{ analysis: LivestockHealthAnalysis }> = ({ analysis }) => {
    const urgencyColors: Record<LivestockHealthAnalysis['urgency'], string> = {
        'Routine': 'bg-blue-100 text-blue-800',
        'Monitor': 'bg-yellow-100 text-yellow-800',
        'Urgent Vet Consultation Recommended': 'bg-red-100 text-red-800',
    };
    return (
    <div className="mt-2 pt-2 border-t border-slate-200/50 space-y-2">
        <div className={`p-2 rounded-md text-sm font-semibold text-center ${urgencyColors[analysis.urgency]}`}>{analysis.urgency}</div>
        <p><strong>Condition:</strong> {analysis.condition} (Confidence: {(analysis.confidence * 100).toFixed(0)}%)</p>
        <p className="text-xs italic mt-1">{analysis.description}</p>
        <p className="font-semibold text-xs mt-2">Recommendations:</p>
        <ul className="list-disc list-inside text-xs space-y-1">
            {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
        </ul>
    </div>
)};