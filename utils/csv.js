const fs = require('fs');
const csvParser = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

function readCSVData(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        let fileHeaders = [];
        if (!fs.existsSync(filePath)) {
            return resolve({ data: [], headers: [] });
        }

        fs.createReadStream(filePath)
            .pipe(csvParser())
            .on('headers', (headers) => {
                fileHeaders = headers;
            })
            .on('data', (data) => results.push(data))
            .on('end', () => {
                resolve({ data: results, headers: fileHeaders });
            })
            .on('error', (error) => {
                console.error("Error reading CSV", error);
                reject(error);
            });
    });
}

async function writeCSVData(filePath, data, fileHeaders = []) {
    // Determine headers from fileHeaders or from data's keys
    let headerKeys = [];
    if (fileHeaders && fileHeaders.length > 0) {
        headerKeys = fileHeaders;
    } else if (data && data.length > 0) {
        headerKeys = Object.keys(data[0]);
    } else {
        // Fallback default headers if absolutely nothing is provided
        headerKeys = ['id', 'name', 'phone', 'notes'];
    }

    const csvHeaders = headerKeys.map(key => ({
        id: key, title: key
    }));

    const csvWriter = createCsvWriter({
        path: filePath,
        header: csvHeaders
    });

    try {
        await csvWriter.writeRecords(data || []);
    } catch (error) {
        console.error("Error writing CSV", error);
        throw error;
    }
}

module.exports = {
    readCSVData,
    writeCSVData
};
