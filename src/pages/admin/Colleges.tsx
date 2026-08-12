import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";

interface College {
    id: string;
    name: string; // TPO Name
    email: string;
    phone: string;
    isVerified: boolean;
    college: {
        collegeName: string;
        city: string;
        state: string;
        website?: string;
        _count?: {
            students: number;
        };
    };
}

const AdminColleges = () => {
    const [colleges, setColleges] = useState<College[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchColleges = async () => {
        try {
            const response = await api.get('/admin/colleges');
            setColleges(response.data.data);
        } catch (error) {
            console.error("Failed to fetch colleges", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchColleges();
    }, []);

    const togglePaymentStatus = async (id: string, currentStatus: boolean) => {
        try {
            const response = await api.put(`/admin/college/${id}/payment`, {
                isVerified: !currentStatus
            });

            toast({
                title: "Status Updated",
                description: response.data.message,
            });

            // Update local state
            setColleges(colleges.map(c =>
                c.id === id ? { ...c, isVerified: !currentStatus } : c
            ));
        } catch (error: any) {
            toast({
                title: "Update Failed",
                description: error.response?.data?.message || "Failed to update status",
                variant: "destructive",
            });
        }
    };

    if (loading) return <div className="p-8">Loading Colleges...</div>;

    return (
        <>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold font-display">Manage Colleges</h1>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>College Name</TableHead>
                                <TableHead>TPO Name</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Students</TableHead>
                                <TableHead>Payment Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {colleges.map((college) => (
                                <TableRow key={college.id}>
                                    <TableCell className="font-medium">
                                        {college.college?.collegeName || "N/A"}
                                        {college.college?.website && (
                                            <a href={college.college.website} target="_blank" rel="noreferrer" className="block text-xs text-blue-500 hover:underline">
                                                {college.college.website}
                                            </a>
                                        )}
                                    </TableCell>
                                    <TableCell>{college.name}</TableCell>
                                    <TableCell>
                                        <div className="text-sm">{college.email}</div>
                                        <div className="text-xs text-muted-foreground">{college.phone}</div>
                                    </TableCell>
                                    <TableCell>
                                        {college.college?.city}, {college.college?.state}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {college.college?._count?.students || 0}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={college.isVerified ? "default" : "destructive"}>
                                            {college.isVerified ? "Paid / Verified" : "Pending"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant={college.isVerified ? "outline" : "default"}
                                            size="sm"
                                            onClick={() => togglePaymentStatus(college.id, college.isVerified)}
                                        >
                                            {college.isVerified ? "Revoke Access" : "Mark as Paid"}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {colleges.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        No colleges found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
};

export default AdminColleges;
