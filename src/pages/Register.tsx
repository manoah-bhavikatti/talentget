import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import {
    Eye, EyeOff, Mail, Lock, User, Phone, Building2,
    GraduationCap, Briefcase, MapPin, Globe, ArrowRight, ArrowLeft, Award, AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";

const Register = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { toast } = useToast();
    const { register, requestAccess, isLoading } = useAuth();

    // Invite Code Logic
    const inviteCode = searchParams.get("invite") || searchParams.get("code");
    const [isInviteValid, setIsInviteValid] = useState(false);
    const [allowedDomains, setAllowedDomains] = useState<string[]>([]);

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState(searchParams.get("role")?.toLowerCase() || "student");

    // Common fields
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    // Student fields
    const [college, setCollege] = useState("");
    const [department, setDepartment] = useState("");
    const [year, setYear] = useState("");
    const [cgpa, setCgpa] = useState("");
    const [rollNumber, setRollNumber] = useState("");
    const [tenthPercent, setTenthPercent] = useState("");
    const [twelfthPercent, setTwelfthPercent] = useState("");

    // Alumni fields
    const [alumniCompany, setAlumniCompany] = useState("");
    const [alumniDesignation, setAlumniDesignation] = useState("");
    const [alumniBatchYear, setAlumniBatchYear] = useState("");
    const [alumniDepartment, setAlumniDepartment] = useState("");
    const [alumniLinkedin, setAlumniLinkedin] = useState("");

    useEffect(() => {
        // Detect college from subdomain
        const host = window.location.hostname;
        const parts = host.split('.');
        const reserved = ['www', 'api', 'admin', 'app'];
        let detectedSlug = null;

        if (host.includes('localhost')) {
            if (parts.length >= 2) detectedSlug = parts[0];
        } else if (parts.length >= 3) {
            detectedSlug = parts[0];
        }

        if (detectedSlug && !reserved.includes(detectedSlug.toLowerCase())) {
            const fetchCollegeBySlug = async () => {
                try {
                    // We'll use a new public endpoint to get college info by slug
                    const res = await api.get(`/auth/college-info/${detectedSlug}`);
                    if (res.data.success) {
                        setCollege(res.data.data.collegeName);
                        // Store the ID to pass to register
                        (window as any)._detectedCollegeId = res.data.data.id;
                        setRole("student");
                    }
                } catch (err) {
                    console.error("No college found for this subdomain");
                }
            };
            fetchCollegeBySlug();
        }

        if (inviteCode) {
            const verifyCode = async () => {
                try {
                    const res = await api.get(`/auth/verify-invite/${inviteCode}`);
                    if (res.data.success) {
                        const urlRole = searchParams.get("role")?.toLowerCase();
                        if (urlRole && ['student', 'company', 'alumni'].includes(urlRole)) {
                            setRole(urlRole);
                        } else {
                            setRole("student");
                        }
                        setCollege(res.data.data.collegeName);
                        setAllowedDomains(res.data.data.allowedDomains || []);
                        setIsInviteValid(true);
                        toast({
                            title: "Invite Verified",
                            description: `Joining ${res.data.data.collegeName}`,
                        });
                    }
                } catch (error) {
                    toast({
                        title: "Invalid Invite",
                        description: "The invite link is invalid or expired.",
                        variant: "destructive",
                    });
                }
            };
            verifyCode();
        }
    }, [inviteCode, toast, searchParams]);

    // ...

    // INSIDE handleSubmit payload:
    // This replace block needs to be carefully targeted. I'll split into 2 chunks.
    // Chunk 1: Role init and inviteCode
    // Chunk 2: Payload update


    // College fields
    const [collegeName, setCollegeName] = useState("");
    const [location, setLocation] = useState("");
    const [website, setWebsite] = useState("");

    // Company fields
    const [companyName, setCompanyName] = useState("");
    const [industry, setIndustry] = useState("");
    const [companyWebsite, setCompanyWebsite] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate Passwords
        if (password !== confirmPassword) {
            toast({
                title: "Error",
                description: "Passwords do not match.",
                variant: "destructive",
            });
            return;
        }

        // Validate Domain
        if (isInviteValid && role === 'student' && allowedDomains.length > 0) {
            const isDomainAllowed = allowedDomains.some(d => email.toLowerCase().endsWith(d.toLowerCase()));
            if (!isDomainAllowed) {
                toast({
                    title: "Invalid Email",
                    description: `This invite link requires a college email ending in: ${allowedDomains.join(', ')}`,
                    variant: "destructive",
                });
                return;
            }
        }

        try {
            await register({
                email,
                password,
                name,
                role: role.toUpperCase() as 'student' | 'company' | 'college',
                phone,
                ...(role === 'student' && {
                    college: college,
                    department,
                    year,
                    cgpa,
                    rollNumber,
                    tenthPercent,
                    twelfthPercent,
                    collegeId: (window as any)._detectedCollegeId // Pass the ID if we have it from subdomain
                }),
                ...(role === 'company' && { companyName, industry, website: companyWebsite, hrName: name, code: inviteCode }),
                ...(role === 'college' && { collegeName, city: location, website, tpoName: name }),
                ...(role === 'alumni' && { companyName: alumniCompany, designation: alumniDesignation, batchYear: alumniBatchYear, department: alumniDepartment, linkedinUrl: alumniLinkedin, college: college, code: inviteCode }),
            });

            toast({
                title: "Registration Successful!",
                description: "Account created successfully.",
            });

            navigate(`/${role}/dashboard`);
        } catch (error: any) {
            toast({
                title: "Registration Failed",
                description: error.message || "Something went wrong. Please try again.",
                variant: "destructive",
            });
        }
    };

    const departments = [
        "CMPN", "IT", "EXTC", "ELEC", "MECH", "AIML", "Other"
    ];

    const industries = [
        "Technology", "Finance", "Consulting", "Healthcare", "Manufacturing",
        "E-commerce", "Education", "Automotive", "Other"
    ];




    return (
        <div className="min-h-screen flex">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-hero relative overflow-hidden">
                <div className="absolute top-20 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute bottom-10 -right-32 w-80 h-80 rounded-full bg-secondary/20 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-center items-center w-full p-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center"
                    >
                        <Link to="/" className="flex items-center gap-3 group mb-8">
                            <div className="flex items-center justify-center h-16 w-16 rounded-full bg-white shadow-lg overflow-hidden p-1.5">
                                <img
                                    src="/logo.png"
                                    alt="TalentGate"
                                    className="h-full w-full object-contain"
                                />
                            </div>
                            <span className="text-3xl font-bold text-white font-display">
                                TalentGate
                            </span>
                        </Link>

                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 font-display">
                            Join Us Today!
                        </h1>
                        <p className="text-lg text-white/70 max-w-md mb-8">
                            Create your account and unlock the full potential of campus placements.
                        </p>

                        <div className="space-y-4 text-left max-w-sm mx-auto">
                            {[
                                { icon: GraduationCap, text: "Students: Find your dream job" },
                                { icon: Building2, text: "Colleges: Manage placements effortlessly" },
                                { icon: Briefcase, text: "Companies: Hire top talent" },
                                { icon: Award, text: "Alumni: Mentor & guide students" },
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + i * 0.1 }}
                                    className="flex items-center gap-3 text-white/80"
                                >
                                    <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                                        <item.icon className="w-5 h-5 text-secondary" />
                                    </div>
                                    <span>{item.text}</span>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Registration Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-background overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full max-w-md"
                >
                    <div className="lg:hidden flex items-center gap-3 justify-center mb-8">
                        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white shadow-md overflow-hidden p-1">
                            <img
                                src="/logo.png"
                                alt="TalentGate"
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <span className="text-2xl font-bold font-display">TalentGate</span>
                    </div>

                    <h2 className="text-3xl font-bold font-display mb-2">Create Account</h2>
                    <p className="text-muted-foreground mb-6">
                        Step {step} of 2 - {step === 1 ? "Basic Info" : "Profile Details"}
                    </p>

                    {/* Progress Bar */}
                    <div className="h-2 bg-muted rounded-full mb-8">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-300"
                            style={{ width: step === 1 ? "50%" : "100%" }}
                        />
                    </div>

                    <Tabs value={role} onValueChange={setRole} className="mb-6">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="student" disabled={step === 2 || isInviteValid}>
                                <GraduationCap className="w-4 h-4 mr-1" /> Student
                            </TabsTrigger>
                            <TabsTrigger value="alumni" disabled={step === 2 || isInviteValid}>
                                <Award className="w-4 h-4 mr-1" /> Alumni
                            </TabsTrigger>
                            <TabsTrigger value="college" disabled={step === 2 || isInviteValid}>
                                <Building2 className="w-4 h-4 mr-1" /> College
                            </TabsTrigger>
                            <TabsTrigger value="company" disabled={step === 2 || isInviteValid}>
                                <Briefcase className="w-4 h-4 mr-1" /> Company
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {step === 1 && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="name"
                                            placeholder="John Doe"
                                            className="pl-10"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="you@example.com"
                                            className="pl-10"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    {isInviteValid && role === 'student' && allowedDomains.length > 0 && email && (
                                        <p className={`text-xs mt-1 ${
                                            allowedDomains.some(d => email.toLowerCase().endsWith(d.toLowerCase())) 
                                                ? 'text-green-600' 
                                                : 'text-red-500'
                                        }`}>
                                            {allowedDomains.some(d => email.toLowerCase().endsWith(d.toLowerCase()))
                                                ? '✓ Valid college email'
                                                : `⚠ Use your college email ending in: ${allowedDomains.join(', ')}`}
                                        </p>
                                    )}
                                    {isInviteValid && role === 'student' && allowedDomains.length > 0 && !email && (
                                        <p className="text-xs text-muted-foreground mt-1">
                                            This link requires a college email ({allowedDomains.join(', ')})
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="phone"
                                            type="tel"
                                            placeholder="+91 9876543210"
                                            className="pl-10"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                {true && (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="password">Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                                <Input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    placeholder="••••••••"
                                                    className="pl-10 pr-10"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    required
                                                    minLength={6}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                                            <div className="relative">
                                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                                <Input
                                                    id="confirmPassword"
                                                    type="password"
                                                    placeholder="••••••••"
                                                    className="pl-10"
                                                    value={confirmPassword}
                                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <Button
                                    type="button"
                                    className="w-full"
                                    size="lg"
                                    onClick={() => setStep(2)}
                                    disabled={!name || !email || !phone || !password || !confirmPassword}
                                >
                                    Continue <ArrowRight className="ml-2 w-4 h-4" />
                                </Button>
                            </>
                        )}

                        {step === 2 && role === "student" && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="college">College Name</Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="college"
                                            placeholder="IIT Delhi"
                                            className={`pl-10 ${isInviteValid ? 'bg-muted cursor-not-allowed' : ''}`}
                                            value={college}
                                            onChange={(e) => setCollege(e.target.value)}
                                            required
                                            readOnly={isInviteValid}
                                        />
                                    </div>
                                </div>

                                <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800 rounded-lg flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                                        Please enter your 10th and 12th marks accurately. These cannot be changed later. Incorrect entries may result in a ban.
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="tenthPercent">10th Percentage</Label>
                                        <Input
                                            id="tenthPercent"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            placeholder="e.g. 89.6"
                                            value={tenthPercent}
                                            onChange={(e) => setTenthPercent(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="twelfthPercent">12th Percentage</Label>
                                        <Input
                                            id="twelfthPercent"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max="100"
                                            placeholder="e.g. 85.4"
                                            value={twelfthPercent}
                                            onChange={(e) => setTwelfthPercent(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="rollNumber">Roll Number</Label>
                                    <Input
                                        id="rollNumber"
                                        placeholder="CS101"
                                        value={rollNumber}
                                        onChange={(e) => setRollNumber(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="department">Department</Label>
                                        <Select value={department} onValueChange={setDepartment} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {departments.map(dept => (
                                                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="year">Year</Label>
                                        <Select value={year} onValueChange={setYear} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {[1, 2, 3, 4, 5].map(y => (
                                                    <SelectItem key={y} value={y.toString()}>{y} Year</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cgpa">CGPA</Label>
                                    <Input
                                        id="cgpa"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="10"
                                        placeholder="8.5"
                                        value={cgpa}
                                        onChange={(e) => setCgpa(e.target.value)}
                                        required
                                    />
                                </div>
                            </>
                        )}

                        {step === 2 && role === "alumni" && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="alumniCollege">College Name</Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="alumniCollege"
                                            placeholder="Your former college"
                                            className={`pl-10 ${isInviteValid ? 'bg-muted cursor-not-allowed' : ''}`}
                                            value={college}
                                            onChange={(e) => setCollege(e.target.value)}
                                            required
                                            readOnly={isInviteValid}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="alumniCompany">Current Company</Label>
                                        <Input
                                            id="alumniCompany"
                                            placeholder="Google, TCS, etc."
                                            value={alumniCompany}
                                            onChange={(e) => setAlumniCompany(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="alumniDesignation">Designation</Label>
                                        <Input
                                            id="alumniDesignation"
                                            placeholder="SDE-1, Manager, etc."
                                            value={alumniDesignation}
                                            onChange={(e) => setAlumniDesignation(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="alumniBatchYear">Batch Year</Label>
                                        <Select value={alumniBatchYear} onValueChange={setAlumniBatchYear} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map(y => (
                                                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="alumniDept">Department</Label>
                                        <Select value={alumniDepartment} onValueChange={setAlumniDepartment} required>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {departments.map(dept => (
                                                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="alumniLinkedin">LinkedIn Profile URL</Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="alumniLinkedin"
                                            type="url"
                                            placeholder="https://linkedin.com/in/your-profile"
                                            className="pl-10"
                                            value={alumniLinkedin}
                                            onChange={(e) => setAlumniLinkedin(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </>
                        )}



                        {step === 2 && role === "company" && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="companyName">Company Name</Label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="companyName"
                                            placeholder="Google India"
                                            className="pl-10"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="industry">Industry</Label>
                                    <Select value={industry} onValueChange={setIndustry} required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Industry" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {industries.map(ind => (
                                                <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="companyWebsite">Company Website</Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="companyWebsite"
                                            type="url"
                                            placeholder="https://company.com"
                                            className="pl-10"
                                            value={companyWebsite}
                                            onChange={(e) => setCompanyWebsite(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {step === 2 && role === "college" && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="collegeName">College/University Name</Label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="collegeName"
                                            placeholder="Indian Institute of Technology"
                                            className="pl-10"
                                            value={collegeName}
                                            onChange={(e) => setCollegeName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="location">City/Location</Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="location"
                                            placeholder="Mumbai, India"
                                            className="pl-10"
                                            value={location}
                                            onChange={(e) => setLocation(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="website">College Website</Label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                        <Input
                                            id="website"
                                            type="url"
                                            placeholder="https://college.edu"
                                            className="pl-10"
                                            value={website}
                                            onChange={(e) => setWebsite(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </>
                        )}

                        {step === 2 && (
                            <div className="flex gap-3 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1"
                                    size="lg"
                                    onClick={() => setStep(1)}
                                >
                                    <ArrowLeft className="mr-2 w-4 h-4" /> Back
                                </Button>
                                <Button type="submit" className="flex-1" size="lg" disabled={isLoading}>
                                    {isLoading ? "Creating..." : "Create Account"}
                                </Button>
                            </div>
                        )}
                    </form>

                    <p className="text-center text-sm text-muted-foreground mt-8">
                        Already have an account?{" "}
                        <Link to="/login" className="text-primary font-medium hover:underline">
                            Sign in
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Loading Overlay */}
            {isLoading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-card border border-border rounded-2xl p-8 max-w-md w-full text-center shadow-2xl"
                    >
                        <div className="relative w-20 h-20 mx-auto mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                            <Building2 className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
                        </div>
                        <h3 className="text-2xl font-bold font-display mb-2">
                            {role === 'college' ? 'Setting up your Portal' :
                                role === 'company' ? 'Setting up Company Dashboard' :
                                    role === 'alumni' ? 'Setting up Alumni Profile' :
                                        'Setting up Student Profile'}
                        </h3>
                        <p className="text-muted-foreground mb-6">
                            {role === 'college'
                                ? "Please be patient while we configure your dashboard and generate your unique invite link..."
                                : "Please be patient while we create your account and setup your personalized dashboard..."}
                        </p>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-primary"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 2, repeat: Infinity }}
                            />
                        </div>
                    </motion.div>
                </div>
            )}
        </div >
    );
};

export default Register;
