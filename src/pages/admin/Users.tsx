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
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users as UsersIcon, GraduationCap, Building2, Briefcase, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface UserData {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    createdAt: string;
    isVerified: boolean;
    student?: { college?: { collegeName: string } };
    college?: { collegeName: string };
    company?: { companyName: string };
    alumni?: { college?: { collegeName: string } };
}

interface Analytics {
    totalUsers: number;
    studentsCount: number;
    collegesCount: number;
    companiesCount: number;
    alumniCount: number;
    verifiedUsersCount: number;
}

const AdminUsers = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState<string>("all");

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await api.get('/admin/users');
                const { users, analytics } = response.data.data;
                setUsers(users);
                setAnalytics(analytics);
            } catch (error) {
                console.error("Failed to fetch users", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.college?.collegeName || user.student?.college?.collegeName || user.alumni?.college?.collegeName || user.company?.companyName || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = selectedRole === "all" || user.role === selectedRole;

        return matchesSearch && matchesRole;
    });

    const getInstitutionName = (user: UserData) => {
        if (user.role === 'COLLEGE') return user.college?.collegeName || "N/A";
        if (user.role === 'STUDENT') return user.student?.college?.collegeName || "N/A";
        if (user.role === 'ALUMNI') return user.alumni?.college?.collegeName || "N/A";
        if (user.role === 'COMPANY') return user.company?.companyName || "N/A";
        return "N/A";
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'STUDENT': return 'bg-blue-500/10 text-blue-600';
            case 'COLLEGE': return 'bg-purple-500/10 text-purple-600';
            case 'COMPANY': return 'bg-green-500/10 text-green-600';
            case 'ALUMNI': return 'bg-amber-500/10 text-amber-600';
            case 'ADMIN': return 'bg-red-500/10 text-red-600';
            default: return 'bg-gray-500/10 text-gray-600';
        }
    };

    if (loading) return <div className="flex items-center justify-center min-h-[400px]">Loading...</div>;

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold font-display tracking-tight">Users Management</h1>
                <p className="text-muted-foreground mt-1">Overview of all platform users and analytics.</p>
            </div>

            {/* Analytics Cards */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    <Card className="bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <UsersIcon className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{analytics.totalUsers}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-blue-500/5 to-transparent border-blue-500/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Students</CardTitle>
                            <GraduationCap className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{analytics.studentsCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-purple-500/5 to-transparent border-purple-500/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Colleges</CardTitle>
                            <Building2 className="h-4 w-4 text-purple-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">{analytics.collegesCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-green-500/5 to-transparent border-green-500/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Companies</CardTitle>
                            <Briefcase className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{analytics.companiesCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Alumni</CardTitle>
                            <UsersIcon className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-600">{analytics.alumniCount}</div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-emerald-500/5 to-transparent border-emerald-500/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Verified</CardTitle>
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-emerald-600">{analytics.verifiedUsersCount}</div>
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-border">
                <div className="flex gap-4 w-full sm:w-auto">
                    <div className="relative w-full sm:w-80">
                        <Input
                            placeholder="Search users, email, or institution..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-background"
                        />
                    </div>
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                        <SelectTrigger className="w-[180px] bg-background">
                            <SelectValue placeholder="Filter by Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Roles</SelectItem>
                            <SelectItem value="STUDENT">Student</SelectItem>
                            <SelectItem value="COLLEGE">College</SelectItem>
                            <SelectItem value="COMPANY">Company</SelectItem>
                            <SelectItem value="ALUMNI">Alumni</SelectItem>
                            <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="text-sm text-muted-foreground whitespace-nowrap">
                    Showing {filteredUsers.length} of {users.length}
                </div>
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead>User Details</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Institution/Company</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id} className="hover:bg-muted/50 transition-colors">
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-foreground">{user.name}</span>
                                            <span className="text-xs text-muted-foreground">{user.email}</span>
                                            {user.phone && <span className="text-xs text-muted-foreground">{user.phone}</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`border-0 ${getRoleBadgeColor(user.role)}`}>
                                            {user.role}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm font-medium">
                                        {getInstitutionName(user)}
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                        {format(new Date(user.createdAt), "MMM d, yyyy")}
                                    </TableCell>
                                    <TableCell>
                                        {user.isVerified ? (
                                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-0">Verified</Badge>
                                        ) : (
                                            <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-0">Pending</Badge>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No users found matching your search criteria.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default AdminUsers;
