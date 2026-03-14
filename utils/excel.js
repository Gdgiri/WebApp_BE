const xlsx = require('xlsx');
const fs = require('fs');

async function readExcelData(filePath) {
    return new Promise((resolve, reject) => {
        try {
            if (!fs.existsSync(filePath)) {
                return resolve({ data: [], headers: [] });
            }

            const workbook = xlsx.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const data = xlsx.utils.sheet_to_json(worksheet);

            // Extract headers from the first row of the sheet or from the keys of the first data object
            let headers = [];
            if (data.length > 0) {
                headers = Object.keys(data[0]);
            } else {
                // Try to get headers from the sheet directly if no data rows exist
                const range = xlsx.utils.decode_range(worksheet['!ref']);
                for (let C = range.s.c; C <= range.e.c; ++C) {
                    const address = xlsx.utils.encode_col(C) + "1";
                    const cell = worksheet[address];
                    if (cell) headers.push(cell.v);
                }
            }

            resolve({ data, headers });
        } catch (error) {
            console.error("Error reading Excel file", error);
            reject(error);
        }
    });
}

async function writeExcelData(filePath, data) {
    return new Promise((resolve, reject) => {
        try {
            const worksheet = xlsx.utils.json_to_sheet(data);
            const workbook = xlsx.utils.book_new();
            xlsx.utils.book_append_sheet(workbook, worksheet, "Sheet1");
            xlsx.writeFile(workbook, filePath);
            resolve();
        } catch (error) {
            console.error("Error writing Excel file", error);
            reject(error);
        }
    });
}

module.exports = {
    readExcelData,
    writeExcelData
};
