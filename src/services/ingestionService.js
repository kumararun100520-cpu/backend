const csv = require('csv-parser');
const { Readable } = require('stream');
const BillingData = require('../models/BillingData');

/**
 * Service to process uploaded CSV file buffer and insert into Database
 * @param {Buffer} fileBuffer - The buffer of the uploaded file
 * @param {String} companyId - ID of the company
 * @returns {Promise<Object>} - Status of the insertion
 */
const processCSV = (fileBuffer, companyId) => {
  return new Promise((resolve, reject) => {
    const results = [];
    const stream = Readable.from(fileBuffer);

    stream
      .pipe(csv())
      .on('data', (data) => {
        // Map the CSV data to our model structure
        // Assuming CSV headers: serviceName, cost, usage, region, timestamp
        // or any case-insensitive variations since we will parse them.
        try {
          // Find keys case insensitively if exact match isn't there, checking multiple possible aliases
          const getVal = (...keys) => {
            const rowKeys = Object.keys(data);
            for (const key of keys) {
              const foundKey = rowKeys.find(k => k.trim().toLowerCase() === key.toLowerCase());
              if (data[foundKey] !== undefined && data[foundKey] !== '') return data[foundKey];
            }
            return undefined;
          };

          const serviceName = getVal('serviceName', 'service', 'category', 'industry', 'name', 'product');
          const costStr = getVal('cost', 'billedamount', 'amount', 'total', 'price', 'billed_amount');
          // If usage isn't provided, default to 100 so it doesn't accidentally trigger "Idle Resource" anomalies for everything
          const usageStr = getVal('usage', 'quantity', 'units') || '100'; 
          const region = getVal('region', 'country', 'location', 'zone') || 'global';
          const timestampStr = getVal('timestamp', 'date', 'month', 'time', 'period') || new Date().toISOString();

          let parsedDate = new Date(timestampStr);
          if (isNaN(parsedDate.getTime())) {
            // Handle specific formatted dates like "2009-1"
            if (/^\d{4}-\d{1,2}$/.test(timestampStr)) {
               const parts = timestampStr.split('-');
               parsedDate = new Date(parts[0], parts[1] - 1, 1);
            } else {
               parsedDate = new Date();
            }
          }

          if (serviceName && costStr !== undefined) {
            results.push({
              companyId,
              serviceName: serviceName.trim(),
              cost: parseFloat(costStr.replace(/[^0-9.-]+/g,"")) || 0, // Strip characters like $ before parse
              usage: parseFloat(usageStr) || 100,
              region: region.trim(),
              timestamp: parsedDate
            });
          }
        } catch (error) {
          console.error(`Error parsing row: ${error.message}`);
        }
      })
      .on('end', async () => {
        try {
          if (results.length === 0) {
            console.log('No valid data found in CSV');
            return resolve({ count: 0 });
          }
          
          // Bulk insert for efficiency
          const inserted = await BillingData.insertMany(results);
          resolve({ count: inserted.length });
        } catch (error) {
          reject(error);
        }
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

module.exports = {
  processCSV
};
