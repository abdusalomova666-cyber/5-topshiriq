const crypto = require('crypto');

/**
 * Block klassi: index, timestamp, data, hash, previousHash va nonce.
 */
class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    /**
     * Hash hisoblash funksiyasi (SHA-256)
     */
    calculateHash() {
        return crypto
            .createHash('sha256')
            .update(
                this.index +
                this.previousHash +
                this.timestamp +
                JSON.stringify(this.data) +
                this.nonce
            )
            .digest('hex');
    }

    /**
     * Proof-of-Work (oddiy mining)
     * @param {number} difficulty 
     */
    mineBlock(difficulty) {
        while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
            this.nonce++;
            this.hash = this.calculateHash();
        }
        console.log(`Blok mayning qilindi (#${this.index}): ${this.hash}`);
    }
}

/**
 * Blockchain klassi: zanjir boshqaruvi va validatsiya
 */
class Blockchain {
    constructor() {
        this.chain = [this.createGenesisBlock()];
        this.difficulty = 4; // Mayning qiyinchilik darajasi
    }

    /**
     * Genesis blokni yarating
     */
    createGenesisBlock() {
        return new Block(0, "01/01/2026", "Genesis Block", "0");
    }

    getLatestBlock() {
        return this.chain[this.chain.length - 1];
    }

    /**
     * Yangi blok qo‘shish funksiyasi
     * @param {Block} newBlock 
     */
    addBlock(newBlock) {
        newBlock.previousHash = this.getLatestBlock().hash;
        newBlock.mineBlock(this.difficulty);
        this.chain.push(newBlock);
    }

    /**
     * Zanjir validatsiya funksiyasi
     */
    isChainValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousBlock = this.chain[i - 1];

            // 1. Joriy blokning hashi to'g'riligini tekshirish
            if (currentBlock.hash !== currentBlock.calculateHash()) {
                console.log(`Xato: #${currentBlock.index} blokning hashi mos kelmadi!`);
                return false;
            }

            // 2. Blokning oldingi hash bilan bog'liqligini tekshirish
            if (currentBlock.previousHash !== previousBlock.hash) {
                console.log(`Xato: #${currentBlock.index} blok oldingi blok bilan bog'lanmagan!`);
                return false;
            }
        }
        return true;
    }
}

// --- Dasturni ishga tushirish va tekshirish ---

let nozimaChain = new Blockchain();

console.log('--- Blockchain yaratilmoqda ---');

console.log('1-blok mayning qilinmoqda...');
nozimaChain.addBlock(new Block(1, "15/04/2026", { user: "Ali", amount: 50 }));

console.log('2-blok mayning qilinmoqda...');
nozimaChain.addBlock(new Block(2, "16/04/2026", { user: "Vali", amount: 100 }));

console.log('\nBlockchain validatsiyasi: ' + (nozimaChain.isChainValid() ? '✅ To\'g\'ri' : '❌ Buzilgan'));

// Ma’lumot o‘zgarsa, zanjir buzilishini tekshirish
console.log('\n--- Blok ma\'lumotini o\'zgartiramiz (Tampering) ---');
nozimaChain.chain[1].data = { user: "Ali", amount: 5000 }; // Ma'lumot o'zgartirildi
// nozimaChain.chain[1].hash = nozimaChain.chain[1].calculateHash(); // Hashni qayta hisoblasak ham, keyingi blok "previousHash"i xato bo'ladi

console.log('Blockchain validatsiyasi (o\'zgarishdan keyin): ' + (nozimaChain.isChainValid() ? '✅ To\'g\'ri' : '❌ Buzilgan'));

console.log('\n--- Bloklar ro\'yxati ---');
console.log(JSON.stringify(nozimaChain, null, 4));
