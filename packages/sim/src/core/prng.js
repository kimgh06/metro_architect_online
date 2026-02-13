"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PRNG = void 0;
class PRNG {
    state;
    constructor(seed) {
        this.state = seed | 0;
    }
    nextInt() {
        this.state = (this.state + 0x6d2b79f5) | 0;
        let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return (t ^ (t >>> 14)) >>> 0;
    }
    range(min, max) {
        const span = max - min + 1;
        return min + (this.nextInt() % span);
    }
    permille() {
        return this.nextInt() % 1001;
    }
    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = this.nextInt() % (i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }
    getState() {
        return this.state;
    }
}
exports.PRNG = PRNG;
//# sourceMappingURL=prng.js.map