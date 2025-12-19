import Innie from './innie.js';
import { executeInstruction } from './instructions.js';

export default class Scheduler {
    constructor(scheduleJson) {
        this.innies = {};
        for (const d of scheduleJson.innies) {
            this.innies[d.id] = new Innie(d.id, d.schedule);
        }
    }

    async runAll() {
        console.log("--- WORKDAY START ---");
        const tasks = Object.values(this.innies).map(innie => this.runInnie(innie));
        await Promise.all(tasks);
        console.log("--- WORKDAY END ---");
    }

    async runInnie(innie) {
        const shiftStack = [];
        console.log(`[Arrival] Innie ${innie.id} has entered the severed floor.`);

        while (!innie.isFinished()) {
            this.detectDeadlocks();
            if (innie.finalValue === -1) {
                console.error(`[Terminated] Innie ${innie.id} workday ended due to deadlock protocol.`);
                break;
            }

            const instr = innie.instructions[innie.pc];

            if (instr.startsWith('SHIFT')) {
                const times = parseInt(instr.match(/\d+/)[0]);
                shiftStack.push({ startPc: innie.pc + 1, remaining: times });
                innie.pc++;
                continue;
            }

            if (instr === 'END_SHIFT') {
                const currentLoop = shiftStack[shiftStack.length - 1];
                currentLoop.remaining--;
                
                if (currentLoop.remaining > 0) {
                    innie.pc = currentLoop.startPc;
                } else {
                    shiftStack.pop();
                    innie.pc++;
                }
                continue;
            }

            const success = await executeInstruction(innie, instr, this.innies);
            
            if (success) {
                console.log(`[Action] Innie ${innie.id} executed: ${instr} (Current Value: ${innie.currentValue})`);
                if (instr === 'WAFFLE') {
                    console.log(`[Commit] Innie ${innie.id} submitted work to the registry: ${innie.finalValue}`);
                }
                innie.pc++;
            } else {
                console.log(`[Stalled] Innie ${innie.id} is waiting for: ${Array.from(innie.waitingOn).join(', ')}`);
                await new Promise(resolve => setTimeout(resolve, 1));
            }
        }
        console.log(`[Departure] Innie ${innie.id} has clocked out.`);
    }

    detectDeadlocks() {
        const visited = new Set();
        const stack = new Set();

        const dfs = (id) => {
            if (stack.has(id)) return true;
            if (visited.has(id)) return false;
            
            visited.add(id);
            stack.add(id);
            
            const innie = this.innies[id];
            for (const dep of innie.waitingOn) {
                if (dfs(dep)) return true;
            }
            
            stack.delete(id);
            return false;
        };

        for (const id in this.innies) {
            if (this.innies[id].finalValue === null && dfs(id)) {
                console.warn(`[Alert] Deadlock cycle detected involving Innie ${id}. Intervening...`);
                this.innies[id].finalValue = -1;
                this.innies[id].waitingOn.clear();
            }
        }
    }

    printResults() {
        console.log("\n--- FINAL WORK PRODUCTS ---");
        for (const id in this.innies) {
            console.log(`${id}: ${this.innies[id].finalValue}`);
        }
    }
}