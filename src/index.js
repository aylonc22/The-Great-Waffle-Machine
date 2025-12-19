import fs from 'fs';
import Scheduler from './scheduler.js';

const filePath = process.argv[2];
if (!filePath) {
    console.error('Please provide a JSON file path');
    process.exit(1);
}

const rawData = fs.readFileSync(filePath);
const scheduleJson = JSON.parse(rawData);

const scheduler = new Scheduler(scheduleJson);

(async () => {
    await scheduler.runAll();
    scheduler.printResults();
})();
