import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getUserProfile, updateUserProfile, getFarms } from '../services/mockApiService';
import type { UserProfile as UserProfileType, Farm, CropHistoryItem } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { ToggleSwitch } from './common/ToggleSwitch';
import { User, Mail, Key, Bell, Building, CheckCircle, Upload, Globe, Phone, MessageSquare, MapPin, Wheat, Droplets, BookOpen, Banknote, Shield, HelpCircle, FileText, Settings, UserCheck } from 'lucide-react';
import { useCurrency, currencies } from './CurrencyContext';

// Reusable component for section cards
const SectionCard: React.FC<{ title: string, icon: React.ReactNode, children: React.ReactNode, className?: string }> = ({ title, icon, children, className }) => (
    <Card className={className}>
        <h2 className="text-xl font-semibold mb-4 flex items-center text-on-surface">
            {icon}
            <span className="ml-3">{title}</span>
        </h2>
        <div className="space-y-4">
            {children}
        </div>
    </Card>
);

// Reusable component for form fields
const InfoField: React.FC<{ label: string, name: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, type?: string, readOnly?: boolean }> = ({ label, name, value, onChange, type = 'text', readOnly = false }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-500">{label}</label>
        <input 
            type={type} 
            id={name} 
            name={name} 
            value={value} 
            onChange={onChange}
            readOnly={readOnly}
            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:bg-slate-100 disabled:text-slate-500"
            disabled={readOnly}
        />
    </div>
);

