import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from "date-fns";
import { CalendarIcon, Plus, Trash2, Loader2, FileText, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import api from '@/lib/api';

const driveSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters"),
    description: z.string().optional(),
    minCGPA: z.coerce.number().min(0).max(10),
    maxBacklogs: z.coerce.number().min(0),
    driveDate: z.date({ required_error: "Drive date is required" }),
    lastDateToApply: z.date({ required_error: "Application deadline is required" }),
    location: z.string().optional(),
    driveMode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]),
    allowedDepartments: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Select at least one department.",
    }),
    roles: z.array(z.object({
        title: z.string().min(2, "Role title required"),
        description: z.string().optional(),
        package: z.coerce.number().min(0, "Package must be positive"),
        jobType: z.enum(["FULL_TIME", "INTERNSHIP", "CONTRACT"]),
        openings: z.coerce.number().min(1, "Openings must be at least 1"),
    })).min(1, "Add at least one job role"),
    collegeId: z.string().optional(),
    attachmentUrl: z.string().optional(),
});

type DriveFormValues = z.infer<typeof driveSchema>;

const departmentsList = ["CMPN", "IT", "EXTC", "ELEC", "MECH", "AIML", "Other"];

interface CreateDriveDialogProps {
    onSuccess?: () => void;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    collegeId?: string;
}

