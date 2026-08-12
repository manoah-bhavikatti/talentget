import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ShieldAlert, AlertTriangle, ShieldCheck, Bug, Activity, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

// The identified issues categorized for the admin dashboard
const systemIssues = [
    {
        id: "VULN-001",
        category: "Race Condition",
        title: "Concurrent Job Application Submissions",
        description: "A student can bypass the 'already applied' check by sending 50+ simultaneous API requests in 1 millisecond. This results in duplicate applications for the same job drive and data corruption.",
        impact: "High",
        status: "Pending Fix",
        solution: "Implement strict Database Locking (Prisma Transactions) and API Rate Limiting on the /applications endpoint.",
    },
    {
        id: "VULN-002",
        category: "Data Integrity",
        title: "Offer Letter Payload Forgery",
        description: "While accepting an offer, a malicious student or company could intercept the request and modify the `packageLPA` to an absurdly high number or change the `roleId` to bypass salary constraints.",
        impact: "Critical",
        status: "Pending Fix",
        solution: "Enforce strict Zod schema validation on the backend controller to only accept expected fields and verify values against the database before updating.",
    },
    {
        id: "VULN-003",
        category: "DDoS / OOM",
        title: "Large CSV Upload Memory Crash",
        description: "The TPO student bulk-upload feature allows massive CSV files. Uploading a 100,000+ row CSV can cause the Node.js process to run out of memory (OOM) and crash the entire system.",
        impact: "High",
        status: "Pending Fix",
        solution: "Implement Multer file size limits (e.g., max 5MB) and process CSV files in readable streams rather than loading the entire file into memory.",
    },
    {
        id: "VULN-004",
        category: "Privilege Escalation",
        title: "Role Bleeding on College Routes",
        description: "Some API endpoints might only check `req.user.id` but fail to explicitly verify if `req.user.role === 'COLLEGE'`. A student could technically hit a TPO endpoint using their JWT.",
        impact: "Critical",
        status: "Pending Fix",
        solution: "Add explicit `authorize('COLLEGE')` middleware checks across all sensitive routes to strictly enforce Role-Based Access Control (RBAC).",
    },
    {
        id: "VULN-005",
        category: "XSS Injection",
        title: "Malicious Scripts in Bulk Broadcasts",
        description: "TPOs can send college-wide broadcasts. If a TPO account is compromised, the attacker can insert `<script>alert(1)</script>` into the message body, causing Cross-Site Scripting (XSS) on every student's dashboard.",
        impact: "High",
        status: "Pending Fix",
        solution: "Sanitize all HTML inputs aggressively using libraries like `DOMPurify` before saving to the database and rendering on the frontend.",
    },
    {
        id: "VULN-006",
        category: "Rate Limiting",
        title: "Alumni Socket Chat Flooding",
        description: "The Alumni 'All Chat' websocket connection does not throttle messages. A simple script can send 10,000 messages a second, taking down the socket server for all users.",
        impact: "Medium",
        status: "Pending Fix",
        solution: "Implement a sliding window rate limiter specifically for WebSocket events (e.g., max 5 messages per second per user).",
    },
    {
        id: "VULN-007",
        category: "Logic Bypass",
        title: "Negative Float Injection on Eligibility",
        description: "When updating placement policies, entering negative floats or overflowing numbers (e.g. maxBacklogs = -1) can break the Prisma query logic filtering eligible students.",
        impact: "Medium",
        status: "Pending Fix",
        solution: "Extend backend Zod schemas to enforce `.min(0)` and realistic `.max()` bounds for all numerical configuration settings.",
    }
];

const SystemIssues = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredIssues = systemIssues.filter(issue =>
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getImpactColor = (impact: string) => {
        switch (impact.toLowerCase()) {
            case 'critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
            case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
        }
    };

    return (
        <>
            <div className="max-w-7xl mx-auto space-y-6">

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold font-display tracking-tight flex items-center gap-3">
                            <ShieldAlert className="w-8 h-8 text-destructive animate-pulse" />
                            System Health & Vulnerabilities
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Track and resolve edge cases, boundary logic failures, and security loopholes identified during automated testing.
                        </p>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-destructive/5 border-destructive/20 shadow-none">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium leading-none text-muted-foreground">Critical Vulnerabilities</p>
                                    <p className="text-3xl font-bold text-destructive">2</p>
                                </div>
                                <div className="p-2 bg-destructive/10 rounded-xl">
                                    <AlertTriangle className="w-5 h-5 text-destructive" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-orange-500/5 border-orange-500/20 shadow-none">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium leading-none text-muted-foreground">High Risk Issues</p>
                                    <p className="text-3xl font-bold text-orange-500">3</p>
                                </div>
                                <div className="p-2 bg-orange-500/10 rounded-xl">
                                    <Bug className="w-5 h-5 text-orange-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium leading-none text-muted-foreground">Pending Fixes</p>
                                    <p className="text-3xl font-bold">7</p>
                                </div>
                                <div className="p-2 bg-blue-500/10 rounded-xl">
                                    <Activity className="w-5 h-5 text-blue-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="shadow-sm">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium leading-none text-muted-foreground">Resolved Issues</p>
                                    <p className="text-3xl font-bold text-emerald-500">0</p>
                                </div>
                                <div className="p-2 bg-emerald-500/10 rounded-xl">
                                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search */}
                <div className="relative relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search vulnerabilities by title or category..."
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Issues List */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 pb-12">
                    {filteredIssues.map((issue) => (
                        <Card key={issue.id} className="flex flex-col relative overflow-hidden group hover:shadow-md transition-shadow">
                            <div className={`absolute top-0 left-0 w-1 h-full ${issue.impact === 'Critical' ? 'bg-red-500' : issue.impact === 'High' ? 'bg-orange-500' : 'bg-yellow-500'}`} />
                            <CardHeader className="pb-3">
                                <div className="flex justify-between items-start gap-4 mb-2">
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getImpactColor(issue.impact)}`}>
                                        {issue.impact} Impact
                                    </span>
                                    <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                                        {issue.id}
                                    </span>
                                </div>
                                <CardTitle className="text-xl">{issue.title}</CardTitle>
                                <CardDescription className="text-sm font-medium text-foreground/80 mt-1">
                                    Category: <span className="text-primary">{issue.category}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1">
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-semibold mb-1 flex items-center gap-2">
                                            <Bug className="w-4 h-4 text-muted-foreground" />
                                            The Problem
                                        </h4>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {issue.description}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-muted/30 pt-4 border-t border-border mt-auto">
                                <div className="w-full">
                                    <h4 className="text-sm font-semibold mb-1 flex items-center gap-2 text-primary">
                                        <ShieldCheck className="w-4 h-4" />
                                        Required Solution
                                    </h4>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {issue.solution}
                                    </p>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                    {filteredIssues.length === 0 && (
                        <div className="col-span-full py-12 text-center border-2 border-dashed rounded-xl border-border">
                            <ShieldCheck className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                            <p className="text-muted-foreground font-medium">No vulnerabilities found matching your search.</p>
                        </div>
                    )}
                </div>

            </div>
        </>
    );
};

export default SystemIssues;