export const UserProfile: React.FC = () => {
    const [profile, setProfile] = useState<UserProfileType | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { currency, setCurrency } = useCurrency();
    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    useEffect(() => {
        getUserProfile().then(profileData => {
            setProfile(profileData);
            setLoading(false);
        });
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, section?: keyof UserProfileType) => {
        if (!profile) return;
        const { name, value } = e.target;

        if (section) {
            setProfile({
                ...profile,
                [section]: {
                    ...(profile[section] as any),
                    [name]: value,
                }
            });
        } else {
            setProfile({ ...profile, [name]: value });
        }
    };
    
    const handleNotificationChange = (key: keyof UserProfileType['preferences']['notifications'], value: boolean) => {
        if (!profile) return;
        setProfile({
            ...profile,
            preferences: {
                ...profile.preferences,
                notifications: {
                    ...profile.preferences.notifications,
                    [key]: value,
                },
            },
        });
    };
    
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
                if (profile) setProfile({ ...profile, avatarUrl: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveProfile = async () => {
        if (!profile) return;
        setIsSaving(true);
        setSaveSuccess(false);
        await updateUserProfile(profile);
        setIsSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
    };

    const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswords(prev => ({...prev, [name]: value}));
    };
    
    const handleChangePassword = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            alert("New passwords do not match.");
            return;
        }
        alert("Password change functionality is not implemented in this demo.");
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    };

    if (loading || !profile) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <h1 className="text-3xl font-bold text-on-surface">Account Profile</h1>
                <button onClick={handleSaveProfile} disabled={isSaving} className="flex items-center justify-center px-6 py-2 w-36 bg-primary text-white font-bold rounded-md hover:bg-primary-dark transition disabled:bg-slate-400 mt-2 sm:mt-0">
                    {isSaving ? <Spinner /> : saveSuccess ? <CheckCircle size={20} /> : 'Save Profile'}
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <div className="flex flex-col items-center text-center">
                            <img src={avatarPreview || profile.avatarUrl} alt={profile.name} className="w-32 h-32 rounded-full object-cover shadow-lg" />
                            <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
                            <button onClick={() => fileInputRef.current?.click()} className="text-sm mt-3 text-primary hover:underline flex items-center"><Upload size={14} className="mr-1"/> Change Photo</button>
                            <h2 className="text-2xl font-bold text-on-surface mt-4">{profile.name}</h2>
                            <p className="text-secondary font-semibold">{profile.userId}</p>
                            <p className="text-sm text-secondary mt-1">{profile.location}</p>
                        </div>
                    </Card>
                    <SectionCard title="Farm Data Integration" icon={<Settings className="text-primary"/>}>
                        <Link to="/soil-weather" className="text-sm font-semibold text-primary hover:underline flex items-center"><FileText size={16} className="mr-2"/> Soil Health Reports</Link>
                        <Link to="/soil-weather" className="text-sm font-semibold text-primary hover:underline flex items-center"><Globe size={16} className="mr-2"/> Weather Updates</Link>
                        <Link to="/automation" className="text-sm font-semibold text-primary hover:underline flex items-center"><Settings size={16} className="mr-2"/> Machinery Linked</Link>
                    </SectionCard>
                    <SectionCard title="Support & Help" icon={<HelpCircle className="text-primary"/>}>
                        <a href="#" className="text-sm font-semibold text-primary hover:underline">Help Center (FAQs)</a>
                        <a href="#" className="text-sm font-semibold text-primary hover:underline">Contact Agri-Expert</a>
                        <a href="#" className="text-sm font-semibold text-primary hover:underline">Government Helpline Numbers</a>
                        <a href="#" className="text-sm font-semibold text-primary hover:underline">Terms & Conditions</a>
                    </SectionCard>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-2 space-y-6">
                    <SectionCard title="Personal & Contact Information" icon={<User className="text-primary"/>}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InfoField label="Mobile Number" name="phone" value={profile.phone} onChange={(e) => handleInputChange(e)} />
                            <InfoField label="WhatsApp Number" name="whatsappNumber" value={profile.whatsappNumber || ''} onChange={(e) => handleInputChange(e)} />
                            <InfoField label="Email ID" name="email" value={profile.email} onChange={() => {}} readOnly />
                            <InfoField label="Address" name="address" value={profile.address} onChange={(e) => handleInputChange(e)} />
                        </div>
                    </SectionCard>
                    <SectionCard title="Farm Information" icon={<MapPin className="text-primary"/>}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <InfoField label="Total Land Area" name="totalLandArea" value={profile.farmInfo.totalLandArea} onChange={(e) => handleInputChange(e, 'farmInfo')} />
                            <InfoField label="Soil Type" name="soilType" value={profile.farmInfo.soilType} onChange={(e) => handleInputChange(e, 'farmInfo')} />
                            <InfoField label="Irrigation Type" name="irrigationType" value={profile.farmInfo.irrigationType} onChange={(e) => handleInputChange(e, 'farmInfo')} />
                            <a href={`https://maps.google.com/?q=${encodeURIComponent(profile.farmInfo.landLocationGps)}`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline flex items-center">
                                Land Location: {profile.farmInfo.landLocationGps}
                            </a>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-500 mb-2">Crops History</label>
                            <div className="space-y-2">
                                {profile.farmInfo.cropHistory.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between text-sm p-2 bg-slate-100 rounded-md">
                                        <span className="font-semibold">{item.crop} ({item.season})</span>
                                        <span className="text-slate-600">{item.year}</span>
                                        <span className="font-medium text-primary-dark">{item.yield}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </SectionCard>
                    <SectionCard title="Financial Information" icon={<Banknote className="text-primary"/>}>
                        <InfoField label="Subsidy / Loan Details" name="subsidyDetails" value={profile.financialInfo.subsidyDetails} onChange={(e) => handleInputChange(e, 'financialInfo')} />
                        <InfoField label="Bank Details" name="bankDetails" value={profile.financialInfo.bankDetails} onChange={(e) => handleInputChange(e, 'financialInfo')} />
                        <Link to="/inventory-finance" className="text-sm font-semibold text-primary hover:underline">View Transaction History &rarr;</Link>
                    </SectionCard>
                    <SectionCard title="Preferences & Notifications" icon={<Bell className="text-primary"/>}>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="language-select" className="block text-sm font-medium text-gray-700">Preferred Language</label>
                                <select id="language-select" name="language" value={profile.preferences.language} onChange={(e) => handleInputChange(e, 'preferences')} className="mt-1 block w-full p-2 border rounded-md bg-white">
                                    <option>English</option><option>Hindi</option><option>Marathi</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="currency-select" className="block text-sm font-medium text-gray-700">Currency</label>
                                <select id="currency-select" value={currency.code} onChange={(e) => setCurrency(currencies.find(c => c.code === e.target.value) || currencies[0])} className="mt-1 block w-full p-2 border rounded-md bg-white">
                                    {currencies.map(c => <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-4 border-t">
                             <ToggleSwitch label="Weather Alerts" checked={profile.preferences.notifications.weatherAlerts} onChange={(val) => handleNotificationChange('weatherAlerts', val)} />
                             <ToggleSwitch label="Government Schemes" checked={profile.preferences.notifications.governmentSchemes} onChange={(val) => handleNotificationChange('governmentSchemes', val)} />
                             <ToggleSwitch label="Market Rates" checked={profile.preferences.notifications.marketRates} onChange={(val) => handleNotificationChange('marketRates', val)} />
                             <ToggleSwitch label="Crop Suggestions" checked={profile.preferences.notifications.cropSuggestions} onChange={(val) => handleNotificationChange('cropSuggestions', val)} />
                        </div>
                    </SectionCard>
                    <SectionCard title="Security" icon={<Shield className="text-primary"/>}>
                        <form className="space-y-4" onSubmit={handleChangePassword}>
                            <InfoField label="Current Password" name="currentPassword" type="password" value={passwords.currentPassword} onChange={handlePasswordInputChange} />
                            <InfoField label="New Password" name="newPassword" type="password" value={passwords.newPassword} onChange={handlePasswordInputChange} />
                            <InfoField label="Confirm New Password" name="confirmPassword" type="password" value={passwords.confirmPassword} onChange={handlePasswordInputChange} />
                            <div className="flex justify-end">
                                <button type="submit" className="px-4 py-2 bg-slate-600 text-white font-bold rounded-md hover:bg-slate-700 transition">Update Password</button>
                            </div>
                        </form>
                         <div className="flex items-center justify-between text-sm p-3 bg-slate-100 rounded-md border">
                            <span className="flex items-center font-medium"><UserCheck size={16} className="mr-2"/> Aadhaar / KYC Linking</span>
                            <span className={`font-bold ${profile.security.aadhaarLinked ? 'text-green-600' : 'text-red-600'}`}>{profile.security.aadhaarLinked ? 'Verified' : 'Not Linked'}</span>
                        </div>
                    </SectionCard>
                </div>
            </div>
        </div>
    );
};