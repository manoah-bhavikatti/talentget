import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trophy,
    Building2,
    Calendar,
    CheckCircle,
    Clock,
    XCircle,
    Download,
    MapPin,
    IndianRupee,
    Loader2,
    FileCheck,
    AlertTriangle,
    Sparkles,
    FileText,
    ThumbsUp,
    ThumbsDown,
    PenLine
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { PageHeader, EmptyState } from '@/components/dashboard/shared';
import { useToast } from '@/hooks/use-toast';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type OfferLetterData = {
    id: string;
    roleTitle: string;
    packageLPA: number;
    joiningDate: string | null;
    location: string | null;
    offerLetterUrl: string | null;
    additionalTerms: string | null;
    status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED' | 'REVOKED';
    responseDeadline: string | null;
    acceptedAt: string | null;
    declinedAt: string | null;
    createdAt: string;
    company: {
        companyName: string;
        logoUrl: string | null;
        headquarters: string | null;
    };
    application: {
        drive: { title: string };
        role: { title: string; package: number };
    };
};

interface LegacyOffer {
    id: string;
    status: string;
    companyName: string;
    companyLogo?: string;
    roleTitle?: string;
    package?: number;
    type?: string;
    updatedAt: string;
}

const StudentOffers = () => {
    const { toast } = useToast();
    const [offerLetters, setOfferLetters] = useState<OfferLetterData[]>([]);
    const [legacyOffers, setLegacyOffers] = useState<LegacyOffer[]>([]);
    const [loading, setLoading] = useState(true);

    // Accept dialog
    const [acceptDialog, setAcceptDialog] = useState<{ open: boolean; offer: OfferLetterData | null }>({ open: false, offer: null });
    const [digitalSignature, setDigitalSignature] = useState('');
    const [accepting, setAccepting] = useState(false);

    // Decline dialog
    const [declineDialog, setDeclineDialog] = useState<{ open: boolean; offer: OfferLetterData | null }>({ open: false, offer: null });
    const [declineReason, setDeclineReason] = useState('');
    const [declining, setDeclining] = useState(false);

    useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            const [offerLettersRes, appsRes] = await Promise.all([
                api.get('/offer-letters/student').catch(() => ({ data: { success: false, data: [] } })),
                api.get('/applications/my-applications')
            ]);

            if (offerLettersRes.data.success) {
                setOfferLetters(offerLettersRes.data.data);
            }

            // Legacy offers (SELECTED apps without formal offer letter)
            if (appsRes.data.success) {
                const offeredApps = (appsRes.data.data as LegacyOffer[]).filter(app => app.status === 'SELECTED');
                // Filter out those that already have a formal offer letter
                const offerLetterAppIds = new Set(
                    offerLettersRes.data.success
                        ? offerLettersRes.data.data.map((ol: OfferLetterData & { applicationId: string }) => ol.applicationId)
                        : []
                );
                const legacyOnly = offeredApps.filter(app => !offerLetterAppIds.has(app.id));
                setLegacyOffers(legacyOnly);
            }
        } catch (error) {
            console.error("Failed to fetch offers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        if (!acceptDialog.offer) return;
        setAccepting(true);
        try {
            const res = await api.put(`/offer-letters/${acceptDialog.offer.id}/accept`, {
                digitalSignature: digitalSignature || undefined
            });
            if (res.data.success) {
                toast({
                    title: '🎉 Offer Accepted!',
                    description: 'Congratulations! Your acceptance has been recorded.',
                });
                setAcceptDialog({ open: false, offer: null });
                setDigitalSignature('');
                fetchOffers();
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            toast({
                title: 'Failed',
                description: err.response?.data?.message || 'Failed to accept offer',
                variant: 'destructive'
            });
        } finally {
            setAccepting(false);
        }
    };

    const handleDecline = async () => {
        if (!declineDialog.offer) return;
        setDeclining(true);
        try {
            const res = await api.put(`/offer-letters/${declineDialog.offer.id}/decline`, {
                reason: declineReason || undefined
            });
            if (res.data.success) {
                toast({
                    title: 'Offer Declined',
                    description: 'The company has been notified.',
                });
                setDeclineDialog({ open: false, offer: null });
                setDeclineReason('');
                fetchOffers();
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            toast({
                title: 'Failed',
                description: err.response?.data?.message || 'Failed to decline offer',
                variant: 'destructive'
            });
        } finally {
            setDeclining(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" />Pending Response</Badge>;
            case 'ACCEPTED':
                return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
            case 'DECLINED':
                return <Badge className="bg-red-100 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" />Declined</Badge>;
            case 'EXPIRED':
                return <Badge className="bg-gray-100 text-gray-700 border-gray-200"><AlertTriangle className="w-3 h-3 mr-1" />Expired</Badge>;
            case 'REVOKED':
                return <Badge className="bg-gray-100 text-gray-700 border-gray-200"><XCircle className="w-3 h-3 mr-1" />Revoked</Badge>;
            default:
                return <Badge>{status}</Badge>;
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

    const totalOffers = offerLetters.length + legacyOffers.length;
    const pendingOffers = offerLetters.filter(o => o.status === 'PENDING').length;
    const acceptedOffers = offerLetters.filter(o => o.status === 'ACCEPTED').length;
    const highestPackage = Math.max(
        ...offerLetters.map(o => o.packageLPA || 0),
        ...legacyOffers.map(o => o.package || 0),
        0
    );

    return (
        <>
            <PageHeader
                title={
                    <div className="flex items-center gap-2">
                        <Trophy className="w-7 h-7 text-yellow-500" />
                        <span>My Offers</span>
                    </div>
                }
                description="Review, accept or decline your placement offers digitally."
            />

            <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-teal-500 text-white">
                        <CardContent className="p-4 lg:p-5">
                            <p className="text-green-100 text-xs">Total Offers</p>
                            <p className="text-2xl lg:text-3xl font-bold">{totalOffers}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
                        <CardContent className="p-4 lg:p-5">
                            <p className="text-yellow-100 text-xs">Pending</p>
                            <p className="text-2xl lg:text-3xl font-bold">{pendingOffers}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-white">
                        <CardContent className="p-4 lg:p-5">
                            <p className="text-blue-100 text-xs">Accepted</p>
                            <p className="text-2xl lg:text-3xl font-bold">{acceptedOffers}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg col-span-2 lg:col-span-1">
                        <CardContent className="p-4 lg:p-5">
                            <p className="text-muted-foreground text-xs">Highest Package</p>
                            <p className="text-2xl lg:text-3xl font-bold text-green-600">₹{highestPackage} LPA</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Formal Offer Letters with Accept/Decline */}
                {offerLetters.length > 0 && (
                    <div>
                        <h2 className="text-base lg:text-lg font-semibold flex flex-wrap items-center gap-2 mb-4">
                            <FileCheck className="w-5 h-5 text-primary shrink-0" />
                            Offer Letters
                            {pendingOffers > 0 && (
                                <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs">
                                    {pendingOffers} action required
                                </Badge>
                            )}
                        </h2>
                        <div className="space-y-4">
                            {offerLetters.map((offer) => (
                                <div key={offer.id}>
                                    <Card className={`border-0 shadow-lg hover:shadow-xl transition-shadow ${offer.status === 'PENDING' ? 'ring-2 ring-yellow-400/50 ring-offset-2' : ''
                                        }`}>
                                        <CardContent className="p-4 sm:p-6">
                                            <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                                                <div className="flex-shrink-0">
                                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-muted flex items-center justify-center">
                                                        {offer.company.logoUrl ? (
                                                            <img src={offer.company.logoUrl} alt={offer.company.companyName} className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                                                        ) : (
                                                            <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-3 sm:gap-4">
                                                        <div className="min-w-0">
                                                            <h3 className="text-base sm:text-lg font-bold truncate">{offer.company.companyName}</h3>
                                                            <p className="text-sm sm:text-base text-muted-foreground font-medium truncate">{offer.roleTitle}</p>
                                                        </div>
                                                        <div className="shrink-0">
                                                            {getStatusBadge(offer.status)}
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-4">
                                                        <div>
                                                            <p className="text-xs text-muted-foreground">Package</p>
                                                            <p className="text-sm sm:text-base font-semibold text-green-600 truncate">₹{offer.packageLPA} LPA</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-muted-foreground">Location</p>
                                                            <p className="text-sm sm:text-base font-medium flex items-center gap-1 truncate">
                                                                <MapPin className="w-3 h-3 shrink-0" /> <span className="truncate">{offer.location || offer.company.headquarters || 'TBD'}</span>
                                                            </p>
                                                        </div>
                                                        {offer.joiningDate && (
                                                            <div>
                                                                <p className="text-xs text-muted-foreground">Joining Date</p>
                                                                <p className="text-sm sm:text-base font-medium flex items-center gap-1 truncate">
                                                                    <Calendar className="w-3 h-3 shrink-0" />
                                                                    <span className="truncate">{new Date(offer.joiningDate).toLocaleDateString()}</span>
                                                                </p>
                                                            </div>
                                                        )}
                                                        {offer.responseDeadline && offer.status === 'PENDING' && (
                                                            <div>
                                                                <p className="text-xs text-muted-foreground">Respond By</p>
                                                                <p className="text-sm sm:text-base font-medium text-orange-600 flex items-center gap-1 truncate">
                                                                    <AlertTriangle className="w-3 h-3 shrink-0" />
                                                                    <span className="truncate">{new Date(offer.responseDeadline).toLocaleDateString()}</span>
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {offer.additionalTerms && (
                                                        <div className="mt-3 p-3 bg-muted/30 rounded-lg text-sm text-muted-foreground">
                                                            <p className="text-xs font-medium text-foreground mb-1">Additional Terms:</p>
                                                            <span className="break-words">{offer.additionalTerms}</span>
                                                        </div>
                                                    )}

                                                    <div className="flex flex-wrap gap-3 mt-4">
                                                        {offer.offerLetterUrl && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="gap-2"
                                                                onClick={() => window.open(offer.offerLetterUrl!, '_blank')}
                                                            >
                                                                <Download className="w-4 h-4" /> Download Offer Letter
                                                            </Button>
                                                        )}

                                                        {offer.status === 'PENDING' && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    className="bg-green-600 hover:bg-green-700 gap-2"
                                                                    onClick={() => setAcceptDialog({ open: true, offer })}
                                                                >
                                                                    <ThumbsUp className="w-4 h-4" /> Accept Offer
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="text-red-600 hover:bg-red-50 gap-2"
                                                                    onClick={() => setDeclineDialog({ open: true, offer })}
                                                                >
                                                                    <ThumbsDown className="w-4 h-4" /> Decline
                                                                </Button>
                                                            </>
                                                        )}

                                                        {offer.status === 'ACCEPTED' && (
                                                            <div className="flex items-center gap-2 text-green-600">
                                                                <Sparkles className="w-4 h-4" />
                                                                <span className="text-sm font-medium">
                                                                    Accepted on {new Date(offer.acceptedAt!).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Legacy offers (SELECTED applications without formal offer letter) */}
                {legacyOffers.length > 0 && (
                    <div>
                        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                            Selections (Awaiting Formal Offer Letter)
                        </h2>
                        <div className="space-y-4">
                            {legacyOffers.map((offer) => (
                                <div key={offer.id}>
                                    <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                                        <CardContent className="p-4 sm:p-6">
                                            <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
                                                <div className="flex-shrink-0">
                                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-muted flex items-center justify-center">
                                                        {offer.companyLogo ? (
                                                            <img src={offer.companyLogo} alt={offer.companyName} className="w-8 h-8 sm:w-10 sm:h-10 object-contain" />
                                                        ) : (
                                                            <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-3 sm:gap-4">
                                                        <div className="min-w-0">
                                                            <h3 className="text-base sm:text-xl font-bold truncate">{offer.companyName}</h3>
                                                            <p className="text-sm text-muted-foreground truncate">{offer.roleTitle}</p>
                                                        </div>
                                                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">
                                                            <CheckCircle className="w-3 h-3 mr-1" /> Selected
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                                                        <div>
                                                            <p className="text-xs text-muted-foreground">Package</p>
                                                            <p className="font-semibold text-green-600">₹{offer.package} LPA</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-muted-foreground">Type</p>
                                                            <p className="font-medium capitalize">{offer.type || 'Campus'}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-xs text-muted-foreground">Selected On</p>
                                                            <p className="font-medium">
                                                                {new Date(offer.updatedAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 rounded-lg">
                                                        <p className="text-sm text-yellow-700 dark:text-yellow-400 flex items-center gap-2">
                                                            <Clock className="w-4 h-4" />
                                                            Formal offer letter pending from company. You will be notified when it arrives.
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {offerLetters.length === 0 && legacyOffers.length === 0 && (
                    <EmptyState
                        icon={<Trophy className="w-16 h-16 text-muted-foreground mb-4" />}
                        title="No Offers Yet"
                        description="Keep applying to companies. Your offer is on the way!"
                    />
                )}
            </div>

            {/* Accept Dialog */}
            <Dialog open={acceptDialog.open} onOpenChange={(open) => setAcceptDialog({ open, offer: open ? acceptDialog.offer : null })}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-green-500" />
                            Accept Offer
                        </DialogTitle>
                        <DialogDescription>
                            You are accepting the offer from <strong>{acceptDialog.offer?.company.companyName}</strong> for <strong>{acceptDialog.offer?.roleTitle}</strong> at <strong>₹{acceptDialog.offer?.packageLPA} LPA</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="signature" className="flex items-center gap-2">
                                <PenLine className="w-4 h-4" />
                                Digital Signature (Type your full name)
                            </Label>
                            <Input
                                id="signature"
                                placeholder="Enter your full name as signature"
                                value={digitalSignature}
                                onChange={(e) => setDigitalSignature(e.target.value)}
                                className="mt-2"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            By accepting, you confirm that you agree to the terms of this offer. This action is binding and the company will be notified immediately.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAcceptDialog({ open: false, offer: null })}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAccept}
                            disabled={accepting}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            {accepting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                            Confirm Acceptance
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Decline Dialog */}
            <Dialog open={declineDialog.open} onOpenChange={(open) => setDeclineDialog({ open, offer: open ? declineDialog.offer : null })}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <XCircle className="w-5 h-5 text-red-500" />
                            Decline Offer
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to decline the offer from <strong>{declineDialog.offer?.company.companyName}</strong>?
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div>
                            <Label htmlFor="reason">Reason (optional)</Label>
                            <Textarea
                                id="reason"
                                placeholder="You can provide a reason for declining..."
                                value={declineReason}
                                onChange={(e) => setDeclineReason(e.target.value)}
                                className="mt-2"
                            />
                        </div>
                        <div className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg">
                            <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4" />
                                This action cannot be undone. The company will be notified.
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeclineDialog({ open: false, offer: null })}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleDecline}
                            disabled={declining}
                            variant="destructive"
                        >
                            {declining ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <XCircle className="w-4 h-4 mr-2" />}
                            Decline Offer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default StudentOffers;
