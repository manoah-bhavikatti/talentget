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

interface Student {
    id: string;
    name: string;
    email: string;
    phone: string;
    student: {
        college?: {
            collegeName: string;
        };
        department: string;
        year: number;
        cgpa: number;
        rollNumber: string;
    };
}

const AdminStudents = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCollege, setSelectedCollege] = useState<string>("all");
    const [colleges, setColleges] = useState<string[]>([]);

    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const response = await api.get('/admin/students');
                const data = response.data.data;
                setStudents(data);

                // Extract unique colleges
                const uniqueColleges = Array.from(new Set(data.map((s: Student) => s.student?.college?.collegeName).filter(Boolean))) as string[];
                setColleges(uniqueColleges);
            } catch (error) {
                console.error("Failed to fetch students", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStudents();
    }, []);

    const filteredStudents = students.filter(student => {
        const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            student.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCollege = selectedCollege === "all" || student.student?.college?.collegeName === selectedCollege;

        return matchesSearch && matchesCollege;
    });

    if (loading) return <div>Loading...</div>;

    return (
        <>
            <div className="space-y-6">
                <h1 className="text-3xl font-bold font-display">Manage Students</h1>

                <div className="flex gap-4">
                    <Input
                        placeholder="Search by name or email..."
                        className="max-w-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <Select value={selectedCollege} onValueChange={setSelectedCollege}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Filter by College" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Colleges</SelectItem>
                            {colleges.map((college) => (
                                <SelectItem key={college} value={college}>
                                    {college}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>College</TableHead>
                                <TableHead>Department</TableHead>
                                <TableHead>Year</TableHead>
                                <TableHead>CGPA</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.map((student) => (
                                <TableRow key={student.id}>
                                    <TableCell className="font-medium">{student.name}</TableCell>
                                    <TableCell>{student.email}</TableCell>
                                    <TableCell>{student.student?.college?.collegeName || "N/A"}</TableCell>
                                    <TableCell>{student.student?.department}</TableCell>
                                    <TableCell>{student.student?.year}</TableCell>
                                    <TableCell>{student.student?.cgpa}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                <div className="text-sm text-muted-foreground">
                    Showing {filteredStudents.length} of {students.length} students
                </div>
            </div>
        </>
    );
};

export default AdminStudents;
