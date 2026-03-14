const { readExcelData, writeExcelData } = require('./utils/excel');
const path = require('path');

async function testUpdate() {
    const xlsxPath = path.join(__dirname, 'data', 'data.xlsx');
    console.log("Reading Excel...");
    try {
        const { data } = await readExcelData(xlsxPath);
        console.log("Found", data.length, "rows.");

        const idToFind = "1";
        const index = data.findIndex(row => {
            const rowId = row.id || row['#'] || row.Code || row.code;
            return String(rowId) === String(idToFind);
        });

        if (index === -1) {
            console.error("Record 1 not found!");
            return;
        }

        console.log("Updating row index", index);
        data[index] = { ...data[index], notes: "Test Update " + Date.now() };

        console.log("Writing Excel...");
        await writeExcelData(xlsxPath, data);
        console.log("✅ Success!");
    } catch (e) {
        console.error("❌ Error during test:", e);
    }
}

testUpdate();
