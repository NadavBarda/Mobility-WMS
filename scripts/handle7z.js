require('dotenv').config()
const path = require('path');
const { exec } = require("child_process");

const partial = process.argv.find(arg => arg === '--partial' ||arg ===  '-p')

const file = `client-${partial ? 'no' : 'with'}assets.zip`
const zipPATH =  process.env.SEVEN_ZIP || process.argv[3] || '7z'
const distDir = path.join(__dirname,'..','dist')


const command = `"${zipPATH}" a -tzip ${partial ? '' : '-r'} "${path.join(distDir,file)}" "${path.join(distDir,'client','*.*')}"`

console.log(command);

exec(command, (error, stdout, stderr) => {
    if (error) {
        console.log(`error: ${error.message}`);
        return;
    }
    if (stderr) {
        console.log(`stderr: ${stderr}`);
        return;
    }
    console.log(`stdout: ${stdout}`);
    process.emit(0)
});
