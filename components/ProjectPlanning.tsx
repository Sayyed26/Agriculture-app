import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getProjectPlans, addProject, updateProjectPlan, addProjectTask, updateProjectTask, deleteProjectTask, getFarms, getZonesByFarmId } from '../services/mockApiService';
import type { ProjectPlan, ProjectTask, Farm, Zone } from '../types';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { Calendar, User, GitBranch, Target, DollarSign, Briefcase, TrendingUp, Users, Package, Pencil, Plus, Trash2, X, AlertTriangle } from 'lucide-react';
import { useCurrency } from './CurrencyContext';
import { formatCurrency } from './common/formatters';

const KPICard = ({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string; }) => (
    <Card className={`!p-4 border-l-4 ${color}`}>
        <div className="flex items-center">
            <div className="flex-shrink-0 mr-4">{icon}</div>
            <div>
                <p className="text-lg font-bold text-on-surface">{value}</p>
                <p className="text-sm text-secondary">{title}</p>
            </div>
        </div>
    </Card>
);

const TimelineItem: React.FC<{ task: ProjectTask; isLast: boolean; onEdit: (task: ProjectTask) => void; onDelete: (task: ProjectTask) => void; }> = ({ task, isLast, onEdit, onDelete }) => {
    const { currency } = useCurrency();
    
    if (task.isMilestone) {
        return (
            <div className="relative pl-8">
                <div className="absolute top-3 left-0 w-3 h-3 bg-primary rounded-full border-2 border-white"></div>
                {!isLast && <div className="absolute top-3 left-1 w-0.5 h-full bg-slate-200"></div>}
                <div className="flex items-center pt-2 pb-6">
                    <Target size={20} className="text-primary mr-3" />
                    <h3 className="text-lg font-bold text-primary">{task.phase}</h3>
                </div>
            </div>
        );
    }
    
    return (
        <li className="relative pl-8 pb-8">
            <div className="absolute top-5 left-0 w-3 h-3 bg-slate-300 rounded-full border-2 border-white"></div>
            {!isLast && <div className="absolute top-5 left-1 w-0.5 h-full bg-slate-200"></div>}
            <div className="relative">
                <Card className="!p-4 group">
                     <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onEdit(task)} className="p-1.5 bg-white/50 hover:bg-white rounded-full text-slate-600 hover:text-primary" title="Edit Task"><Pencil size={14} /></button>
                        <button onClick={() => onDelete(task)} className="p-1.5 bg-white/50 hover:bg-white rounded-full text-slate-600 hover:text-red-500" title="Delete Task"><Trash2 size={14} /></button>
                    </div>
                    <p className="font-bold text-on-surface pr-16">{task.task}</p>
                    {task.fromDate && (
                        <p className="text-xs text-secondary font-medium mt-1">
                            {new Date(task.fromDate).toLocaleDateString()} - {new Date(task.toDate!).toLocaleDateString()}
                        </p>
                    )}
                    {task.subTasks && (
                        <div className="mt-2 text-xs text-slate-500 pl-4 border-l-2 ml-1">
                            {task.subTasks.map(st => <p key={st}>{st}</p>)}
                        </div>
                    )}
                    <div className="mt-3 pt-3 border-t grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        {task.labor && <InfoPill icon={<Users size={14}/>} label="Labor" value={formatCurrency(task.labor.total, currency.symbol)} />}
                        {task.materials && <InfoPill icon={<Package size={14}/>} label="Materials" value={formatCurrency(task.materials.total, currency.symbol)} />}
                        {task.fixedCost && <InfoPill icon={<Briefcase size={14}/>} label="Fixed Cost" value={formatCurrency(task.fixedCost, currency.symbol)} />}
                        {task.income && <InfoPill icon={<TrendingUp size={14}/>} label="Income" value={formatCurrency(task.income.total, currency.symbol)} color="text-green-600" />}
                    </div>
                </Card>
            </div>
        </li>
    );
};

const InfoPill = ({ icon, label, value, color = 'text-slate-700' }: { icon: React.ReactNode, label: string, value: string, color?: string }) => (
    <div className={`flex items-center text-xs ${color}`}>
        <span className="mr-1.5">{icon}</span>
        <span className="text-slate-500 mr-1">{label}:</span>
        <span className="font-semibold">{value}</span>
    </div>
);

