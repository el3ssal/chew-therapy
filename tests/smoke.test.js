// Smoke tests: data integrity, unlock boundaries, save validation logic mirrors.
const fs=require("fs"), assert=require("assert");
const dataSrc=fs.readFileSync("docs/js/data.js","utf8");
global.window={}; eval(dataSrc);
const {characters,sounds}=window.CHEW_DATA;
assert(characters.length>=5&&sounds.length>=5);
assert.strictEqual(new Set(characters.map(c=>c.id)).size,characters.length);
for(const c of characters){assert(c.name.ar&&c.name.en);assert(c.unlock>=0);}
const unlockAt=(items,clicks)=>items.filter(i=>clicks>=i.unlock).map(i=>i.id);
assert(!unlockAt(characters,999).includes("mint"));
assert(unlockAt(characters,1000).includes("mint"));
const main=fs.readFileSync("docs/js/main.js","utf8");
assert(!main.includes("innerHTML"),"no innerHTML");
assert(main.includes("validate"),"save validation present");
const audio=fs.readFileSync("docs/js/audio.js","utf8");
assert(audio.includes("maxOverlap"),"overlap cap");
assert(!fs.existsSync("docs/characters")&&!fs.existsSync("docs/sounds"),"no undocumented media dirs");
console.log("smoke tests OK");

// Corrupt-save validation: extract validate() with its dependencies stubbed.
const mainSrc=fs.readFileSync("docs/js/main.js","utf8");
const validateSrc=mainSrc.slice(mainSrc.indexOf("function defaults"),mainSrc.indexOf("function faceSVG"));
global.window.CHEW_DATA=window.CHEW_DATA; eval(validateSrc);
const bad=validate({highScore:-5,totalClicks:"x",volume:9,unlockedChars:"nope",selectedChar:"ghost",lang:"fr"});
assert.strictEqual(bad.highScore,0); assert.strictEqual(bad.volume,1);
assert.deepStrictEqual(bad.unlockedChars,["round"]); assert.strictEqual(bad.selectedChar,"round");
assert.strictEqual(bad.lang,"ar");
console.log("corrupt-save validation OK");
