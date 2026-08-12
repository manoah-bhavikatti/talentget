import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface Company {
    id: string;
    name: string;
    email: string;
    phone: string;
    isVerified: boolean;
    company: {
        companyName: string;
        industry: string;
        website?: string;
        headquarters: string;
        referredByCollege?: {
            collegeName: string;
        };
    };
}

const AdminCompanies = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await api.get('/admin/companies');
                setCompanies(response.data.data);
            } catch (error) {
                console.error("Failed to fetch companies", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <div className="space-y-6">
                <h1 className="text-3xl font-bold font-display">Manage Companies</h1>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Company</TableHead>
                                <TableHead>Industry</TableHead>
                                <TableHead>Contact Person</TableHead>
                                <TableHead>Referred By</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>Headquarters</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {companies.map((company) => (
                                <TableRow key={company.id}>
                                    <TableCell>
                                        <div className="font-medium">{company.company?.companyName}</div>
                                        <a href={company.company?.website} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline">
                                            {company.company?.website || 'N/A'}
                                        </a>
                                    </TableCell>
                                    <TableCell>{company.company?.industry}</TableCell>
                                    <TableCell>{company.name}</TableCell>
                                    <TableCell>
                                        {company.company?.referredByCollege ? (
                                            <Badge variant="outline" className="border-blue-500 text-blue-500">
                                                {company.company.referredByCollege.collegeName}
                                            </Badge>
                                        ) : (
                                            <span className="text-muted-foreground text-sm">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">{company.email}</div>
                                        <div className="text-xs text-muted-foreground">{company.phone}</div>
                                    </TableCell>
                                    <TableCell>{company.company?.headquarters}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
};

export default AdminCompanies;