export function CreateDriveDialog({ onSuccess, open: controlledOpen, onOpenChange, collegeId }: CreateDriveDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [colleges, setColleges] = useState<any[]>([]);
    const { toast } = useToast();

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const setOpen = isControlled ? onOpenChange : setInternalOpen;

    const form = useForm<DriveFormValues>({
        resolver: zodResolver(driveSchema),
        defaultValues: {
            title: "",
            description: "",
            minCGPA: 0,
            maxBacklogs: 0,
            location: "",
            driveMode: "OFFLINE",
            allowedDepartments: [],
            roles: [{ title: "", package: 0, jobType: "FULL_TIME", openings: 1 }],
            collegeId: collegeId || "open",
            attachmentUrl: "",
        },
    });

    const [isUploading, setIsUploading] = useState(false);
    const [attachmentName, setAttachmentName] = useState<string | null>(null);

    // Fetch connected colleges
    useEffect(() => {
        const fetchColleges = async () => {
            try {
                const res = await api.get('/company/invites');
                if (res.data.success) {
                    const connectedColleges = res.data.data
                        .filter((invite: any) => invite.status === 'ACCEPTED')
                        .map((invite: any) => invite.college);
                    setColleges(connectedColleges);
                }
            } catch (error) {
                console.error("Failed to fetch colleges", error);
            }
        };

        if (open) {
            fetchColleges();
        }
    }, [open]);

    // Update form when prop changes
    useEffect(() => {
        if (collegeId) {
            form.setValue('collegeId', collegeId);
        } else if (!isControlled || open) {
            if (!collegeId && form.getValues('collegeId') !== 'open') {
                // form.setValue('collegeId', 'open');
            }
        }
    }, [collegeId, form, open, isControlled]);

    const { fields, append, remove } = useFieldArray({
        name: "roles",
        control: form.control,
    });

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast({
                variant: "destructive",
                title: "Invalid file type",
                description: "Only PDF files are allowed.",
            });
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('document', file);
            const res = await api.post('/upload/document', formData);
            form.setValue('attachmentUrl', res.data.url);
            setAttachmentName(file.name);
            toast({
                title: "Success",
                description: "Brochure/JD attached successfully",
            });
        } catch (error) {
            console.error("Upload failed", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to upload file",
            });
        } finally {
            setIsUploading(false);
        }
    };

    const onSubmit = async (data: DriveFormValues) => {
        try {
            const payload = {
                ...data,
                collegeId: data.collegeId === "open" ? undefined : data.collegeId
            };

            const response = await api.post('/drives', payload);

            toast({
                title: "Success",
                description: "Drive created successfully",
            });
            if (setOpen) setOpen(false);
            if (onSuccess) onSuccess();

            // Short delay to allow dialog close animation before reset
            setTimeout(() => {
                form.reset({
                    title: "",
                    description: "",
                    minCGPA: 0,
                    maxBacklogs: 0,
                    location: "",
                    driveMode: "OFFLINE",
                    allowedDepartments: [],
                    roles: [{ title: "", package: 0, jobType: "FULL_TIME", openings: 1 }],
                    collegeId: "open",
                });
            }, 300);

        } catch (error: any) {
            console.error(error);
            toast({
                variant: "destructive",
                title: "Error",
                description: error.response?.data?.message || "Failed to create drive",
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {!isControlled && (
                <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white gap-2">
                        <Plus className="w-4 h-4" /> Create Drive
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Job Drive</DialogTitle>
                    <DialogDescription>
                        Fill in the details to post a new campus placement drive.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                        {/* College Selection */}
                        <div className="space-y-4">
                            <FormField
                                control={form.control}
                                name="collegeId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Participating College</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a college" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="open">Open Drive (All details public)</SelectItem>
                                                {colleges.map((college) => (
                                                    <SelectItem key={college.id} value={college.id}>
                                                        {college.collegeName} ({college.city})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>
                                            Select a specific college to create a private drive, or choose Open Drive.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Basic Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-sm text-muted-foreground border-b pb-2">Basic Information</h3>
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Drive Title</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Software Engineer Hiring 2024" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="driveMode"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Mode</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select mode" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="OFFLINE">Offline (Campus)</SelectItem>
                                                    <SelectItem value="ONLINE">Online (Remote)</SelectItem>
                                                    <SelectItem value="HYBRID">Hybrid</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Location</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. Bangalore" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="driveDate"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Drive Date</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(field.value, "PPP")
                                                            ) : (
                                                                <span>Pick a date</span>
                                                            )}
                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value}
                                                        onSelect={field.onChange}
                                                        disabled={(date) =>
                                                            date < new Date()
                                                        }
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="lastDateToApply"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Application Deadline</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(field.value, "PPP")
                                                            ) : (
                                                                <span>Pick a date</span>
                                                            )}
                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value}
                                                        onSelect={field.onChange}
                                                        disabled={(date) =>
                                                            date < new Date()
                                                        }
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Eligibility */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-sm text-muted-foreground border-b pb-2">Eligibility Criteria</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="minCGPA"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Min CGPA</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.1" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="maxBacklogs"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Max Backlogs</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="allowedDepartments"
                                render={() => (
                                    <FormItem>
                                        <div className="mb-4">
                                            <FormLabel className="text-base">Allowed Departments</FormLabel>
                                            <FormDescription>
                                                Select the departments eligible for this drive.
                                            </FormDescription>
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            {departmentsList.map((dept) => (
                                                <FormField
                                                    key={dept}
                                                    control={form.control}
                                                    name="allowedDepartments"
                                                    render={({ field }) => {
                                                        return (
                                                            <FormItem
                                                                key={dept}
                                                                className="flex flex-row items-start space-x-3 space-y-0"
                                                            >
                                                                <FormControl>
                                                                    <Checkbox
                                                                        checked={field.value?.includes(dept)}
                                                                        onCheckedChange={(checked) => {
                                                                            return checked
                                                                                ? field.onChange([...field.value, dept])
                                                                                : field.onChange(
                                                                                    field.value?.filter(
                                                                                        (value) => value !== dept
                                                                                    )
                                                                                )
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                                <FormLabel className="font-normal">
                                                                    {dept}
                                                                </FormLabel>
                                                            </FormItem>
                                                        )
                                                    }}
                                                />
                                            ))}
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Job Roles */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b pb-2">
                                <h3 className="font-semibold text-sm text-muted-foreground">Job Roles</h3>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => append({ title: "", package: 0, jobType: "FULL_TIME", openings: 1 })}
                                >
                                    <Plus className="w-4 h-4 mr-2" /> Add Role
                                </Button>
                            </div>

                            {fields.map((field, index) => (
                                <div key={field.id} className="p-4 border rounded-lg bg-muted/50 relative group mb-4">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute top-2 right-2 text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={() => remove(index)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField
                                            control={form.control}
                                            name={`roles.${index}.title`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Role Title</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="e.g. Frontend Developer" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`roles.${index}.jobType`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Job Type</FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="FULL_TIME">Full Time</SelectItem>
                                                            <SelectItem value="INTERNSHIP">Internship</SelectItem>
                                                            <SelectItem value="CONTRACT">Contract</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`roles.${index}.package`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Package (LPA) / Stipend</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name={`roles.${index}.openings`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Openings</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>
                            ))}
                            {form.formState.errors.roles && (
                                <p className="text-sm font-medium text-destructive">{form.formState.errors.roles.message}</p>
                            )}
                        </div>

                        {/* Attachment */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-sm text-muted-foreground border-b pb-2">Additional Documents</h3>
                            <div className="flex flex-col gap-4">
                                <FormLabel>Drive Brochure / Job Description (PDF)</FormLabel>
                                {form.getValues('attachmentUrl') ? (
                                    <div className="flex items-center justify-between p-3 border rounded-lg bg-primary/5">
                                        <div className="flex items-center gap-3">
                                            <FileText className="w-5 h-5 text-primary" />
                                            <div>
                                                <p className="text-sm font-medium truncate max-w-[200px]">{attachmentName || 'Brochure.pdf'}</p>
                                                <p className="text-[10px] text-muted-foreground">PDF Document Attached</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive"
                                            onClick={() => {
                                                form.setValue('attachmentUrl', '');
                                                setAttachmentName(null);
                                            }}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <Input
                                            type="file"
                                            accept=".pdf"
                                            onChange={handleFileUpload}
                                            disabled={isUploading}
                                            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                                        />
                                        <div className="border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-2 group hover:border-primary/50 transition-colors">
                                            {isUploading ? (
                                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <Plus className="w-6 h-6 text-primary" />
                                                </div>
                                            )}
                                            <p className="text-sm font-medium">Click to upload PDF</p>
                                            <p className="text-xs text-muted-foreground">Brochure or detailed JD (Max 5MB)</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                            <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                Create Drive
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