export const ProjectPlanning: React.FC = () => {
    const [farms, setFarms] = useState<Farm[]>([]);
    const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [projects, setProjects] = useState<ProjectPlan[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const { currency } = useCurrency();
    
    // Modal states
    const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<ProjectPlan | null>(null);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
    const [deletingTask, setDeletingTask] = useState<ProjectTask | null>(null);
    
     useEffect(() => {
        getFarms().then(data => {
            setFarms(data);
            if (data.length > 0) {
                setSelectedFarm(data[0]);
            } else {
                setLoading(false);
            }
        });
    }, []);

    const fetchProjectsAndZones = useCallback(async (farm: Farm) => {
        setLoading(true);
        const [projectData, zoneData] = await Promise.all([
            getProjectPlans(farm.id),
            getZonesByFarmId(farm.id),
        ]);
        setProjects(projectData);
        setZones(zoneData);
        if (projectData.length > 0) {
            setSelectedProjectId(projectData[0].id);
        } else {
            setSelectedProjectId(null);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        if (selectedFarm) {
            fetchProjectsAndZones(selectedFarm);
        }
    }, [selectedFarm, fetchProjectsAndZones]);
    
    const selectedProject = useMemo(() => {
        return projects.find(p => p.id === selectedProjectId) || null;
    }, [projects, selectedProjectId]);

    const handleOpenTaskModal = (task: ProjectTask | null) => {
        setEditingTask(task);
        setIsTaskModalOpen(true);
    };

    const handleOpenProjectModal = (project: ProjectPlan | null) => {
        setEditingProject(project);
        setIsProjectModalOpen(true);
    };

    const handleSaveProject = async (projectData: ProjectPlan | Omit<ProjectPlan, 'id' | 'tasks' | 'budgetSummary'>) => {
        if ('id' in projectData) {
            await updateProjectPlan(projectData);
        } else {
            const newProject = await addProject(projectData);
            setSelectedProjectId(newProject.id);
        }
        setIsProjectModalOpen(false);
        setEditingProject(null);
        if (selectedFarm) fetchProjectsAndZones(selectedFarm);
    };
    
    const handleSaveTask = async (taskData: ProjectTask | Omit<ProjectTask, 'id'>) => {
        if (!selectedProject) return;
        if ('id' in taskData) {
            await updateProjectTask(selectedProject.id, taskData);
        } else {
            await addProjectTask(selectedProject.id, taskData);
        }
        setIsTaskModalOpen(false);
        setEditingTask(null);
        if (selectedFarm) fetchProjectsAndZones(selectedFarm);
    };

    const handleDeleteTask = async () => {
        if (deletingTask && selectedProject) {
            await deleteProjectTask(selectedProject.id, deletingTask.id);
            setDeletingTask(null);
            if (selectedFarm) fetchProjectsAndZones(selectedFarm);
        }
    };
    
    const projectPhases = useMemo(() => {
        if (!selectedProject) return [];
        return [...new Set(selectedProject.tasks.map(t => t.phase))];
    }, [selectedProject]);

    if (loading && !selectedFarm) {
        return <div className="flex justify-center items-center h-full"><Spinner /></div>;
    }
    
    const varianceColor = selectedProject && selectedProject.budgetSummary.variance >= 0 ? 'border-green-500' : 'border-red-500';
    const varianceIcon = selectedProject && selectedProject.budgetSummary.variance >= 0 ? <TrendingUp className="text-green-500"/> : <TrendingUp className="text-red-500 rotate-180" />;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-3xl font-bold text-on-surface">Project Planning</h1>
                <div className="flex items-center space-x-2">
                     <select 
                        value={selectedProjectId || ''} 
                        onChange={e => setSelectedProjectId(e.target.value)}
                        className="p-2 border rounded-md bg-white text-sm w-full sm:w-auto"
                        disabled={projects.length === 0}
                    >
                        {projects.length > 0 ? (
                           projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)
                        ) : (
                            <option>No projects for this farm</option>
                        )}
                    </select>
                    <button onClick={() => handleOpenProjectModal(null)} disabled={!selectedFarm} className="flex items-center text-sm px-3 py-2 bg-primary text-white font-bold rounded-md hover:bg-primary-dark transition disabled:bg-slate-400"><Plus size={16} className="mr-1"/> New Project</button>
                </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
                {farms.map(farm => (
                    <button
                        key={farm.id}
                        onClick={() => setSelectedFarm(farm)}
                        className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${selectedFarm?.id === farm.id ? 'bg-primary text-white shadow' : 'bg-surface text-secondary hover:bg-green-100'}`}
                    >
                        {farm.name}
                    </button>
                ))}
            </div>

            {loading ? <div className="flex justify-center items-center h-64"><Spinner/></div> :
            selectedProject ? (
            <>
            <Card>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <div className="flex items-center space-x-2">
                             <h2 className="text-2xl font-bold text-on-surface">{selectedProject.name}</h2>
                             <button onClick={() => handleOpenProjectModal(selectedProject)} className="text-slate-500 hover:text-primary p-1 rounded-full" title="Edit Project Details"><Pencil size={16}/></button>
                        </div>
                        <p className="text-md text-secondary">{selectedProject.subTitle}</p>
                        {selectedProject.zoneId && (
                            <p className="text-sm text-primary mt-1 font-semibold">{zones.find(z => z.id === selectedProject.zoneId)?.name}</p>
                        )}
                        <div className="flex items-center space-x-6 mt-4 text-sm">
                            <div className="flex items-center"><User size={16} className="mr-2 text-secondary"/><strong>Lead:</strong><span className="ml-2">{selectedProject.lead}</span></div>
                            <div className="flex items-center"><Calendar size={16} className="mr-2 text-secondary"/><strong>Start:</strong><span className="ml-2">{new Date(selectedProject.startDate).toLocaleDateString()}</span></div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-4">
                        <KPICard title="Total Budget" value={formatCurrency(selectedProject.budgetSummary.budget, currency.symbol)} icon={<DollarSign className="text-blue-500"/>} color="border-blue-500" />
                        <KPICard title="Actual Spent" value={formatCurrency(selectedProject.budgetSummary.actual, currency.symbol)} icon={<DollarSign className="text-orange-500"/>} color="border-orange-500" />
                        <KPICard title="Under/Over" value={formatCurrency(selectedProject.budgetSummary.variance, currency.symbol)} icon={varianceIcon} color={varianceColor} />
                    </div>
                </div>
            </Card>

            <Card>
                 <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold flex items-center"><GitBranch size={20} className="mr-2 text-primary"/>Project Timeline & Costs</h2>
                    <button onClick={() => handleOpenTaskModal(null)} className="flex items-center text-sm px-3 py-1.5 bg-primary text-white rounded-md hover:bg-primary-dark transition"><Plus size={16} className="mr-1"/> Add Task</button>
                </div>
                <ul>
                    {selectedProject.tasks.map((task, index) => (
                        <TimelineItem key={task.id} task={task} isLast={index === selectedProject.tasks.length - 1} onEdit={handleOpenTaskModal} onDelete={setDeletingTask} />
                    ))}
                </ul>
            </Card>
            </>
            ) : (
                <Card className="text-center py-20">
                    <h2 className="text-xl font-semibold text-on-surface">No Projects Found</h2>
                    <p className="text-slate-500 mt-2">There are no projects for {selectedFarm?.name}. Create a new project to get started.</p>
                </Card>
            )}

            {isProjectModalOpen && selectedFarm && <ProjectModal project={editingProject} onClose={() => setIsProjectModalOpen(false)} onSave={handleSaveProject} farmId={selectedFarm.id} zones={zones} />}
            {isTaskModalOpen && <TaskModal task={editingTask} phases={projectPhases} onClose={() => {setIsTaskModalOpen(false); setEditingTask(null);}} onSave={handleSaveTask} />}
            {deletingTask && <ConfirmationModal onClose={() => setDeletingTask(null)} onConfirm={handleDeleteTask} title="Delete Task" message={`Are you sure you want to delete the task "${deletingTask.task}"? This action cannot be undone.`} />}
        </div>
    );
};


const ProjectModal: React.FC<{ project: ProjectPlan | null, onClose: () => void, onSave: (data: any) => void, farmId: string, zones: Zone[] }> = ({ project, onClose, onSave, farmId, zones }) => {
    const isEditing = !!project;
    const [formData, setFormData] = useState({
        name: project?.name || '',
        subTitle: project?.subTitle || '',
        lead: project?.lead || '',
        startDate: project?.startDate || new Date().toISOString().split('T')[0],
        zoneId: project?.zoneId || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({...prev, [e.target.name]: e.target.value }));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSave = { ...formData, farmId };
        onSave(isEditing ? { ...project, ...dataToSave } : dataToSave);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-lg">
                 <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Project Details' : 'Create New Project'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                 <div className="space-y-4">
                    <div><label className="text-sm font-medium">Project Name</label><input name="name" value={formData.name} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" /></div>
                    <div><label className="text-sm font-medium">Subtitle</label><input name="subTitle" value={formData.subTitle} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" /></div>
                     <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-sm font-medium">Project Lead</label><input name="lead" value={formData.lead} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" /></div>
                        <div><label className="text-sm font-medium">Start Date</label><input name="startDate" type="date" value={formData.startDate} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md" /></div>
                    </div>
                    <div>
                        <label className="text-sm font-medium">Zone (Optional)</label>
                        <select name="zoneId" value={formData.zoneId} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md bg-white">
                            <option value="">Farm-wide Project</option>
                            {zones.map(zone => <option key={zone.id} value={zone.id}>{zone.name}</option>)}
                        </select>
                    </div>
                 </div>
                 <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Create Project'}</button></div>
            </form>
        </div>
    );
};

const TaskModal: React.FC<{ task: ProjectTask | null, phases: string[], onClose: () => void, onSave: (data: any) => void }> = ({ task, phases, onClose, onSave }) => {
    const isEditing = !!task;
    const [formData, setFormData] = useState({
        phase: task?.phase || phases[0] || '',
        task: task?.task || '',
        fromDate: task?.fromDate || '',
        toDate: task?.toDate || '',
        labor: task?.labor || { count: 0, rate: 0, total: 0 },
        materials: task?.materials || { units: 0, rate: 0, total: 0 },
        fixedCost: task?.fixedCost || 0,
        income: task?.income || { units: 0, rate: 0, total: 0 },
        isMilestone: task?.isMilestone || false,
    });

    const [costTypes, setCostTypes] = useState({
        hasLabor: !!task?.labor,
        hasMaterials: !!task?.materials,
        hasFixedCost: !!task?.fixedCost,
        hasIncome: !!task?.income,
    });
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({...prev, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
    }

    const handleNestedChange = (section: 'labor' | 'materials' | 'income', e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        const numValue = parseFloat(value) || 0;
        setFormData(prev => {
            const newSection = { ...prev[section], [name]: numValue };
            if ('rate' in newSection && ('count' in newSection || 'units' in newSection)) {
                newSection.total = newSection.rate * (('count' in newSection) ? newSection.count : newSection.units);
            }
            return { ...prev, [section]: newSection };
        });
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const dataToSave: any = { ...formData, isMilestone: false };
        if (!costTypes.hasLabor) dataToSave.labor = undefined;
        if (!costTypes.hasMaterials) dataToSave.materials = undefined;
        if (!costTypes.hasFixedCost) dataToSave.fixedCost = undefined;
        if (!costTypes.hasIncome) dataToSave.income = undefined;
        
        // Simplified budget/actual calculation for mock
        dataToSave.budget = (dataToSave.labor?.total || 0) + (dataToSave.materials?.total || 0) + (dataToSave.fixedCost || 0);
        dataToSave.actual = dataToSave.budget;

        onSave(isEditing ? { ...task, ...dataToSave } : dataToSave);
    }
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center p-4">
            <form onSubmit={handleSubmit} className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-2xl">
                 <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{isEditing ? 'Edit Task' : 'Add New Task'}</h2><button type="button" onClick={onClose}><X size={24} /></button></div>
                 <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <div><label className="text-sm font-medium">Task / Description</label><input name="task" value={formData.task} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md"/></div>
                     <div className="grid grid-cols-3 gap-4">
                        <div><label className="text-sm font-medium">Phase</label><input list="phases" name="phase" value={formData.phase} onChange={handleChange} required className="mt-1 w-full p-2 border rounded-md"/><datalist id="phases">{phases.map(p => <option key={p} value={p}/>)}</datalist></div>
                        <div><label className="text-sm font-medium">From Date</label><input name="fromDate" type="date" value={formData.fromDate} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md"/></div>
                        <div><label className="text-sm font-medium">To Date</label><input name="toDate" type="date" value={formData.toDate} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md"/></div>
                    </div>
                     <div className="space-y-3 pt-3 border-t">
                        <div className="flex items-center"><input type="checkbox" id="hasLabor" checked={costTypes.hasLabor} onChange={e => setCostTypes(p => ({...p, hasLabor: e.target.checked}))} className="h-4 w-4"/><label htmlFor="hasLabor" className="ml-2 font-semibold">Labor Costs</label></div>
                        {costTypes.hasLabor && <div className="grid grid-cols-3 gap-2 pl-6">
                            <div><label className="text-xs">No. of Laborers</label><input name="count" type="number" value={formData.labor.count} onChange={e => handleNestedChange('labor', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Rate/Laborer</label><input name="rate" type="number" value={formData.labor.rate} onChange={e => handleNestedChange('labor', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Total</label><input name="total" type="number" value={formData.labor.total} readOnly className="w-full p-1.5 border rounded-md text-sm bg-slate-100"/></div>
                        </div>}

                        <div className="flex items-center"><input type="checkbox" id="hasMaterials" checked={costTypes.hasMaterials} onChange={e => setCostTypes(p => ({...p, hasMaterials: e.target.checked}))} className="h-4 w-4"/><label htmlFor="hasMaterials" className="ml-2 font-semibold">Material Costs</label></div>
                        {costTypes.hasMaterials && <div className="grid grid-cols-3 gap-2 pl-6">
                            <div><label className="text-xs">Units</label><input name="units" type="number" value={formData.materials.units} onChange={e => handleNestedChange('materials', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Rate/Unit</label><input name="rate" type="number" value={formData.materials.rate} onChange={e => handleNestedChange('materials', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Total</label><input name="total" type="number" value={formData.materials.total} readOnly className="w-full p-1.5 border rounded-md text-sm bg-slate-100"/></div>
                        </div>}
                        
                        <div className="flex items-center"><input type="checkbox" id="hasFixedCost" checked={costTypes.hasFixedCost} onChange={e => setCostTypes(p => ({...p, hasFixedCost: e.target.checked}))} className="h-4 w-4"/><label htmlFor="hasFixedCost" className="ml-2 font-semibold">Fixed Costs</label></div>
                        {costTypes.hasFixedCost && <div className="pl-6"><input name="fixedCost" type="number" value={formData.fixedCost} onChange={handleChange} className="w-1/3 p-1.5 border rounded-md text-sm"/></div>}
                        
                         <div className="flex items-center"><input type="checkbox" id="hasIncome" checked={costTypes.hasIncome} onChange={e => setCostTypes(p => ({...p, hasIncome: e.target.checked}))} className="h-4 w-4"/><label htmlFor="hasIncome" className="ml-2 font-semibold">Income</label></div>
                        {costTypes.hasIncome && <div className="grid grid-cols-3 gap-2 pl-6">
                            <div><label className="text-xs">Units Sold</label><input name="units" type="number" value={formData.income.units} onChange={e => handleNestedChange('income', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Rate/Unit</label><input name="rate" type="number" value={formData.income.rate} onChange={e => handleNestedChange('income', e)} className="w-full p-1.5 border rounded-md text-sm"/></div>
                            <div><label className="text-xs">Total</label><input name="total" type="number" value={formData.income.total} readOnly className="w-full p-1.5 border rounded-md text-sm bg-slate-100"/></div>
                        </div>}
                    </div>
                 </div>
                 <div className="mt-6 flex justify-end space-x-3"><button type="button" onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200">Cancel</button><button type="submit" className="px-4 py-2 rounded-md bg-primary text-white">{isEditing ? 'Save Changes' : 'Add Task'}</button></div>
            </form>
        </div>
    );
};

const ConfirmationModal: React.FC<{ onClose: () => void, onConfirm: () => void, title: string, message: string }> = ({ onClose, onConfirm, title, message }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
        <div className="bg-surface rounded-lg shadow-xl p-6 w-full max-w-sm">
            <div className="flex items-center">
                <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
                <h2 className="text-lg font-bold text-on-surface">{title}</h2>
            </div>
            <p className="text-sm text-slate-600 mt-2">{message}</p>
            <div className="mt-6 flex justify-end space-x-3">
                <button onClick={onClose} className="px-4 py-2 rounded-md bg-slate-200 font-semibold text-slate-700 hover:bg-slate-300">Cancel</button>
                <button onClick={onConfirm} className="px-4 py-2 rounded-md bg-red-600 font-semibold text-white hover:bg-red-700">Confirm Delete</button>
            </div>
        </div>
    </div>
);