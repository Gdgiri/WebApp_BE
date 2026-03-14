const { readCSVData } = require('./utils/csv');
const { readExcelData } = require('./utils/excel');
const path = require('path');

const csvPath = path.join(__dirname, 'data', 'data.csv');
const xlsxPath = path.join(__dirname, 'data', 'data.xlsx');

async function test() {
    console.log("Testing CSV...");
    try {
        const csvResult = await readCSVData(csvPath);
        console.log("CSV Headers:", csvResult.headers);
        console.log("CSV Data count:", csvResult.data.length);
        if (csvResult.data.length > 0) {
            console.log("CSV First row keys:", Object.keys(csvResult.data[0]));
        }
    } catch (e) {
        console.error("CSV Error:", e);
    }

    console.log("\nTesting Excel...");
    try {
        const xlsxResult = await readExcelData(xlsxPath);
        console.log("Excel Headers:", xlsxResult.headers);
        console.log("Excel Data count:", xlsxResult.data.length);
        if (xlsxResult.data.length > 0) {
            console.log("Excel First row keys:", Object.keys(xlsxResult.data[0]));
        }
    } catch (e) {
        console.error("Excel Error:", e);
    }
}

test();
