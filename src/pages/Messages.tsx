import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Send,
    MoreVertical,
    Plus,
    MessageSquare,
    User,
    Check,
    CheckCheck,
    Loader2,
    Building2,
    GraduationCap,
    Users,
    ArrowLeft
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { format } from 'date-fns';
import { socket } from '@/lib/socket';
import { debounce } from '@/lib/utils';

import { useLocation, useNavigate } from 'react-router-dom';

const Messages: React.FC = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [conversations, setConversations] = useState<any[]>([]);
    const [partners, setPartners] = useState<any[]>([]);
    const [groupChats, setGroupChats] = useState<any[]>([]);
    const [selectedPartner, setSelectedPartner] = useState<any | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<'students' | 'peers' | 'global' | 'college' | 'all'>('all');

    const scrollRef = useRef<HTMLDivElement>(null);
    const selectedPartnerRef = useRef(selectedPartner);
    selectedPartnerRef.current = selectedPartner;

    const fetchConversations = useCallback(async () => {
        try {
            const res = await api.get('/messages/conversations');
            if (res.data.success) {
                const fetchedConv = res.data.data;
                setConversations(fetchedConv);
            }
        } catch (error) {
            console.error("Failed to fetch conversations", error);
        }
    }, []);

    const fetchPartners = useCallback(async () => {
        try {
            const res = await api.get('/messages/partners');
            if (res.data.success) {
                const fetchedPartners = res.data.data;
                setPartners(fetchedPartners);
            }
        } catch (error) {
            console.error("Failed to fetch partners", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchGroupChats = useCallback(async () => {
        if (user?.role === 'student' || user?.role === 'college' || user?.role === 'alumni' || user?.role === 'company') {
            try {
                const res = await api.get('/alumni/my-group-chats');
                if (res.data.success) {
                    setGroupChats(res.data.data);
                }
            } catch (error) {
                console.error("Failed to load group chats", error);
            }
        }
    }, [user?.role]);

    const fetchMessages = useCallback(async (partnerId: string) => {
        try {
            const isGroup = groupChats.some(g => g.id === partnerId);
            if (isGroup) {
                const res = await api.get(`/alumni/group-chat/${partnerId}/messages`);
                if (res.data.success) {
                    setMessages(res.data.data);
                }
                return;
            }

            const res = await api.get(`/messages/${partnerId}`);
            if (res.data.success) {
                setMessages(res.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
    }, [groupChats]);

    // Unified logic to handle partnerId from URL or state
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const partnerId = params.get('partnerId');

        if (partnerId && selectedPartner?.id !== partnerId) {
            // Priority 1: Check state (for instant reaction if person is NOT in current lists)
            if (location.state?.partner && location.state.partner.id === partnerId) {
                const partner = location.state.partner;
                setSelectedPartner(partner);
                setMessages([]);
                fetchMessages(partnerId);
                return;
            }

            // Priority 2: Check conversations
            const existingInConv = conversations.find(c => c.partner.id === partnerId);
            if (existingInConv) {
                setSelectedPartner(existingInConv.partner);
                setMessages([]);
                fetchMessages(partnerId);
                return;
            }

            // Priority 3: Check partners list
            const existingInPartners = partners.find(p => p.id === partnerId);
            if (existingInPartners) {
                setSelectedPartner(existingInPartners);
                setMessages([]);
                fetchMessages(partnerId);
                return;
            }
        }
    }, [location.search, location.state?.partner, conversations, partners, selectedPartner?.id, fetchMessages]);

    useEffect(() => {
        fetchConversations();
        fetchPartners();
        fetchGroupChats();
    }, [fetchConversations, fetchPartners, fetchGroupChats]);

    useEffect(() => {
        const handleRefresh = () => {
            fetchConversations();
            const partner = selectedPartnerRef.current;
            if (partner) {
                fetchMessages(partner.id);
            }
        };

        const debouncedRefresh = debounce(handleRefresh, 500);
        socket.on('refresh_badges', debouncedRefresh);

        return () => {
            socket.off('refresh_badges', debouncedRefresh);
        };
    }, [fetchConversations, fetchMessages]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedPartner || isSending) return;

        setIsSending(true);
        try {
            const isGroup = groupChats.some(g => g.id === selectedPartner.id);
            if (isGroup) {
                const res = await api.post('/alumni/group-chat/send', {
                    chatId: selectedPartner.id,
                    content: newMessage
                });
                if (res.data.success) {
                    setMessages([...messages, res.data.data]);
                    setNewMessage('');
                }
            } else {
                const res = await api.post('/messages/send', {
                    receiverId: selectedPartner.id,
                    content: newMessage
                });
                if (res.data.success) {
                    setMessages([...messages, res.data.data]);
                    setNewMessage('');
                    fetchConversations();
                }
            }
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setIsSending(false);
        }
    };

    const mergedContacts = useMemo(() => {
        const convMap = new Map<string, any>();
        conversations.forEach(conv => {
            convMap.set(conv.partner.id, conv);
        });

        const allContacts: any[] = [];

        // Add all partners with their conversation data if exists
        partners.forEach(partner => {
            const conv = convMap.get(partner.id);
            allContacts.push({
                partner,
                lastMessage: conv?.lastMessage || null,
                unreadCount: conv?.unreadCount || 0,
            });
            convMap.delete(partner.id);
        });

        // Add remaining conversations not in partners list
        convMap.forEach((conv) => {
            allContacts.push({
                partner: conv.partner,
                lastMessage: conv.lastMessage,
                unreadCount: conv.unreadCount,
            });
        });

        // Add Group Chats
        groupChats.forEach(chat => {
            allContacts.unshift({
                partner: {
                    id: chat.id,
                    name: chat.name,
                    role: 'GROUP',
                    avatar: '',
                    type: chat.type
                },
                lastMessage: null,
                unreadCount: 0,
                isGroup: true
            });
        });

        // Sort: Group chats first, then conversations with messages (newest), then others alphabetically
        allContacts.sort((a, b) => {
            if (a.isGroup && !b.isGroup) return -1;
            if (!a.isGroup && b.isGroup) return 1;
            if (a.isGroup && b.isGroup) return a.partner.name.localeCompare(b.partner.name);
            if (a.lastMessage && !b.lastMessage) return -1;
            if (!a.lastMessage && b.lastMessage) return 1;
            if (a.lastMessage && b.lastMessage) {
                return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
            }
            return (a.partner.name || '').localeCompare(b.partner.name || '');
        });

        return allContacts;
    }, [conversations, partners, groupChats]);

    const filteredContacts = useMemo(() => mergedContacts.filter(c => {
        const matchesSearch = c.partner.name?.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchesSearch) return false;

        if (user?.role !== 'alumni') return true;
        if (activeTab === 'all') return true;

        if (activeTab === 'students') return c.partner.role?.toLowerCase() === 'student';
        if (activeTab === 'peers') return c.partner.role?.toLowerCase() === 'alumni' || (c.isGroup && c.partner.type === 'ALUMNI_CHAT');
        if (activeTab === 'global') return c.isGroup && c.partner.type === 'ALL_CHAT';
        if (activeTab === 'college') return c.partner.role?.toLowerCase() === 'college';

        return true;
    }), [mergedContacts, searchQuery, activeTab, user?.role]);

    const getRoleBadge = (role: string) => {
        const r = role.toLowerCase();
        if (r === 'company') return <Badge variant="outline" className="text-[10px] py-0 h-4 bg-blue-50 text-blue-700 border-blue-200">Company</Badge>;
        if (r === 'college') return <Badge variant="outline" className="text-[10px] py-0 h-4 bg-purple-50 text-purple-700 border-purple-200">College</Badge>;
        if (r === 'student') return <Badge variant="outline" className="text-[10px] py-0 h-4 bg-green-50 text-green-700 border-green-200">Student</Badge>;
        if (r === 'alumni') return <Badge variant="outline" className="text-[10px] py-0 h-4 bg-amber-50 text-amber-700 border-amber-200">Alumni</Badge>;
        if (r === 'group') return <Badge variant="outline" className="text-[10px] py-0 h-4 bg-indigo-50 text-indigo-700 border-indigo-200 font-bold">Group</Badge>;
        return <Badge variant="outline" className="text-[10px] py-0 h-4">{role}</Badge>;
    };

    return (
        <>
            <div className="h-[calc(100vh-140px)] flex gap-4">
                {/* Sidebar - All Contacts */}
                <Card className={`w-full md:w-80 border-0 shadow-xl overflow-hidden flex flex-col bg-background/50 backdrop-blur-xl ${selectedPartner ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 space-y-4">
                        <h2 className="text-xl font-bold font-display">Messages</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search contacts..."
                                className="pl-9 bg-muted/50 border-0 focus-visible:ring-primary/20 rounded-xl"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {user?.role === 'alumni' && (
                            <div className="flex flex-wrap gap-1 p-1 bg-muted/30 rounded-lg overflow-x-auto no-scrollbar">
                                <button
                                    onClick={() => setActiveTab('all')}
                                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap ${activeTab === 'all' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => setActiveTab('peers')}
                                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap ${activeTab === 'peers' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Peers
                                </button>
                                <button
                                    onClick={() => setActiveTab('global')}
                                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap ${activeTab === 'global' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Global
                                </button>
                                <button
                                    onClick={() => setActiveTab('students')}
                                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap ${activeTab === 'students' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    Students
                                </button>
                                <button
                                    onClick={() => setActiveTab('college')}
                                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all whitespace-nowrap ${activeTab === 'college' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                >
                                    College
                                </button>
                            </div>
                        )}
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="p-2 space-y-1">
                            {isLoading ? (
                                <div className="flex items-center justify-center py-10">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary/50" />
                                </div>
                            ) : filteredContacts.length > 0 ? (
                                filteredContacts.map((contact) => (
                                    <button
                                        key={contact.partner.id}
                                        onClick={() => {
                                            const rolePrefix = user?.role?.toLowerCase() || 'student';
                                            navigate(`/${rolePrefix}/messages?partnerId=${contact.partner.id}`, { replace: true });
                                            setSelectedPartner(contact.partner);
                                            setMessages([]);
                                            fetchMessages(contact.partner.id);
                                        }}
                                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group ${selectedPartner?.id === contact.partner.id
                                            ? 'bg-primary shadow-glow text-primary-foreground'
                                            : 'hover:bg-muted'
                                            }`}
                                    >
                                        <div className="relative">
                                            <Avatar className={`w-11 h-11 border-2 ${selectedPartner?.id === contact.partner.id ? 'border-primary-foreground/20' : 'border-transparent'}`}>
                                                <AvatarImage src={contact.partner.avatar} />
                                                <AvatarFallback className={selectedPartner?.id === contact.partner.id ? 'bg-white/20' : 'bg-primary/10 text-primary'}>
                                                    {contact.isGroup ? <Users className="w-5 h-5" /> : contact.partner.name?.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            {contact.unreadCount > 0 && (
                                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-background">
                                                    {contact.unreadCount}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 text-left min-w-0">
                                            <div className="flex justify-between items-center mb-0.5">
                                                <p className="font-bold text-sm truncate">
                                                    {contact.partner.name}
                                                    {contact.partner.role === 'STUDENT' && (contact.partner.student?.department || contact.partner.studentInfo?.split('•')[1]) && ` (${(contact.partner.student?.department || contact.partner.studentInfo?.split('•')[1]).trim()})`}
                                                    {contact.partner.role === 'COMPANY' && (contact.partner.company?.companyName || contact.partner.companyName) && ` (${(contact.partner.company?.companyName || contact.partner.companyName).trim()})`}
                                                </p>
                                                {contact.lastMessage && (
                                                    <span className={`text-[10px] flex-shrink-0 ${selectedPartner?.id === contact.partner.id ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                                        {format(new Date(contact.lastMessage.createdAt), 'HH:mm')}
                                                    </span>
                                                )}
                                            </div>
                                            {contact.lastMessage ? (
                                                <p className={`text-xs truncate ${selectedPartner?.id === contact.partner.id ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                                                    {contact.lastMessage.senderId === user?.id && 'You: '}{contact.lastMessage.content}
                                                </p>
                                            ) : (
                                                <div className="flex items-center gap-1.5">
                                                    {getRoleBadge(contact.partner.role)}
                                                    <span className={`text-[11px] italic ${selectedPartner?.id === contact.partner.id ? 'text-primary-foreground/60' : 'text-muted-foreground/70'}`}>
                                                        Tap to chat
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="py-20 text-center space-y-3 px-4">
                                    <div className="w-12 h-12 bg-primary/5 rounded-full flex items-center justify-center mx-auto">
                                        <MessageSquare className="w-6 h-6 text-primary/20" />
                                    </div>
                                    <p className="text-sm text-muted-foreground">No contacts available yet.</p>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </Card>

                {/* Main Chat Area */}
                <Card className={`flex-1 border-0 shadow-2xl overflow-hidden flex flex-col bg-card/30 backdrop-blur-2xl relative ${selectedPartner ? 'flex' : 'hidden md:flex'}`}>
                    {selectedPartner ? (
                        <>
                            {/* Chat Header */}
                            <div className="p-4 border-b border-border/50 flex items-center justify-between bg-background/50">
                                <div className="flex items-center gap-3">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="md:hidden mr-1"
                                        onClick={() => {
                                            const rolePrefix = user?.role?.toLowerCase() || 'student';
                                            navigate(`/${rolePrefix}/messages`, { replace: true });
                                            setSelectedPartner(null);
                                        }}
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                    </Button>
                                    <Avatar className="w-10 h-10 ring-2 ring-primary/10">
                                        <AvatarImage src={selectedPartner.avatar} />
                                        <AvatarFallback className="bg-primary text-primary-foreground">
                                            {selectedPartner.role === 'GROUP' ? <Users className="w-5 h-5" /> : selectedPartner.name?.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="font-bold text-sm leading-none">
                                            {selectedPartner.name}
                                            {selectedPartner.role === 'STUDENT' && (selectedPartner.student?.department || selectedPartner.studentInfo?.split('•')[1]) && ` (${(selectedPartner.student?.department || selectedPartner.studentInfo?.split('•')[1]).trim()})`}
                                            {selectedPartner.role === 'COMPANY' && (selectedPartner.company?.companyName || selectedPartner.companyName) && ` (${(selectedPartner.company?.companyName || selectedPartner.companyName).trim()})`}
                                        </h3>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                            <p className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Online</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" className="rounded-full">
                                        <Search className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="rounded-full">
                                        <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                </div>
                            </div>

                            {/* Messages Scroll Area */}
                            <ScrollArea className="flex-1 p-6">
                                <div className="space-y-6">
                                    {messages.map((msg, index) => {
                                        const isMe = msg.senderId === user?.id;
                                        const showDate = index === 0 ||
                                            format(new Date(messages[index - 1].createdAt), 'yyyy-MM-dd') !==
                                            format(new Date(msg.createdAt), 'yyyy-MM-dd');

                                        return (
                                            <React.Fragment key={msg.id}>
                                                {showDate && (
                                                    <div className="flex justify-center my-4">
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold uppercase tracking-widest">
                                                            {format(new Date(msg.createdAt), 'MMMM d, yyyy')}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`flex gap-3 max-w-[80%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                                        {!isMe && (
                                                            <div className="flex flex-col items-center">
                                                                <Avatar className="w-8 h-8 mt-auto mb-1 flex-shrink-0">
                                                                    <AvatarImage src={msg.sender.avatar} />
                                                                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                                                                        {msg.sender.name?.charAt(0) || 'U'}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                {selectedPartner.role === 'GROUP' && (
                                                                    <span className="text-[10px] mt-1 text-muted-foreground truncate w-max px-2 text-center bg-muted/30 rounded-full font-medium">
                                                                        {msg.sender.name}
                                                                        {msg.sender.role === 'STUDENT' && msg.sender.student?.department && ` (${msg.sender.student.department})`}
                                                                        {msg.sender.role === 'ALUMNI' && ` (Alumni)`}
                                                                        {msg.sender.role === 'COLLEGE' && ` (TPO)`}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                        <div className="space-y-1 group">
                                                            <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm relative overflow-hidden ${isMe
                                                                ? 'bg-primary text-primary-foreground rounded-tr-none'
                                                                : 'bg-card border border-border/50 rounded-tl-none'
                                                                }`}>
                                                                {msg.content}
                                                                <div className={`text-[10px] mt-1 flex items-center gap-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                                                    {format(new Date(msg.createdAt), 'HH:mm')}
                                                                    {isMe && (
                                                                        msg.isRead ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </React.Fragment>
                                        );
                                    })}
                                    <div ref={scrollRef} />
                                </div>
                            </ScrollArea>

                            {/* Chat Input */}
                            <div className="p-4 bg-background/50 border-t border-border/50">
                                <form onSubmit={handleSendMessage} className="flex gap-2">
                                    <div className="relative flex-1">
                                        <Input
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Write a message..."
                                            className="pr-12 bg-muted/50 border-0 focus-visible:ring-primary/20 h-10 rounded-xl"
                                        />
                                        <Button
                                            type="submit"
                                            size="icon"
                                            disabled={!newMessage.trim() || isSending}
                                            className="absolute right-1 top-1 w-8 h-8 rounded-lg shadow-lg hover:scale-105 active:scale-95 transition-all"
                                        >
                                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center"
                            >
                                <MessageSquare className="w-12 h-12 text-primary/20" />
                            </motion.div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold">Select a Chat</h3>
                                <p className="text-muted-foreground max-w-md mx-auto">
                                    Choose a contact from the left panel to start or continue a conversation.
                                </p>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
};

export default Messages;
