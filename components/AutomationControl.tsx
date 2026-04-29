import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getControlDevices, updateDeviceStatus, addDevice, updateDevice, getAutomationRules, updateAutomationRule, addAutomationRule, getRobots, startRobotMission, returnRobotToBase, getZonesByFarmId, addRobot, updateRobotSoftware } from '../services/mockApiService';
import type { ControlDevice, AutomationRule, RuleTriggerCondition, RuleAction, Robot, Zone } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { Droplets, Fan, Lightbulb, Cog, Plus, X, Pencil, Camera, Zap, ToggleLeft, ToggleRight, Edit, Bot as BotIcon, Microscope, Scissors, MapPin, ShoppingCart, CloudDrizzle, ArrowUpCircle } from 'lucide-react';
import { ToggleSwitch } from './common/ToggleSwitch';

const deviceIconMap: Record<ControlDevice['type'], React.ReactNode> = {
    'Water Pump': <Droplets className="text-blue-500" size={28} />,
    'Ventilation Fan': <Fan className="text-slate-500" size={28} />,
    'Motor': <Cog className="text-orange-500" size={28} />,
    'Lighting System': <Lightbulb className="text-yellow-500" size={28} />,
};

type Tab = 'devices' | 'rules' | 'robotics';

export const AutomationControl: React.FC = () => {
    const [devices, setDevices] = useState<ControlDevice[]>([]);
    const [rules, setRules] = useState<AutomationRule[]>([]);
    const [robots, setRobots] = useState<Robot[]>([]);
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('devices');
    const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
    const [editingDevice, setEditingDevice] = useState<ControlDevice | null>(null);
    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<AutomationRule | null>(null);
    const [isShopModalOpen, setIsShopModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const initialLoad = useRef(true);

    const fetchData = useCallback(() => {
        if (initialLoad.current) {
            setLoading(true);
        }
        Promise.all([
            getControlDevices(),
            getAutomationRules(),
            getRobots(),
            getZonesByFarmId('farm-1') // Hardcoded for now
        ]).then(([deviceData, ruleData, robotData, zoneData]) => {
            setDevices(deviceData);
            setRules(ruleData);
            setRobots(robotData);
            setZones(zoneData);
            if (initialLoad.current) {
                setLoading(false);
                initialLoad.current = false;
            }
        });
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    useEffect(() => {
        if (activeTab === 'robotics') {
            const intervalId = setInterval(() => {
                getRobots().then(robotData => {
                    setRobots(robotData);
                });
            }, 2000); // Poll every 2 seconds for progress
            return () => clearInterval(intervalId);
        }
    }, [activeTab]);


    const handleToggle = (deviceId: string, currentStatus: 'On' | 'Off') => {
        const newStatus = currentStatus === 'On' ? 'Off' : 'On';
        setDevices(prev => prev.map(d => d.id === deviceId ? { ...d, status: newStatus } : d));
        updateDeviceStatus(deviceId, newStatus).catch(() => fetchData()); // Re-fetch on error
    };
    
    const handleRuleToggle = (rule: AutomationRule) => {
        const updatedRule = { ...rule, isEnabled: !rule.isEnabled };
        setRules(prev => prev.map(r => r.id === rule.id ? updatedRule : r));
        updateAutomationRule(updatedRule).catch(() => fetchData()); // Re-fetch on error
    };

    const handleSaveDevice = async (data: ControlDevice | Omit<ControlDevice, 'id' | 'status' | 'lastSeen'>) => {
        'id' in data ? await updateDevice(data) : await addDevice(data);
        fetchData();
        setIsDeviceModalOpen(false);
        setEditingDevice(null);
    };
    
    const handleSaveRule = async (data: AutomationRule | Omit<AutomationRule, 'id'>) => {
        if ('id' in data) {
            await updateAutomationRule(data);
        } else {
            await addAutomationRule(data as Omit<AutomationRule, 'id'>);
        }
        fetchData();
        setIsRuleModalOpen(false);
        setEditingRule(null);
    };
    
    const handleAddRobot = async (robotData: Omit<Robot, 'id' | 'status' | 'batteryLevel' | 'activeMission'>) => {
        await addRobot(robotData);
        fetchData();
        setIsShopModalOpen(false);
        setIsAddModalOpen(false);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-on-surface">Automation & Control</h1>
            
            <Card>
                <div className="border-b border-gray-200 mb-4">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        <button onClick={() => setActiveTab('devices')} className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'devices' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><Zap size={16}/><span>Device Control</span></button>
                        <button onClick={() => setActiveTab('rules')} className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'rules' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><Cog size={16}/><span>Smart Rules</span></button>
                        <button onClick={() => setActiveTab('robotics')} className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'robotics' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}><BotIcon size={16}/><span>Robotics</span></button>
                    </nav>
                </div>
                
                {activeTab