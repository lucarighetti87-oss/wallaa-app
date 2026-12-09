import {execFileSync} from 'node:child_process';
const version=execFileSync('xcrun',['--sdk','iphoneos','--show-sdk-version'],{encoding:'utf8'}).trim();
const [major,minor=0]=version.split('.').map(Number);
if(!(major>27||(major===27&&minor>=1)))throw new Error(`Duo release requires iOS SDK 27.1 or later; installed SDK: ${version}. Update macOS to at least 26.6 and install Xcode 27.1 or later. A legacy-SDK build will keep compatibility letterboxing.`);
console.log(`Duo SDK preflight passed: ${version}`);
