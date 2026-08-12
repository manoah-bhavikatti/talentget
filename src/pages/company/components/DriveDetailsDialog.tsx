import React from 'react';
import { formatCgpa } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
    Calendar,
    MapPin,
    Briefcase,
    Users,
    GraduationCap,
    Clock,
    Layout,
    FileDown,
    ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface DriveDetailsDialogProps {
    drive: any;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export const DriveDetailsDialog: React.FC<DriveDetailsDialogProps> = ({ drive, open, onOpenChange }) => {
    if (!drive) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <DialogTitle className="text-2xl font-bold">{drive.title}</DialogTitle>
                            <DialogDescription className="text-base mt-1">
                                {drive.companyName} • {drive.industry}
                            </DialogDescription>
                        </div>
                        <Badge className={
                            drive.status === 'UPCOMING' ? 'bg-blue-100 text-blue-700' :
                                drive.status === 'ONGOING' ? 'bg-green-100 text-green-700' :
                                    drive.status === 'COMPLETED' ? 'bg-purple-100 text-purple-700' :
                                        'bg-gray-100 text-gray-700'
                        }>
                            {drive.status}
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Key Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Drive Date
                            </span>
                            <span className="text-sm font-semibold">
                                {drive.driveDate ? format(new Date(drive.driveDate), 'MMM d, yyyy') : 'N/A'}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Deadline
                            </span>
                            <span className="text-sm font-semibold">
                                {drive.lastDateToApply ? format(new Date(drive.lastDateToApply), 'MMM d, yyyy') : 'N/A'}
                            </span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> Location
                            </span>
                            <span className="text-sm font-semibold">{drive.location || 'Remote'}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Layout className="w-3 h-3" /> Mode
                            </span>
                            <span className="text-sm font-semibold">{drive.driveMode}</span>
                        </div>
                    </div>

                    <Separator />

                    {/* Description */}
                    <div>
                        <h4 className="text-sm font-bold mb-2 flex items-center gap-2">
                            Description
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line leading-relaxed">
                            {drive.description || "No description provided."}
                        </p>
                    </div>

                    {/* Roles */}
                    <div>
                        <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-purple-600" /> Open Positions
                        </h4>
                        <div className="grid gap-3">
                            {drive.roles?.map((role: any) => (
                                <div key={role.id} className="p-3 rounded-lg border border-border/50 bg-muted/30">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold">{role.title}</p>
                                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                                {role.description}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-bold text-primary">₹ {role.package} LPA</p>
                                            <p className="text-[10px] text-muted-foreground">Fixed Package</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Eligibility */}
                    <div>
                        <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-purple-600" /> Target Audience & Eligibility
                        </h4>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 rounded-lg bg-blue-50/50 dark:bg-blue-900/10">
                                    <p className="text-xs text-muted-foreground">Min. CGPA</p>
                                    <p className="font-bold text-lg">{formatCgpa(drive.minCGPA, "0.00")}</p>
                                </div>
                                <div className="p-3 rounded-lg bg-purple-50/50 dark:bg-purple-900/10">
                                    <p className="text-xs text-muted-foreground">Max. Backlogs</p>
                                    <p className="font-bold text-lg">{drive.maxBacklogs || 0}</p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground mb-2">Allowed Departments</p>
                                <div className="flex flex-wrap gap-2">
                                    {drive.allowedDepartments?.map((dept: string) => (
                                        <Badge key={dept} variant="secondary" className="font-normal">
                                            {dept}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground mb-2">Required Skills</p>
                                <div className="flex flex-wrap gap-2">
                                    {drive.requiredSkills?.map((skill: string) => (
                                        <Badge key={skill} variant="outline" className="border-purple-200 text-purple-700 bg-purple-50/50">
                                            {skill}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Selection Process */}
                    {drive.selectionProcess && drive.selectionProcess.length > 0 && (
                        <div>
                            <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
                                <Users className="w-4 h-4 text-purple-600" /> Selection Process
                            </h4>
                            <div className="space-y-2">
                                {drive.selectionProcess.map((step: string, idx: number) => (
                                    <div key={idx} className="flex items-center gap-3 text-sm">
                                        <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-bold">
                                            {idx + 1}
                                        </div>
                                        <span>{step}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Download Attachment */}
                    {drive.attachmentUrl && (
                        <div className="pt-2">
                            <a
                                href={drive.attachmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                            >
                                <Button className="w-full gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-glow py-6 text-base">
                                    <FileDown className="w-5 h-5" /> Download Drive Brochure / JD
                                    <ExternalLink className="w-4 h-4 ml-auto opacity-50" />
                                </Button>
                            </a>
                            <p className="text-[10px] text-center text-muted-foreground mt-2 uppercase tracking-widest font-semibold">
                                Secure PDF Document • Verified by {drive.companyName}
                            </p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
