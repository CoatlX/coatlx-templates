import { useState } from 'react';
import { ChevronDown, ChevronRight, CheckSquare, Square, Minus } from 'lucide-react';
import { cn } from '../utils';

export type Permission = {
    id: number;
    name: string;
    codename: string;
    app_label: string;
    model: string;
};

type AppGroup = {
    app_label: string;
    models: {
        model: string;
        permissions: Permission[];
    }[];
};

type Props = {
    allPermissions: Permission[];
    selectedIds: number[];
    onChange: (ids: number[]) => void;
};

function groupPermissions(perms: Permission[]): AppGroup[] {
    const map: Record<string, Record<string, Permission[]>> = {};
    for (const p of perms) {
        if (!map[p.app_label]) map[p.app_label] = {};
        if (!map[p.app_label][p.model]) map[p.app_label][p.model] = [];
        map[p.app_label][p.model].push(p);
    }
    return Object.entries(map).map(([app_label, models]) => ({
        app_label,
        models: Object.entries(models).map(([model, permissions]) => ({ model, permissions })),
    }));
}

type ModelRowProps = {
    model: string;
    permissions: Permission[];
    selectedIds: number[];
    onToggle: (id: number) => void;
    onToggleAll: (ids: number[], select: boolean) => void;
};

function ModelRow({ model, permissions, selectedIds, onToggle, onToggleAll }: ModelRowProps) {
    const ids = permissions.map(p => p.id);
    const selected = ids.filter(id => selectedIds.includes(id));
    const allSelected = selected.length === ids.length;
    const someSelected = selected.length > 0 && !allSelected;

    return (
        <div className="ml-4 mb-2">
            <div className="flex items-center gap-2 mb-1">
                <button
                    type="button"
                    onClick={() => onToggleAll(ids, !allSelected)}
                    className="text-neutral-400 hover:text-brand-primary transition-colors"
                >
                    {allSelected ? <CheckSquare size={14} className="text-brand-primary" /> : someSelected ? <Minus size={14} className="text-orange-400" /> : <Square size={14} />}
                </button>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">{model}</span>
            </div>
            <div className="grid grid-cols-2 gap-1 ml-5">
                {permissions.map(perm => {
                    const checked = selectedIds.includes(perm.id);
                    return (
                        <label key={perm.id} className={cn(
                            "flex items-center gap-2 px-2 py-1.5 border cursor-pointer transition-all text-[10px] font-bold",
                            checked ? "border-brand-primary bg-brand-primary/5 text-neutral-900" : "border-neutral-100 hover:border-neutral-300 text-neutral-500"
                        )}>
                            <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => onToggle(perm.id)}
                                className="accent-brand-primary h-3 w-3 shrink-0"
                            />
                            <span className="truncate">{perm.name}</span>
                        </label>
                    );
                })}
            </div>
        </div>
    );
}

export default function PermissionPicker({ allPermissions, selectedIds, onChange }: Props) {
    const [openApps, setOpenApps] = useState<Record<string, boolean>>({});
    const groups = groupPermissions(allPermissions);

    const toggle = (id: number) => {
        onChange(selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id]);
    };

    const toggleAll = (ids: number[], select: boolean) => {
        if (select) onChange([...new Set([...selectedIds, ...ids])]);
        else onChange(selectedIds.filter(id => !ids.includes(id)));
    };

    const toggleApp = (app: string) => setOpenApps(p => ({ ...p, [app]: !p[app] }));

    const appAllIds = (g: AppGroup) => g.models.flatMap(m => m.permissions.map(p => p.id));

    return (
        <div className="border-2 border-neutral-200 max-h-80 overflow-y-auto">
            {groups.map(g => {
                const allIds = appAllIds(g);
                const selCount = allIds.filter(id => selectedIds.includes(id)).length;
                const allSel = selCount === allIds.length;
                const someSel = selCount > 0 && !allSel;
                const open = !!openApps[g.app_label];

                return (
                    <div key={g.app_label} className="border-b border-neutral-100 last:border-0">
                        <div className={cn(
                            "flex items-center gap-2 px-3 py-2 cursor-pointer transition-colors",
                            open ? "bg-neutral-950" : "hover:bg-neutral-50"
                        )}>
                            <button type="button" onClick={() => toggleAll(allIds, !allSel)} className="shrink-0">
                                {allSel ? <CheckSquare size={15} className="text-brand-primary" /> : someSel ? <Minus size={15} className="text-orange-400" /> : <Square size={15} className={open ? "text-neutral-500" : "text-neutral-400"} />}
                            </button>
                            <button type="button" onClick={() => toggleApp(g.app_label)} className="flex-1 flex items-center gap-2 text-left">
                                <span className={cn("text-[11px] font-black uppercase tracking-widest flex-1", open ? "text-white" : "text-neutral-700")}>
                                    {g.app_label}
                                </span>
                                <span className="text-[9px] font-bold text-neutral-400">{selCount}/{allIds.length}</span>
                                {open ? <ChevronDown size={13} className="text-neutral-400" /> : <ChevronRight size={13} className="text-neutral-400" />}
                            </button>
                        </div>

                        {open && (
                            <div className="py-2 bg-neutral-50">
                                {g.models.map(m => (
                                    <ModelRow
                                        key={m.model}
                                        model={m.model}
                                        permissions={m.permissions}
                                        selectedIds={selectedIds}
                                        onToggle={toggle}
                                        onToggleAll={toggleAll}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
