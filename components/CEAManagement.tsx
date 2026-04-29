import React, { useState, useEffect, useCallback } from 'react';
import { getZonesByFarmId, getCEASystems, updateCEASystemSettings } from '../services/mockApiService';
import type { Zone, CEAControlSystem, CEAAlert } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { Factory, Thermometer, Droplets, Wind, Lightbulb, Sun, AlertTriangle, History, X, SlidersHorizontal, TestTube, ChevronDown, ChevronUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ToggleSwitch } from './common/ToggleSwitch';

// Main Component
export const CEAManagement: React.FC = () => {
    const [ceaZones, setCeaZones] = useState<Zone[]>([]);
    const [ceaSystems, setCeaSystems] = useState<CEAControlSystem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(() => {
        setLoading(true);
        Promise.all([
            getZonesByFarmId('farm-1'), 
            getCEASystems()
        ]).then(([allZones, systemsData]) => {
            const filteredZones = allZones.filter(zone => 
                zone.type === 'Greenhouse' || 
                zone.type === 'Vertical Farm Rack' || 
                zone.type === 'Aquaponics System'
            );
            setCeaZones(filteredZones);
            setCeaSystems(systemsData);
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }
    
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-on-surface">Controlled Environments</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {ceaSystems.map(system => {
                     const zone = ceaZones.find(z => z.id === system.zoneId);
                     if (!zone) return null;
                     return <CEACard key={system.id} zone={zone} system={system} onUpdate={fetchData} />;
                 })}
            </div>
             {ceaSystems.length === 0 && (
                <Card className="text-center py-16">
                    <p className="text-slate-500">No Controlled Environment Agriculture zones have been set up.</p>
                </Card>
             )}
        </div>
    );
};

