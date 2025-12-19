export default class Innie {
    constructor(id, schedule) {
        this.id = id;
        this.schedule = schedule;
        this.instructions = schedule
            .split('\n')
            .map(s => s.trim())
            .filter(s => s.length > 0);
        this.currentValue = 0;
        this.finalValue = null;
        this.pc = 0;
        this.waitingOn = new Set();
    }

    isFinished() {
        return this.pc >= this.instructions.length;
    }
}
