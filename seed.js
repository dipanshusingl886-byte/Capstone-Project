require("dotenv").config();
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const connectDB = require("./config/db");
const Property = require("./models/Property");

function loadDefaultProperties() {
    const filePath = path.join(__dirname, "properties-data.js");
    const code = fs.readFileSync(filePath, "utf8");
    const sandbox = { window: {}, localStorage: { getItem: () => null } };
    vm.runInNewContext(code, sandbox);
    return sandbox.window.RENTEASE_DEFAULT_PROPERTIES || [];
}

async function seedDatabaseIfEmpty() {
    const count = await Property.countDocuments();
    if (count > 0) {
        return { seeded: false, count };
    }
    const defaults = loadDefaultProperties();
    if (defaults.length > 0) {
        await Property.insertMany(defaults);
    }
    console.log(`Seeded ${defaults.length} default properties into MongoDB.`);
    return { seeded: true, count: defaults.length };
}

if (require.main === module) {
    (async () => {
        const connected = await connectDB();
        if (!connected) {
            process.exit(1);
        }
        await Property.deleteMany({ isCustom: { $ne: true } });
        const defaults = loadDefaultProperties();
        await Property.insertMany(defaults);
        console.log(`Inserted ${defaults.length} verified properties into MongoDB.`);
        process.exit(0);
    })();
}

module.exports = { loadDefaultProperties, seedDatabaseIfEmpty };
