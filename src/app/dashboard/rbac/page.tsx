'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Plus, Save, Loader2, Check } from 'lucide-react';
import api from '@/lib/api';

interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

interface Permission {
    id: number;
    name: string;
}

export default function RBACManagementPage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<number | null>(null);

    useEffect(() => {
        fetchRBACData();
    }, []);

    const fetchRBACData = async () => {
        try {
            const [rolesRes, permsRes] = await Promise.all([
                api.get('/roles'),
                api.get('/permissions')
            ]);
            
            if (rolesRes.data.success) {
                setRoles(rolesRes.data.data);
            }
            if (permsRes.data.success) {
                setAllPermissions(permsRes.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch RBAC data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePermission = (roleId: number, permissionName: string) => {
        setRoles(roles.map(role => {
            if (role.id === roleId) {
                const hasPermission = role.permissions.some(p => p.name === permissionName);
                if (hasPermission) {
                    return {
                        ...role,
                        permissions: role.permissions.filter(p => p.name !== permissionName)
                    };
                } else {
                    const permObj = allPermissions.find(p => p.name === permissionName);
                    return {
                        ...role,
                        permissions: [...role.permissions, permObj!]
                    };
                }
            }
            return role;
        }));
    };

    const saveRolePermissions = async (role: Role) => {
        setSaving(role.id);
        try {
            const payload = {
                permissions: role.permissions.map(p => p.name)
            };
            await api.post(`/roles/${role.name}/assign`, payload);
        } catch (error) {
            console.error('Failed to save permissions', error);
            // Optionally revert UI on failure
        } finally {
            setSaving(null);
            // Re-fetch to sync
            fetchRBACData();
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Shield className="w-6 h-6 text-blue-500" />
                        Role-Based Access Control
                    </h1>
                    <p className="text-slate-400 mt-1">Manage roles and their assigned permissions across the portal.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roles.map((role) => (
                    <motion.div 
                        key={role.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass rounded-2xl p-6 relative overflow-hidden group"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-white capitalize">{role.name}</h2>
                            <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium">
                                {role.permissions.length} Permissions
                            </span>
                        </div>

                        {role.name === 'Super Admin' ? (
                            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50 text-center text-slate-400 text-sm">
                                Super Admins implicitly have all system permissions. Restrictions do not apply here.
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {allPermissions.map((perm) => {
                                    const isAssigned = role.permissions.some(p => p.id === perm.id);
                                    return (
                                        <div 
                                            key={perm.id}
                                            onClick={() => handleTogglePermission(role.id, perm.name)}
                                            className={`
                                                flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors border
                                                ${isAssigned 
                                                    ? 'bg-blue-500/10 border-blue-500/30' 
                                                    : 'bg-slate-900/50 border-slate-700 hover:border-slate-600'}
                                            `}
                                        >
                                            <span className={`text-sm ${isAssigned ? 'text-blue-400 font-medium' : 'text-slate-400'}`}>
                                                {perm.name}
                                            </span>
                                            <div className={`
                                                w-5 h-5 rounded border flex items-center justify-center transition-colors
                                                ${isAssigned ? 'bg-blue-500 border-blue-500' : 'border-slate-600 bg-transparent'}
                                            `}>
                                                {isAssigned && <Check className="w-3 h-3 text-white" />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {role.name !== 'Super Admin' && (
                            <button
                                onClick={() => saveRolePermissions(role)}
                                disabled={saving === role.id}
                                className="w-full mt-6 btn-primary py-3 flex items-center justify-center gap-2 text-sm font-medium"
                            >
                                {saving === role.id ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        )}
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
