import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion } from "framer-motion";

interface DemoPageProps {
    title: string;
    description: string;
    type: "table" | "grid";
    data: any[];
    columns?: { key: string; label: string }[];
    actions?: { label: string; onClick?: () => void }[];
}

export const DemoPageBuilder = ({ title, description, type, data, columns, actions }: DemoPageProps) => {
    const { toast } = useToast();

    const handleAction = (actionName: string) => {
        toast({
            title: "Demo Interaction",
            description: `You clicked "${actionName}". In a real app, this would perform the action.`,
        });
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-display tracking-tight">{title}</h1>
                    <p className="text-muted-foreground mt-1">{description}</p>
                </div>
                <div className="flex gap-2">
                    {actions?.map((action, i) => (
                        <Button
                            key={i}
                            onClick={() => handleAction(action.label)}
                            className="shadow-sm hover:shadow-md transition-all"
                        >
                            {action.label}
                        </Button>
                    ))}
                </div>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
            >
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                    {/* <CardHeader>
                        <CardTitle>{title} List</CardTitle>
                        <CardDescription>View and manage {title.toLowerCase()}.</CardDescription>
                    </CardHeader> */}
                    <CardContent className="p-0">
                        {type === "table" && columns && (
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        {columns.map((col, i) => (
                                            <TableHead key={i} className="font-semibold">{col.label}</TableHead>
                                        ))}
                                        {/* <TableHead className="text-right">Actions</TableHead> */}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.map((row, i) => (
                                        <TableRow key={i} className="hover:bg-muted/50 cursor-pointer" onClick={() => handleAction(`View ${row.name || row.title || `Row ${i + 1}`}`)}>
                                            {columns.map((col, j) => (
                                                <TableCell key={j} className="py-4">
                                                    {col.key === 'status' ? (
                                                        <Badge variant={
                                                            row[col.key] === 'Active' || row[col.key] === 'Selected' ? 'default' :
                                                                row[col.key] === 'Pending' ? 'secondary' : 'outline'
                                                        }>
                                                            {row[col.key]}
                                                        </Badge>
                                                    ) : col.key.includes('avatar') || col.key.includes('logo') ? (
                                                        <div className="flex items-center gap-3">
                                                            <Avatar className="h-9 w-9 border border-border">
                                                                <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${row.name || i}`} />
                                                                <AvatarFallback>{(row.name?.[0] || 'A')}</AvatarFallback>
                                                            </Avatar>
                                                            <span className="font-medium">{row.name}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm">{row[col.key]}</span>
                                                    )}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}

                        {type === "grid" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                                {data.map((item, i) => (
                                    <motion.div
                                        key={i}
                                        variants={item}
                                        whileHover={{ y: -5 }}
                                        className="rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
                                        onClick={() => handleAction(`View ${item.title || item.name || `Item ${i + 1}`}`)}
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                                                {(item.title?.[0] || item.name?.[0] || "A")}
                                            </div>
                                            {item.status && <Badge variant="secondary">{item.status}</Badge>}
                                        </div>
                                        <h3 className="text-lg font-semibold mb-2">{item.title || item.name}</h3>
                                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{item.description || "No description provided for this item."}</p>
                                        <Button variant="outline" size="sm" className="w-full">View Details</Button>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
};