// Card for a single CEA System
const CEACard: React.FC<{ zone: Zone; system: CEAControlSystem; onUpdate: () => void }> = ({ zone, system, onUpdate }) => {
    const [isHistoryVisible, setIsHistoryVisible] = useState(false);
    const [isControlPanelOpen, setIsControlPanelOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'params' | 'alerts'>('params');

    const hasCriticalAlert = system.alerts?.some(a => a.severity === 'Critical');

    const handleSaveSettings = async (settings: Partial<CEAControlSystem>) => {
        await updateCEASystemSettings(system.id, settings);
        onUpdate();
        setIsControlPanelOpen(false);
    };

    return (
        <>
            <Card className={`transition-all ${hasCriticalAlert ? 'border-2 border-red-500 shadow-lg' : ''}`}>
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-xl font-semibold flex items-center">
                            <Factory size={20} className="mr-2 text-primary"/>
                            {zone.name}
                        </h2>
                        <p className="text-sm text-slate-500 ml-8">{zone.type}</p>
                    </div>
                    <button onClick={() => setIsControlPanelOpen(true)} className="p-2 text-slate-500 hover:text-primary hover:bg-slate-100 rounded-full" title="Open Control Panel">
                        <SlidersHorizontal size={18} />
                    </button>
                </div>

                <div className="border-b border-gray-200 mt-4">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('params')} className={`py-2 px-1 text-sm font-medium border-b-2 ${activeTab === 'params' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Parameters</button>
                        <button onClick={() => setActiveTab('alerts')} className={`py-2 px-1 text-sm font-medium border-b-2 relative ${activeTab === 'alerts' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
                            Alerts
                            {system.alerts && system.alerts.length > 0 && <span className="absolute -top-1 -right-3 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs">{system.alerts.length}</span>}
                        </button>
                    </nav>
                </div>
                
                <div className="mt-4">
                    {activeTab === 'params' ? (
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Section title="Climate (HVAC)">
                                <Param icon={<Thermometer size={16}/>} label="Temp" value={`${system.hvac.temperature.toFixed(1)}°C`} targetValue={`Set: ${system.hvac.setpoints.temperature}°C`} />
                                <Param icon={<Droplets size={16}/>} label="Humidity" value={`${system.hvac.humidity}%`} targetValue={`Set: ${system.hvac.setpoints.humidity}%`} />
                                <Param icon={<Wind size={16}/>} label="CO₂" value={`${system.hvac.co2Level} ppm`} />
                            </Section>

                            <Section title="Lighting">
                                <Param icon={<Lightbulb size={16}/>} label="Status" value={system.lighting.status} statusColor={system.lighting.status === 'On' ? 'text-green-500' : 'text-slate-500'} />
                                <Param icon={<Sun size={16}/>} label="Photoperiod" value={`${system.lighting.dailyPhotoperiod}h`} />
                                <Param icon={<Sun size={16}/>} label="Intensity" value={`${system.lighting.intensity}%`} />
                            </Section>

                            <Section title="Nutrient Solution" className="sm:col-span-2">
                                 <Param icon={<Droplets size={16} className="text-purple-500"/>} label="pH" value={system.nutrientSolution.ph.toFixed(1)} isAlert={system.nutrientSolution.ph > 6.5} />
                                 <Param icon={<Wind size={16} className="text-blue-500" />} label="EC" value={`${system.nutrientSolution.electricalConductivity} mS/cm`} />
                                 <Param icon={<Thermometer size={16} className="text-orange-500"/>} label="Temp" value={`${system.nutrientSolution.temperature}°C`} />
                            </Section>
                        </div>
                    ) : (
                        <AlertsLog alerts={system.alerts || []} />
                    )}
                </div>

                <div className="mt-4 border-t pt-3">
                    <button onClick={() => setIsHistoryVisible(!isHistoryVisible)} className="w-full flex justify-between items-center font-semibold text-slate-700 hover:text-primary">
                        <div className="flex items-center"><History size={16} className="mr-2"/> View 24h History</div>
                        {isHistoryVisible ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                    {isHistoryVisible && <HistoricalDataView system={system} />}
                </div>
            </Card>

            {isControlPanelOpen && <ControlPanelModal system={system} zone={zone} onClose={() => setIsControlPanelOpen(false)} onSave={handleSaveSettings} />}
        </>
    );
};

// Sub-components for the card
const Section: React.FC<{title: string, children: React.ReactNode, className?: string}> = ({title, children, className}) => (
    <div className={`p-3 bg-slate-50 rounded-lg ${className}`}>
        <h3 className="font-semibold text-sm mb-3 text-slate-700">{title}</h3>
        <div className="grid grid-cols-3 gap-1">
            {children}
        </div>
    </div>
);

const Param: React.FC<{icon: React.ReactNode, label: string, value: string | number, statusColor?: string, targetValue?: string, isAlert?: boolean}> = ({icon, label, value, statusColor, targetValue, isAlert}) => (
    <div className="text-center p-1">
        <div className="mx-auto text-slate-500 w-6 h-6 flex items-center justify-center">{icon}</div>
        <p className={`text-sm font-bold ${isAlert ? 'text-red-500' : statusColor || 'text-on-surface'}`}>{value}</p>
        <p className="text-xs text-slate-400">{label}</p>
        {targetValue && <p className="text-xs text-slate-400">{targetValue}</p>}
    </div>
);

const AlertsLog: React.FC<{ alerts: CEAAlert[] }> = ({ alerts }) => {
    if (alerts.length === 0) return <p className="text-center text-sm text-slate-500 py-8">No alerts in the last 24 hours.</p>;
    
    return (
        <div className="space-y-2 max-h-60 overflow-y-auto">
            {alerts.map(alert => (
                <div key={alert.id} className={`p-2 rounded-md ${alert.severity === 'Critical' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    <p className="font-bold text-xs flex items-center">
                        <AlertTriangle size={12} className="mr-2"/>
                        {alert.severity} - {new Date(alert.timestamp).toLocaleTimeString()}
                    </p>
                    <p className="text-xs mt-1 ml-5">{alert.message}</p>
                </div>
            ))}
        </div>
    );
};

// Historical Data Chart View
const HistoricalDataView: React.FC<{ system: CEAControlSystem }> = ({ system }) => {
    const data = system.historicalData || [];
    const timeFormatter = (timestamp: string) => new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    if (data.length === 0) return <p className="text-center text-sm text-slate-500 py-8">No historical data available.</p>;

    return (
        <div className="h-96 mt-4 grid grid-cols-1 gap-4">
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="timestamp" tickFormatter={timeFormatter} tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', padding: '5px' }} />
                        <Legend wrapperStyle={{fontSize: "12px"}}/>
                        <Line type="monotone" dataKey="temperature" name="Temp (°C)" stroke="#ef4444" dot={false} />
                        <Line type="monotone" dataKey="humidity" name="Humidity (%)" stroke="#3b82f6" dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="h-48">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="timestamp" tickFormatter={timeFormatter} tick={{ fontSize: 10 }} />
                        <YAxis domain={[5, 8]} yAxisId="left" tick={{ fontSize: 10 }} />
                        <YAxis domain={[1, 3]} yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                        <Tooltip contentStyle={{ fontSize: '12px', padding: '5px' }} />
                        <Legend wrapperStyle={{fontSize: "12px"}} />
                        <Line yAxisId="left" type="monotone" dataKey="ph" name="pH" stroke="#8b5cf6" dot={false} />
                        <Line yAxisId="right" type="monotone" dataKey="electricalConductivity" name="EC (mS/cm)" stroke="#14b8a6" dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// Control Panel Modal
const ControlPanelModal: React.FC<{ system: CEAControlSystem, zone: Zone, onClose: () => void, onSave: (settings: any) => void }> = ({ system, zone, onClose, onSave }) => {
    const [settings, setSettings] = useState({
        lighting: { ...system.lighting },
        hvac: { setpoints: { ...system.hvac.setpoints } }
    });
    const [showDoseConfirm, setShowDoseConfirm] = useState<string | null>(null);

    const handleSave = () => {
        onSave(settings);
    };

    const handleDose = (type: string) => {
        onSave({ nutrientSolution: { action: type }});
        setShowDoseConfirm(null);
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
                <div className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-2xl">
                    <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">Control Panel: {zone.name}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                    <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
                        {/* Lighting Controls */}
                        <div className="p-4 border rounded-lg">
                            <h3 className="font-bold mb-3 flex items-center"><Lightbulb size={18} className="mr-2"/>Lighting</h3>
                            <ToggleSwitch label="Lights On/Off" checked={settings.lighting.status === 'On'} onChange={val => setSettings(p => ({...p, lighting: {...p.lighting, status: val ? 'On' : 'Off'}}))} />
                            <div className="mt-3">
                                <label className="text-sm font-medium">Intensity ({settings.lighting.intensity}%)</label>
                                <input type="range" min="0" max="100" value={settings.lighting.intensity} onChange={e => setSettings(p => ({...p, lighting: {...p.lighting, intensity: +e.target.value}}))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                            </div>
                        </div>
                        {/* HVAC Controls */}
                         <div className="p-4 border rounded-lg">
                             <h3 className="font-bold mb-3 flex items-center"><Thermometer size={18} className="mr-2"/>HVAC Setpoints</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium">Temperature ({settings.hvac.setpoints.temperature}°C)</label>
                                    <input type="range" min="10" max="35" value={settings.hvac.setpoints.temperature} onChange={e => setSettings(p => ({...p, hvac: { setpoints: {...p.hvac.setpoints, temperature: +e.target.value }}}))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Humidity ({settings.hvac.setpoints.humidity}%)</label>
                                    <input type="range" min="30" max="90" value={settings.hvac.setpoints.humidity} onChange={e => setSettings(p => ({...p, hvac: { setpoints: {...p.hvac.setpoints, humidity: +e.target.value }}}))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
                                </div>
                            </div>
                        </div>
                        {/* Nutrient Dosing */}
                         <div className="p-4 border rounded-lg">
                             <h3 className="font-bold mb-3 flex items-center"><TestTube size={18} className="mr-2"/>Nutrient Dosing</h3>
                             <div className="flex flex-wrap gap-2">
                                 <button onClick={() => setShowDoseConfirm('pH Up')} className="flex-1 text-sm px-3 py-1.5 bg-purple-100 text-purple-800 font-semibold rounded-md hover:bg-purple-200">Dose pH Up</button>
                                 <button onClick={() => setShowDoseConfirm('pH Down')} className="flex-1 text-sm px-3 py-1.5 bg-purple-100 text-purple-800 font-semibold rounded-md hover:bg-purple-200">Dose pH Down</button>
                                 <button onClick={() => setShowDoseConfirm('EC Up')} className="flex-1 text-sm px-3 py-1.5 bg-teal-100 text-teal-800 font-semibold rounded-md hover:bg-teal-200">Dose Nutrients (EC)</button>
                             </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3 pt-4 border-t"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="button" onClick={handleSave} className="px-4 py-2 rounded-md bg-primary text-white">Apply Settings</button></div>
                </div>
            </div>
            {showDoseConfirm && <DoseConfirmationModal action={showDoseConfirm} onConfirm={() => handleDose(showDoseConfirm)} onClose={() => setShowDoseConfirm(null)} />}
        </>
    );
};

const DoseConfirmationModal = ({ action, onConfirm, onClose }: { action: string, onConfirm: () => void, onClose: () => void }) => (
     <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
        <div className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-lg">Confirm Action</h3>
            <p className="text-sm text-slate-600 mt-2">Are you sure you want to initiate a "{action}" dose cycle? This will alter the nutrient solution chemistry.</p>
            <div className="mt-6 flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button>
                <button onClick={onConfirm} className="px-4 py-2 rounded-md bg-primary text-white">Confirm</button>
            </div>
        </div>
    </div>
);
