import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Settings,
    Shield,
    Users,
    Ban,
    CheckCircle,
    AlertTriangle,
    Save,
    Eye,
    EyeOff,
    Plus,
    Trash2,
    GraduationCap,
    Briefcase,
    TrendingUp,
    Clock,
    FileText,
    Bell,
    ChevronDown,
    ChevronUp,
    Search,
    Filter,
    UserX,
    UserCheck,
    Info,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';

import api from "@/lib/api";

const defaultPolicy = {
    autoOptOutOnPlacement: true,
    autoOptOutPackageThreshold: null,
    allowHigherPackageApply: true,
    higherPackageMinDiff: 2.0,
    dreamPackageThreshold: 10.0,
    superDreamThreshold: 20.0,
    allowDreamAfterNormal: true,
    allowSuperDreamAfterDream: true,
    minCGPA: 6.0,
    minTenthPercent: 60,
    minTwelfthPercent: 60,
    maxBacklogs: 0,
    minAttendance: 75,
    maxActiveApplications: 10,
    maxOffersHoldable: 2,
    offerResponseDeadlineDays: 7,
    allowedDepartments: [],
    allowedYears: [3, 4],
    notifyOnNewDrive: true,
    notifyOnEligibility: true,
    notifyOnDeadline: true,
    policyDocument: null,
    customRules: '',
    isPublished: true,
};

const departments = [
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Electrical',
    'Mechanical',
    'Civil',
    'Chemical',
    'Biotechnology',
];

const overrideTypeLabels: Record<string, { label: string; color: string; icon: any }> = {
    ALLOW_AFTER_PLACEMENT: { label: 'Allow After Placement', color: 'bg-green-100 text-green-700', icon: UserCheck },
    WAIVE_ELIGIBILITY: { label: 'Waive Eligibility', color: 'bg-blue-100 text-blue-700', icon: Shield },
    BLOCK_STUDENT: { label: 'Block Student', color: 'bg-red-100 text-red-700', icon: UserX },
    ALLOW_EXTRA_APPLICATION: { label: 'Extra Application', color: 'bg-purple-100 text-purple-700', icon: Plus },
    CUSTOM_DEADLINE: { label: 'Custom Deadline', color: 'bg-orange-100 text-orange-700', icon: Clock },
};

