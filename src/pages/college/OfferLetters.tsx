import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FileCheck,
    Building2,
    CheckCircle,
    XCircle,
    Clock,
    Loader2,
    Users,
    Trophy,
    AlertTriangle,
    Download
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/dashboard/shared';
import api from '@/lib/api';

type OfferData = {
    id: string;
    roleTitle: string;
    packageLPA: number;
    joiningDate: string | null;
    location: string | null;
    offerLetterUrl: string | null;
    status: string;
    responseDeadline: string | null;
    acceptedAt: string | null;
    declinedAt: string | null;
    createdAt: string;
    company: { companyName: string; logoUrl: string | null };
    student: {
        user: { name: string; email: string };
    };
    application: {
        drive: { title: string };
        role: { title: string; package: number };
    };
};

const CollegeOfferLetters = () => {
    const [offers, setOffers] = useState<OfferData[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'PENDING' | 'ACCEPTED' | 'DECLINED'>('all');

    useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            const res = await api.get('/offer-letters/college');
            if (res.data.success) {
                setOffers(res.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch offer letters:', error);
        } finally {
            setLoading(false);
        }
    };

    const filtered = filter === 'all' ? offers : offers.filter(o => o.status === filter);

    const accepted = offers.filter(o => o.status === 'ACCEPTED').length;
    const pending = offers.filter(o => o.status === 'PENDING').length;
    const declined = offers.filter(o => o.status === 'DECLINED').length;

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING': return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
            case 'ACCEPTED': return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
            case 'DECLINED': return <Badge className="bg-red-100 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" />Declined</Badge>;
            case 'EXPIRED': return <Badge className="bg-gray-100 text-gray-700 border-gray-200"><AlertTriangle className="w-3 h-3 mr-1" />Expired</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    if (loading) {
        return (
            <>
                <div className="flex justify-center items-center h-[60vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            </>
        );
    }

    return (
        <>
            <PageHeader
                title={
                    <div className="flex items-center gap-2">
                        <FileCheck className="w-7 h-7 text-primary" />
                        <span>Offer Letters</span>
                    </div>
                }
                description="Track all offer letters sent to your college students."
            />

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => setFilter('all')}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                <FileCheck className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{offers.length}</p>
                                <p className="text-xs text-muted-foreground">Total</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => setFilter('PENDING')}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-yellow-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{pending}</p>
                                <p className="text-xs text-muted-foreground">Pending</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => setFilter('ACCEPTED')}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{accepted}</p>
                                <p className="text-xs text-muted-foreground">Accepted</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => setFilter('DECLINED')}>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                                <XCircle className="w-5 h-5 text-red-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{declined}</p>
                                <p className="text-xs text-muted-foreground">Declined</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-2 mb-4">
                {(['all', 'PENDING', 'ACCEPTED', 'DECLINED'] as const).map(f => (
                    <Button
                        key={f}
                        variant={filter === f ? 'default' : 'outline'}
                        size="sm"
                        className="rounded-full capitalize"
                        onClick={() => setFilter(f)}
                    >
                        {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                    </Button>
                ))}
            </div>

            {/* Offer Letters List */}
            <div className="space-y-3">
                {filtered.map((offer, i) => (
                    <motion.div
                        key={offer.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                    >
                        <Card className="border-0 shadow-sm hover:shadow-md transition-all">
                            <CardContent className="p-5">
                                <div className="flex flex-col sm:flex-row gap-4 items-start">
                                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                                        {offer.company.logoUrl ? (
                                            <img src={offer.company.logoUrl} alt="" className="w-8 h-8 object-contain" />
                                        ) : (
                                            <Building2 className="w-6 h-6 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <h3 className="font-semibold">{offer.student.user.name}</h3>
                                            <span className="text-muted-foreground text-sm">→</span>
                                            <span className="text-sm font-medium text-primary">{offer.company.companyName}</span>
                                            {getStatusBadge(offer.status)}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            {offer.roleTitle} • ₹{offer.packageLPA} LPA
                                            {offer.location && ` • ${offer.location}`}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Sent: {new Date(offer.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            {offer.acceptedAt && ` • Accepted: ${new Date(offer.acceptedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                                            {offer.declinedAt && ` • Declined: ${new Date(offer.declinedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                                        </p>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        {offer.offerLetterUrl && (
                                            <Button size="sm" variant="outline" onClick={() => window.open(offer.offerLetterUrl!, '_blank')}>
                                                <Download className="w-3 h-3 mr-1" /> PDF
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
                {filtered.length === 0 && (
                    <div className="text-center py-16">
                        <FileCheck className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-1">
                            {filter === 'all' ? 'No offer letters yet' : `No ${filter.toLowerCase()} offer letters`}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                            Offer letters from companies will appear here.
                        </p>
                    </div>
                )}
            </div>
        </>
    );
};

export default CollegeOfferLetters;
