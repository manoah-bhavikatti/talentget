import React from 'react';
import { formatCgpa } from '@/lib/utils';
import {
    Mail, Phone, MapPin, Linkedin, Github, Globe, GraduationCap,
    Briefcase, Award, Code, CheckCircle, ExternalLink
} from 'lucide-react';

interface ResumeTemplateProps {
    profile: any;
    skills: any[];
    certifications: any[];
}

const ResumeTemplate = React.forwardRef<HTMLDivElement, ResumeTemplateProps>(({ profile, skills, certifications }, ref) => {
    if (!profile) return null;

    return (
        <div ref={ref} className="bg-white text-gray-900 p-8 w-full max-w-[800px] mx-auto shadow-2xl font-serif leading-relaxed" id="resume-content">
            {/* Header */}
            <header className="border-b-2 border-primary pb-6 mb-6">
                <h1 className="text-4xl font-extrabold uppercase tracking-tight text-gray-900 mb-2">
                    {profile.user?.name}
                </h1>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1"><Mail size={14} /> {profile.user?.email}</div>
                    {profile.user?.phone && <div className="flex items-center gap-1"><Phone size={14} /> {profile.user?.phone}</div>}
                    <div className="flex items-center gap-1"><MapPin size={14} /> {profile.college?.collegeName}</div>
                </div>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-blue-600 font-medium italic">
                    {profile.linkedinUrl && <a href={profile.linkedinUrl} className="flex items-center gap-1 hover:underline"><Linkedin size={14} /> LinkedIn</a>}
                    {profile.githubUrl && <a href={profile.githubUrl} className="flex items-center gap-1 hover:underline"><Github size={14} /> GitHub</a>}
                    {profile.resumeUrl && <a href={profile.resumeUrl} className="flex items-center gap-1 hover:underline"><Globe size={14} /> Portfolio</a>}
                </div>
            </header>

            {/* Profile Summary */}
            <section className="mb-6">
                <h2 className="text-lg font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                    <CheckCircle size={18} /> Professional Summary
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed font-sans">
                    {profile.about || `Hardworking ${profile.department} student with a CGPA of ${formatCgpa(profile.cgpa)}. Passionate about technology and eager to contribute to innovative projects. Certified in ${certifications.length > 0 ? certifications[0].title : 'various skills'}.`}
                </p>
            </section>

            {/* Education */}
            <section className="mb-6">
                <h2 className="text-lg font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                    <GraduationCap size={18} /> Education
                </h2>
                <div className="space-y-3">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-bold text-gray-900">{profile.college?.collegeName}</h3>
                            <p className="text-sm italic text-gray-600">Bachelor of Technology in {profile.department}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-gray-900">CGPA: {formatCgpa(profile.cgpa)}</p>
                            <p className="text-xs text-gray-500">Graduating Year: {profile.year}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Skills */}
            <section className="mb-6">
                <h2 className="text-lg font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                    <Code size={18} /> Technical Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                    {skills.map((skill, idx) => (
                        <div key={idx} className="bg-gray-100 px-3 py-1 rounded text-xs font-semibold text-gray-800 border-l-2 border-primary">
                            {skill.name} • {skill.level}
                        </div>
                    ))}
                </div>
            </section>

            {/* Certifications */}
            {certifications.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-lg font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                        <Award size={18} /> Certifications
                    </h2>
                    <div className="space-y-4">
                        {certifications.map((cert, idx) => (
                            <div key={idx} className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-sm text-gray-900">{cert.title}</h3>
                                    <p className="text-xs text-gray-600">{cert.issuingOrg}</p>
                                </div>
                                {cert.issueDate && (
                                    <p className="text-xs text-gray-500 font-medium">
                                        {new Date(cert.issueDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Placeholder for Experience/Projects (Phase 5) */}
            <section className="mb-6 opacity-60 italic">
                <h2 className="text-lg font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-2">
                    <Briefcase size={18} /> Academic Projects & Internships
                </h2>
                <p className="text-xs text-gray-500">Detailed project experience from your student profile will appear here.</p>
            </section>

            {/* Footer */}
            <footer className="mt-12 pt-4 border-t border-gray-100 text-center">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                    Generated via TalentGate Placement Hub • {new Date().toLocaleDateString()}
                </p>
            </footer>
        </div>
    );
});

ResumeTemplate.displayName = 'ResumeTemplate';

export default ResumeTemplate;
