export async function executeInstruction(innie, instr, innies) {
    const parts = instr.split(' ');
    const command = parts[0];
    const rest = parts.slice(1).join(' ').trim();

    const getDepsFromRest = (str) => {
        if (str.startsWith('[')) {
            return str.replace(/[\[\]]/g, '').split(',').map(s => s.trim()).filter(id => innies[id]);
        }
        if (innies[str]) return [str];
        return [];
    };

    const getConditionDeps = (cond) => {
        const words = cond.match(/[A-Z_]+/g) || [];
        const keywords = new Set(['ANY', 'ALL', 'OF', 'IF']);
        return words.filter(w => innies[w] && !keywords.has(w));
    };

    switch (command) {
        case 'LOAD':
            innie.currentValue = parseInt(rest);
            return true;

        case 'ADD':
        case 'MULTIPLY':
        case 'MODULO': {
            const deps = getDepsFromRest(rest);
            const unresolved = deps.filter(id => innies[id].finalValue === null);

            if (unresolved.length > 0) {
                innie.waitingOn = new Set(unresolved);
                return false;
            }
            
            innie.waitingOn.clear();
            let operandValue;

            if (deps.length > 0) {
                operandValue = deps.reduce((acc, id) => {
                    const val = innies[id].finalValue;
                    return command === 'ADD' ? acc + val : acc * val;
                }, command === 'ADD' ? 0 : 1);
            } else {
                operandValue = parseInt(rest);
            }

            if (command === 'ADD') innie.currentValue += operandValue;
            else if (command === 'MULTIPLY') innie.currentValue *= operandValue;
            else innie.currentValue %= operandValue;
            
            return true;
        }

        case 'WAFFLE':
            innie.finalValue = innie.currentValue;
            return true;

        case 'WELLNESS_CHECK': {
            const deps = getConditionDeps(rest);
            const unresolved = deps.filter(id => innies[id].finalValue === null);

            if (unresolved.length > 0) {
                innie.waitingOn = new Set(unresolved);
                return false;
            }

            innie.waitingOn.clear();
            if (evaluateCondition(rest, innies)) {
                console.log(`[ALERT] Wellness Check triggered for ${innie.id}. Work reset to 0.`);
                innie.currentValue = 0;
            }
            return true;
        }

        case 'CONDITIONAL_ADD': {
            const [listStr, condStr] = rest.split(' IF ');
            const listDeps = getDepsFromRest(listStr);
            const condDeps = getConditionDeps(condStr);
            
            const unresolved = [...listDeps, ...condDeps].filter(id => innies[id].finalValue === null);
            if (unresolved.length > 0) {
                innie.waitingOn = new Set(unresolved);
                return false;
            }

            innie.waitingOn.clear();
            if (evaluateCondition(condStr, innies)) {
                const sum = listDeps.reduce((acc, id) => acc + innies[id].finalValue, 0);
                innie.currentValue += sum;
                console.log(`[Condition] ${innie.id} met condition. Added ${sum} from [${listDeps}]`);
            }
            return true;
        }
        default:
            return true;
    }
}

function evaluateCondition(cond, innies) {
    const parts = cond.split(/\s+/);
    const leftId = parts[0];
    const leftVal = innies[leftId] ? innies[leftId].finalValue : parseInt(leftId);
    const operator = parts[1];

    if (cond.includes('ANY OF') || cond.includes('ALL OF')) {
        const listMatch = cond.match(/\[(.*?)\]/);
        const ids = listMatch[1].split(',').map(s => s.trim()).filter(id => innies[id]);
        const results = ids.map(id => compare(leftVal, operator, innies[id].finalValue));
        return cond.includes('ANY OF') ? results.some(r => r) : results.every(r => r);
    }

    const rightId = parts[2];
    const rightVal = innies[rightId] ? innies[rightId].finalValue : parseInt(rightId);
    return compare(leftVal, operator, rightVal);
}

function compare(a, op, b) {
    switch(op) {
        case '>': return a > b;
        case '>=': return a >= b;
        case '<': return a < b;
        case '<=': return a <= b;
        case '==': return a === b;
        case '!=': return a !== b;
        default: return false;
    }
}