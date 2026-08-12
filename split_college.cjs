const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'server/src/controllers/collegeController.ts');
const content = fs.readFileSync(filePath, 'utf-8');

// The file has helper getCollegeFromUser at top.
const lines = content.split('\n');

// Find function boundaries
const extractFunction = (funcName) => {
    const startRegex = new RegExp(`^export const ${funcName} =`);
    let startIdx = lines.findIndex(l => startRegex.test(l));
    if (startIdx === -1) return '';
    
    let endIdx = startIdx;
    let braceCount = 0;
    let started = false;
    for (let i = startIdx; i < lines.length; i++) {
        const line = lines[i];
        if (line.includes('{')) { braceCount += (line.match(/{/g) || []).length; started = true; }
        if (line.includes('}')) { braceCount -= (line.match(/}/g) || []).length; }
        if (started && braceCount === 0) {
            endIdx = i;
            break;
        }
    }
    return lines.slice(startIdx, endIdx + 1).join('\n');
};

const imports = `import { Request, Response } from 'express';
import prisma from '../config/database';
import bcrypt from 'bcryptjs';
import { hybridCache } from '../utils/cache';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

export async function getCollegeFromUser(userId: string) {
    const cacheKey = \`college:user:\${userId}\`;
    let college = await hybridCache.get<any>(cacheKey);
    if (college) return college;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { college: true }
    });
    if (!user?.college) return null;

    await hybridCache.set(cacheKey, user.college, 300); // Cache 5 min
    return user.college;
}
`;

const studentFuncs = ['importStudents', 'getCollegeStudents', 'addSingleStudent', 'approveStudent', 'rejectStudent'];
const prepFuncs = ['createMockSession', 'deleteMockSession', 'createPrepResource', 'deletePrepResource', 'getPrepAndMockData'];
const attendanceFuncs = ['markAttendance', 'getDriveAttendance'];
const statsFuncs = ['getDashboardStats', 'getRecentApplications', 'getCollegeDrives'];
const profileFuncs = ['updateCollegeProfile'];
const alumniFuncs = ['getPendingContributions', 'reviewContribution'];

const writeController = (name, funcs) => {
    let body = imports + '\n';
    funcs.forEach(f => {
        body += extractFunction(f) + '\n\n';
    });
    fs.writeFileSync(path.join(__dirname, 'server/src/controllers/' + name + '.ts'), body);
};

writeController('collegeStudentController', studentFuncs);
writeController('collegePrepController', prepFuncs);
writeController('collegeAttendanceController', attendanceFuncs);
writeController('collegeDashboardController', [...statsFuncs, ...profileFuncs, ...alumniFuncs]);

// Now update routes/colleges.ts
const routesPath = path.join(__dirname, 'server/src/routes/colleges.ts');
let routesContent = fs.readFileSync(routesPath, 'utf-8');

routesContent = routesContent.replace(
    "import * as collegeController from '../controllers/collegeController';",
    `import * as collegeDashboardController from '../controllers/collegeDashboardController';
import * as collegeStudentController from '../controllers/collegeStudentController';
import * as collegePrepController from '../controllers/collegePrepController';
import * as collegeAttendanceController from '../controllers/collegeAttendanceController';`
);

routesContent = routesContent
    .replace(/collegeController\.getDashboardStats/g, 'collegeDashboardController.getDashboardStats')
    .replace(/collegeController\.getRecentApplications/g, 'collegeDashboardController.getRecentApplications')
    .replace(/collegeController\.getCollegeDrives/g, 'collegeDashboardController.getCollegeDrives')
    .replace(/collegeController\.updateCollegeProfile/g, 'collegeDashboardController.updateCollegeProfile')
    .replace(/collegeController\.getPendingContributions/g, 'collegeDashboardController.getPendingContributions')
    .replace(/collegeController\.reviewContribution/g, 'collegeDashboardController.reviewContribution')
    
    .replace(/collegeController\.getCollegeStudents/g, 'collegeStudentController.getCollegeStudents')
    .replace(/collegeController\.importStudents/g, 'collegeStudentController.importStudents')
    .replace(/collegeController\.addSingleStudent/g, 'collegeStudentController.addSingleStudent')
    .replace(/collegeController\.approveStudent/g, 'collegeStudentController.approveStudent')
    .replace(/collegeController\.rejectStudent/g, 'collegeStudentController.rejectStudent')
    
    .replace(/collegeController\.getPrepAndMockData/g, 'collegePrepController.getPrepAndMockData')
    .replace(/collegeController\.createMockSession/g, 'collegePrepController.createMockSession')
    .replace(/collegeController\.deleteMockSession/g, 'collegePrepController.deleteMockSession')
    .replace(/collegeController\.createPrepResource/g, 'collegePrepController.createPrepResource')
    .replace(/collegeController\.deletePrepResource/g, 'collegePrepController.deletePrepResource')
    
    .replace(/collegeController\.markAttendance/g, 'collegeAttendanceController.markAttendance')
    .replace(/collegeController\.getDriveAttendance/g, 'collegeAttendanceController.getDriveAttendance');

fs.writeFileSync(routesPath, routesContent);

console.log("Successfully split collegeController.ts and updated routes.");