const PlacementPolicy: React.FC = () => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('rules');
    const [policy, setPolicy] = useState(defaultPolicy);
    const [overrides, setOverrides] = useState<any[]>([]);
    const [showAddOverride, setShowAddOverride] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        // Fetch policy and overrides
        // In a real implementation:
        // api.get('/college/policy').then(...)
    }, []);

    // Override form
    const [newOverride, setNewOverride] = useState({
        studentId: '',
        studentSearch: '',
        overrideType: '',
        reason: '',
        validUntil: '',
    });

    const updatePolicy = (key: string, value: any) => {
        setPolicy({ ...policy, [key]: value });
        setHasChanges(true);
    };

    const handleSavePolicy = () => {
        // API call would go here
        toast({ title: 'Policy saved successfully!' });
        setHasChanges(false);
    };

    const handlePublishToggle = () => {
        updatePolicy('isPublished', !policy.isPublished);
        toast({
            title: policy.isPublished ? 'Policy unpublished' : 'Policy published',
            description: policy.isPublished
                ? 'Students will no longer see the placement rules'
                : 'Students can now view the placement rules',
        });
    };

    const handleAddOverride = () => {
        if (!newOverride.overrideType || !newOverride.reason) return;

        const override = {
            id: Date.now().toString(),
            student: {
                user: { name: 'New Student', email: 'student@college.ac.in' },
                rollNumber: 'COL/2021/XXX'
            },
            overrideType: newOverride.overrideType,
            reason: newOverride.reason,
            isActive: true,
            createdAt: new Date().toISOString().split('T')[0],
            validUntil: newOverride.validUntil || null,
        };

        setOverrides([override, ...overrides]);
        setNewOverride({ studentId: '', studentSearch: '', overrideType: '', reason: '', validUntil: '' });
        setShowAddOverride(false);
        toast({ title: 'Override created successfully!' });
    };

    const handleDeleteOverride = (id: string) => {
        setOverrides(overrides.filter(o => o.id !== id));
        toast({ title: 'Override removed' });
    };

    return (
        <>
            <div className="space-y-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Placement Policy
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Configure placement rules and manage student exceptions
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handlePublishToggle}
                            className="gap-2"
                        >
                            {policy.isPublished ? (
                                <>
                                    <EyeOff className="w-4 h-4" /> Unpublish
                                </>
                            ) : (
                                <>
                                    <Eye className="w-4 h-4" /> Publish
                                </>
                            )}
                        </Button>
                        <Button
                            onClick={handleSavePolicy}
                            disabled={!hasChanges}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white gap-2"
                        >
                            <Save className="w-4 h-4" />
                            Save Changes
                        </Button>
                    </div>
                </motion.div>

                {/* Status Banner */}
                {hasChanges && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center gap-3"
                    >
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        <span className="text-amber-800">You have unsaved changes</span>
                    </motion.div>
                )}

                {/* Main Content */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl shadow">
                        <TabsTrigger value="rules" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg">
                            <Shield className="w-4 h-4 mr-2" /> Policy Rules
                        </TabsTrigger>
                        <TabsTrigger value="overrides" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg">
                            <Users className="w-4 h-4 mr-2" /> Student Overrides
                        </TabsTrigger>
                        <TabsTrigger value="preview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white rounded-lg">
                            <Eye className="w-4 h-4 mr-2" /> Student Preview
                        </TabsTrigger>
                    </TabsList>

                    {/* Policy Rules Tab */}
                    <TabsContent value="rules" className="space-y-6">
                        <Accordion type="multiple" defaultValue={['opt-out', 'eligibility']} className="space-y-4">
                            {/* Auto Opt-Out Rules */}
                            <AccordionItem value="opt-out" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                                                <Ban className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Auto Opt-Out Rules</h3>
                                                <p className="text-sm text-gray-500">Configure automatic withdrawal after placement</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Auto opt-out on placement</Label>
                                                    <p className="text-sm text-gray-500">
                                                        Student automatically withdrawn from all drives after accepting an offer
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={policy.autoOptOutOnPlacement}
                                                    onCheckedChange={(checked) => updatePolicy('autoOptOutOnPlacement', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Allow higher package applications</Label>
                                                    <p className="text-sm text-gray-500">
                                                        Placed students can apply for significantly higher packages
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={policy.allowHigherPackageApply}
                                                    onCheckedChange={(checked) => updatePolicy('allowHigherPackageApply', checked)}
                                                />
                                            </div>

                                            {policy.allowHigherPackageApply && (
                                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg space-y-3">
                                                    <Label>Minimum package difference (LPA)</Label>
                                                    <div className="flex items-center gap-4">
                                                        <Slider
                                                            value={[policy.higherPackageMinDiff]}
                                                            onValueChange={([v]) => updatePolicy('higherPackageMinDiff', v)}
                                                            min={0.5}
                                                            max={10}
                                                            step={0.5}
                                                            className="flex-1"
                                                        />
                                                        <span className="w-16 text-center font-semibold">
                                                            ₹{policy.higherPackageMinDiff} L
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500">
                                                        Student must apply for package at least ₹{policy.higherPackageMinDiff} LPA higher than current offer
                                                    </p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Package Thresholds */}
                            <AccordionItem value="packages" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center">
                                                <TrendingUp className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Package Thresholds</h3>
                                                <p className="text-sm text-gray-500">Define Dream and Super Dream package levels</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-3">
                                                    <Label>Dream Package Threshold (LPA)</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.dreamPackageThreshold}
                                                        onChange={(e) => updatePolicy('dreamPackageThreshold', parseFloat(e.target.value))}
                                                        step={0.5}
                                                    />
                                                    <p className="text-xs text-gray-500">
                                                        Companies offering ≥ ₹{policy.dreamPackageThreshold} LPA are Dream companies
                                                    </p>
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Super Dream Package Threshold (LPA)</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.superDreamThreshold}
                                                        onChange={(e) => updatePolicy('superDreamThreshold', parseFloat(e.target.value))}
                                                        step={0.5}
                                                    />
                                                    <p className="text-xs text-gray-500">
                                                        Companies offering ≥ ₹{policy.superDreamThreshold} LPA are Super Dream
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Allow Dream after Normal placement</Label>
                                                    <p className="text-sm text-gray-500">
                                                        Students placed in normal company can apply for Dream
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={policy.allowDreamAfterNormal}
                                                    onCheckedChange={(checked) => updatePolicy('allowDreamAfterNormal', checked)}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Allow Super Dream after Dream</Label>
                                                    <p className="text-sm text-gray-500">
                                                        Students in Dream company can apply for Super Dream
                                                    </p>
                                                </div>
                                                <Switch
                                                    checked={policy.allowSuperDreamAfterDream}
                                                    onCheckedChange={(checked) => updatePolicy('allowSuperDreamAfterDream', checked)}
                                                />
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Eligibility Criteria */}
                            <AccordionItem value="eligibility" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
                                                <GraduationCap className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Eligibility Criteria</h3>
                                                <p className="text-sm text-gray-500">Set minimum academic requirements</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <div className="space-y-3">
                                                    <Label>Minimum CGPA</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.minCGPA}
                                                        onChange={(e) => updatePolicy('minCGPA', parseFloat(e.target.value))}
                                                        step={0.1}
                                                        min={0}
                                                        max={10}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Minimum 10th %</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.minTenthPercent}
                                                        onChange={(e) => updatePolicy('minTenthPercent', parseFloat(e.target.value))}
                                                        min={0}
                                                        max={100}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Minimum 12th %</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.minTwelfthPercent}
                                                        onChange={(e) => updatePolicy('minTwelfthPercent', parseFloat(e.target.value))}
                                                        min={0}
                                                        max={100}
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-3">
                                                    <Label>Maximum Active Backlogs</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.maxBacklogs}
                                                        onChange={(e) => updatePolicy('maxBacklogs', parseInt(e.target.value))}
                                                        min={0}
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Minimum Attendance %</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.minAttendance}
                                                        onChange={(e) => updatePolicy('minAttendance', parseFloat(e.target.value))}
                                                        min={0}
                                                        max={100}
                                                    />
                                                </div>
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Application Limits */}
                            <AccordionItem value="limits" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                                <Briefcase className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Application Limits</h3>
                                                <p className="text-sm text-gray-500">Set limits on applications and offers</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <div className="space-y-3">
                                                    <Label>Max Active Applications</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.maxActiveApplications}
                                                        onChange={(e) => updatePolicy('maxActiveApplications', parseInt(e.target.value))}
                                                        min={1}
                                                    />
                                                    <p className="text-xs text-gray-500">
                                                        Students can have up to {policy.maxActiveApplications} pending applications
                                                    </p>
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Max Holdable Offers</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.maxOffersHoldable}
                                                        onChange={(e) => updatePolicy('maxOffersHoldable', parseInt(e.target.value))}
                                                        min={1}
                                                    />
                                                    <p className="text-xs text-gray-500">
                                                        Students can hold up to {policy.maxOffersHoldable} offers simultaneously
                                                    </p>
                                                </div>
                                                <div className="space-y-3">
                                                    <Label>Offer Response Deadline (days)</Label>
                                                    <Input
                                                        type="number"
                                                        value={policy.offerResponseDeadlineDays}
                                                        onChange={(e) => updatePolicy('offerResponseDeadlineDays', parseInt(e.target.value))}
                                                        min={1}
                                                    />
                                                    <p className="text-xs text-gray-500">
                                                        Students must respond within {policy.offerResponseDeadlineDays} days
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Branch/Year Restrictions */}
                            <AccordionItem value="restrictions" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                                                <Filter className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Branch & Year Restrictions</h3>
                                                <p className="text-sm text-gray-500">Restrict placements to specific departments/years</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="space-y-3">
                                                <Label>Allowed Departments (leave empty for all)</Label>
                                                <div className="flex flex-wrap gap-2">
                                                    {departments.map(dept => (
                                                        <button
                                                            key={dept}
                                                            onClick={() => {
                                                                const current = policy.allowedDepartments;
                                                                const updated = current.includes(dept)
                                                                    ? current.filter(d => d !== dept)
                                                                    : [...current, dept];
                                                                updatePolicy('allowedDepartments', updated);
                                                            }}
                                                            className={`px-3 py-1.5 rounded-full text-sm transition-all ${policy.allowedDepartments.includes(dept)
                                                                ? 'bg-purple-500 text-white'
                                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                                }`}
                                                        >
                                                            {dept}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label>Allowed Years</Label>
                                                <div className="flex gap-3">
                                                    {[1, 2, 3, 4, 5].map(year => (
                                                        <button
                                                            key={year}
                                                            onClick={() => {
                                                                const current = policy.allowedYears;
                                                                const updated = current.includes(year)
                                                                    ? current.filter(y => y !== year)
                                                                    : [...current, year];
                                                                updatePolicy('allowedYears', updated);
                                                            }}
                                                            className={`w-12 h-12 rounded-lg text-lg font-semibold transition-all ${policy.allowedYears.includes(year)
                                                                ? 'bg-purple-500 text-white'
                                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                                }`}
                                                        >
                                                            {year}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Notifications */}
                            <AccordionItem value="notifications" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                                                <Bell className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Notification Settings</h3>
                                                <p className="text-sm text-gray-500">Configure automatic student notifications</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-4">
                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">New Drive Notifications</Label>
                                                    <p className="text-sm text-gray-500">Notify students when new drives are posted</p>
                                                </div>
                                                <Switch
                                                    checked={policy.notifyOnNewDrive}
                                                    onCheckedChange={(checked) => updatePolicy('notifyOnNewDrive', checked)}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Eligibility Notifications</Label>
                                                    <p className="text-sm text-gray-500">Notify when eligibility status changes</p>
                                                </div>
                                                <Switch
                                                    checked={policy.notifyOnEligibility}
                                                    onCheckedChange={(checked) => updatePolicy('notifyOnEligibility', checked)}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
                                                <div>
                                                    <Label className="text-base">Deadline Reminders</Label>
                                                    <p className="text-sm text-gray-500">Remind students about approaching deadlines</p>
                                                </div>
                                                <Switch
                                                    checked={policy.notifyOnDeadline}
                                                    onCheckedChange={(checked) => updatePolicy('notifyOnDeadline', checked)}
                                                />
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>

                            {/* Custom Rules */}
                            <AccordionItem value="custom" className="border-0">
                                <Card className="border-0 shadow-lg overflow-hidden">
                                    <AccordionTrigger className="px-6 py-4 hover:no-underline">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-500 to-slate-500 flex items-center justify-center">
                                                <FileText className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="text-left">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">Custom Rules & Document</h3>
                                                <p className="text-sm text-gray-500">Add additional rules and policy document</p>
                                            </div>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <CardContent className="pt-0 space-y-6">
                                            <div className="space-y-3">
                                                <Label>Additional Rules (displayed to students)</Label>
                                                <Textarea
                                                    placeholder="Enter any additional placement rules that students should know..."
                                                    value={policy.customRules}
                                                    onChange={(e) => updatePolicy('customRules', e.target.value)}
                                                    rows={5}
                                                />
                                            </div>
                                            <div className="space-y-3">
                                                <Label>Policy Document URL</Label>
                                                <Input
                                                    placeholder="https://drive.google.com/..."
                                                    value={policy.policyDocument || ''}
                                                    onChange={(e) => updatePolicy('policyDocument', e.target.value)}
                                                />
                                                <p className="text-xs text-gray-500">
                                                    Link to the official placement policy PDF
                                                </p>
                                            </div>
                                        </CardContent>
                                    </AccordionContent>
                                </Card>
                            </AccordionItem>
                        </Accordion>
                    </TabsContent>

                    {/* Student Overrides Tab */}
                    <TabsContent value="overrides" className="space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Student Overrides</CardTitle>
                                    <CardDescription>Manage exceptions for individual students</CardDescription>
                                </div>
                                <Dialog open={showAddOverride} onOpenChange={setShowAddOverride}>
                                    <DialogTrigger asChild>
                                        <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white gap-2">
                                            <Plus className="w-4 h-4" /> Add Override
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-lg">
                                        <DialogHeader>
                                            <DialogTitle>Create Student Override</DialogTitle>
                                            <DialogDescription>
                                                Grant or restrict special permissions for a student
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 py-4">
                                            <div className="space-y-2">
                                                <Label>Search Student</Label>
                                                <Input
                                                    placeholder="Search by name, roll number, or email..."
                                                    value={newOverride.studentSearch}
                                                    onChange={(e) => setNewOverride({ ...newOverride, studentSearch: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Override Type</Label>
                                                <Select
                                                    value={newOverride.overrideType}
                                                    onValueChange={(v) => setNewOverride({ ...newOverride, overrideType: v })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select override type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="ALLOW_AFTER_PLACEMENT">Allow After Placement</SelectItem>
                                                        <SelectItem value="WAIVE_ELIGIBILITY">Waive Eligibility Criteria</SelectItem>
                                                        <SelectItem value="BLOCK_STUDENT">Block from All Drives</SelectItem>
                                                        <SelectItem value="ALLOW_EXTRA_APPLICATION">Allow Extra Applications</SelectItem>
                                                        <SelectItem value="CUSTOM_DEADLINE">Custom Deadline</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Reason *</Label>
                                                <Textarea
                                                    placeholder="Explain why this override is needed..."
                                                    value={newOverride.reason}
                                                    onChange={(e) => setNewOverride({ ...newOverride, reason: e.target.value })}
                                                    rows={3}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Valid Until (optional)</Label>
                                                <Input
                                                    type="date"
                                                    value={newOverride.validUntil}
                                                    onChange={(e) => setNewOverride({ ...newOverride, validUntil: e.target.value })}
                                                />
                                                <p className="text-xs text-gray-500">Leave empty for permanent override</p>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button variant="outline" onClick={() => setShowAddOverride(false)}>Cancel</Button>
                                            <Button onClick={handleAddOverride}>Create Override</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {overrides.map((override) => {
                                        const typeInfo = overrideTypeLabels[override.overrideType];
                                        const TypeIcon = typeInfo.icon;

                                        return (
                                            <motion.div
                                                key={override.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="group flex items-start gap-4 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all"
                                            >
                                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeInfo.color}`}>
                                                    <TypeIcon className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                                                {override.student.user.name}
                                                            </h3>
                                                            <p className="text-sm text-gray-500">
                                                                {override.student.rollNumber} • {override.student.user.email}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
                                                            <button
                                                                onClick={() => handleDeleteOverride(override.id)}
                                                                className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-50 rounded transition-all"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{override.reason}</p>
                                                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                                        <span>Created: {override.createdAt}</span>
                                                        {override.validUntil && <span>Expires: {override.validUntil}</span>}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}

                                    {overrides.length === 0 && (
                                        <div className="text-center py-12 text-gray-500">
                                            <Users className="w-12 h-12 mx-auto mb-4 opacity-30" />
                                            <p>No student overrides yet</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Student Preview Tab */}
                    <TabsContent value="preview" className="space-y-6">
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900">
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Info className="w-5 h-5 text-blue-500" />
                                    <CardTitle>Student View Preview</CardTitle>
                                </div>
                                <CardDescription>
                                    This is how students will see the placement policy
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Rules Summary for Students */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                                            <GraduationCap className="w-4 h-4 text-blue-500" />
                                            Eligibility Criteria
                                        </h4>
                                        <ul className="space-y-2 text-sm">
                                            <li>• Minimum CGPA: <strong>{policy.minCGPA}</strong></li>
                                            <li>• Minimum 10th %: <strong>{policy.minTenthPercent}%</strong></li>
                                            <li>• Minimum 12th %: <strong>{policy.minTwelfthPercent}%</strong></li>
                                            <li>• Maximum Backlogs: <strong>{policy.maxBacklogs}</strong></li>
                                            {policy.minAttendance > 0 && (
                                                <li>• Minimum Attendance: <strong>{policy.minAttendance}%</strong></li>
                                            )}
                                        </ul>
                                    </div>

                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                                            <TrendingUp className="w-4 h-4 text-green-500" />
                                            Package Categories
                                        </h4>
                                        <ul className="space-y-2 text-sm">
                                            <li>• Normal: Below <strong>₹{policy.dreamPackageThreshold} LPA</strong></li>
                                            <li>• Dream: ≥ <strong>₹{policy.dreamPackageThreshold} LPA</strong></li>
                                            <li>• Super Dream: ≥ <strong>₹{policy.superDreamThreshold} LPA</strong></li>
                                        </ul>
                                    </div>

                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                                            <Ban className="w-4 h-4 text-red-500" />
                                            Opt-Out Rules
                                        </h4>
                                        <ul className="space-y-2 text-sm">
                                            {policy.autoOptOutOnPlacement ? (
                                                <li>• Auto opt-out after placement: <strong>Yes</strong></li>
                                            ) : (
                                                <li>• Auto opt-out after placement: <strong>No</strong></li>
                                            )}
                                            {policy.allowDreamAfterNormal && (
                                                <li>• Can apply for Dream after normal: <strong>Yes</strong></li>
                                            )}
                                            {policy.allowHigherPackageApply && (
                                                <li>• Higher package applications: <strong>+₹{policy.higherPackageMinDiff} LPA min</strong></li>
                                            )}
                                        </ul>
                                    </div>

                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                                            <Briefcase className="w-4 h-4 text-purple-500" />
                                            Application Limits
                                        </h4>
                                        <ul className="space-y-2 text-sm">
                                            <li>• Max active applications: <strong>{policy.maxActiveApplications}</strong></li>
                                            <li>• Max offers holdable: <strong>{policy.maxOffersHoldable}</strong></li>
                                            <li>• Offer response deadline: <strong>{policy.offerResponseDeadlineDays} days</strong></li>
                                        </ul>
                                    </div>
                                </div>

                                {policy.customRules && (
                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg">
                                        <h4 className="font-semibold mb-3">Additional Rules</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                                            {policy.customRules}
                                        </p>
                                    </div>
                                )}

                                {policy.policyDocument && (
                                    <a
                                        href={policy.policyDocument}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 text-blue-600 hover:underline"
                                    >
                                        <FileText className="w-4 h-4" />
                                        View Full Policy Document
                                    </a>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
};

export default PlacementPolicy;
