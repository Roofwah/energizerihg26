const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');
const iconv = require('iconv-lite');

// ALWAYS change to the correct directory regardless of where the script is run from
const serverDir = path.resolve(__dirname);
process.chdir(serverDir);
console.log('Server directory set to:', serverDir);

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
  } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

// Database setup
const dbPath = path.resolve(__dirname, 'sales.db');
console.log('Using database file:', dbPath);
const db = new sqlite3.Database(dbPath);

  // Create sales table for energizerww data
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    Number TEXT NOT NULL,
    Store TEXT NOT NULL,
    State TEXT NOT NULL,
    Sold TEXT,
    Displayed TEXT,
    Unpacked TEXT,
    "MAX AA 16PK $" TEXT,
    "MAX AA 16PK" TEXT,
    "Sales % growth vs last year" TEXT,
    "Units % growth vs last year" TEXT,
    "Units per Store per week" TEXT,
    "MAX AAA 16PK $" TEXT,
    "MAX AAA 16PK" TEXT,
    "Units per Store per week_2" TEXT,
    "Total Sales" TEXT,
    "Total Units" TEXT
  )`);

  // Start server immediately for testing
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  
  // Load energizerww25.csv into the database in background
  loadSalesCSV()
    .then(() => {
      console.log('CSV data loaded successfully');
    })
    .catch(err => {
      console.error('Failed to load CSV data:', err);
    });
});

// API Routes

// Get all sales data
app.get('/api/sales', (req, res) => {
  const { state, store } = req.query;
  let query = `SELECT id, Number, Store, State, 
    Sold, Displayed, Unpacked, "AA16PK$", AA16PK, 
    "growth$", "growth%", 
    upwAA, "AAA$", AAA16PK, 
    upwAAA, "Total Sales", "Total Units",
    "23597SOH", "425291SOH", "Weeks in stock AAA", "Weeks in stock AA"
    FROM sales`;
  let params = [];
  
  if (state && store) {
    query += ' WHERE State = ? AND Store = ?';
    params = [state, store];
  } else if (state) {
    query += ' WHERE State = ?';
    params = [state];
  } else if (store) {
    query += ' WHERE Store = ?';
    params = [store];
  }
  
  query += ' ORDER BY id DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching sales data:', err);
      res.status(500).json({ error: 'Failed to fetch sales data' });
      return;
    }
    res.json(rows);
  });
});

// Get sales data by store (for frontend compatibility)
app.get('/api/sales/:store', (req, res) => {
  const { store } = req.params;
  const query = 'SELECT * FROM sales WHERE Store = ? ORDER BY id DESC';
  
  db.all(query, [store], (err, rows) => {
    if (err) {
      console.error('Error fetching sales data for store:', err);
      res.status(500).json({ error: 'Failed to fetch sales data' });
      return;
    }
    res.json(rows);
  });
});

// Get sales summary by state
app.get('/api/sales/summary/state', (req, res) => {
  const { state } = req.query;
  let query = `
    SELECT 
      State,
      COUNT(*) as transaction_count,
      COUNT(CASE WHEN INTERIOR != '' THEN 1 END) as interior_count,
      COUNT(CASE WHEN "WASH & PREP" != '' THEN 1 END) as wash_prep_count,
      COUNT(CASE WHEN "WAX & SHINE" != '' THEN 1 END) as wax_shine_count,
      COUNT(CASE WHEN "WHEEL & TYRE" != '' THEN 1 END) as wheel_tyre_count,
      COUNT(CASE WHEN "Ultra Shield" != '' THEN 1 END) as ultrashield_count,
      COUNT(CASE WHEN Ceramics != '' THEN 1 END) as ceramics_count
    FROM sales
  `;
  let params = [];

  if (state) {
    query += ' WHERE State = ?';
    params = [state];
  }

  query += ' GROUP BY State';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching sales summary:', err);
      res.status(500).json({ error: 'Failed to fetch sales summary' });
      return;
    }
    res.json(rows);
  });
});

// Get sales summary by store
app.get('/api/sales/summary/store', (req, res) => {
  const { state, store } = req.query;
  let query = `
    SELECT 
      State,
      Store,
      COUNT(*) as transaction_count,
      COUNT(CASE WHEN INTERIOR != '' THEN 1 END) as interior_count,
      COUNT(CASE WHEN "WASH & PREP" != '' THEN 1 END) as wash_prep_count,
      COUNT(CASE WHEN "WAX & SHINE" != '' THEN 1 END) as wax_shine_count,
      COUNT(CASE WHEN "WHEEL & TYRE" != '' THEN 1 END) as wheel_tyre_count,
      COUNT(CASE WHEN "Ultra Shield" != '' THEN 1 END) as ultrashield_count,
      COUNT(CASE WHEN Ceramics != '' THEN 1 END) as ceramics_count
    FROM sales
  `;
  let params = [];

  if (state && store) {
    query += ' WHERE State = ? AND Store = ?';
    params = [state, store];
  } else if (state) {
    query += ' WHERE State = ?';
    params = [state];
  }

  query += ' GROUP BY State, Store';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching store summary:', err);
      res.status(500).json({ error: 'Failed to fetch store summary' });
      return;
    }
    res.json(rows);
  });
});



// Get available states
app.get('/api/states', (req, res) => {
  db.all('SELECT DISTINCT State FROM sales ORDER BY State', (err, rows) => {
    if (err) {
      console.error('Error fetching states:', err);
      res.status(500).json({ error: 'Failed to fetch states' });
      return;
    }
    console.log('DEBUG /api/states rows:', rows);
    res.json(rows.map(row => row.State));
  });
});

// Get stores by state
app.get('/api/stores/:state', (req, res) => {
  const { state } = req.params;
  db.all('SELECT DISTINCT Store FROM sales WHERE State = ? ORDER BY Store', [state], (err, rows) => {
    if (err) {
      console.error('Error fetching stores:', err);
      res.status(500).json({ error: 'Failed to fetch stores' });
      return;
    }
    res.json(rows.map(row => row.Store));
  });
});

// Get store-specific data for loading step
app.get('/api/store-data/:store', (req, res) => {
  const { store } = req.params;
  
  // Get store data for the specific store - lookup by store number (Number column)
  // Updated to use new column names from updated CSV
  const query = `
    SELECT Number, Store, State, Sold, Displayed, Unpacked, 
           AA16PK, AAA16PK, "growth%" as growth, 
           upwAA as unitsPerWeekAA, upwAAA as unitsPerWeekAAA,
           "Weeks in stock AAA" as weeksInStockAAA, "Weeks in stock AA" as weeksInStockAA,
           "23597SOH" as soh23597, "425291SOH" as soh425291
    FROM sales
    WHERE Number = ? 
    ORDER BY id DESC
    LIMIT 1
  `;
  
  db.get(query, [store], (err, row) => {
    if (err) {
      console.error('Error fetching store data:', err);
      res.status(500).json({ error: 'Failed to fetch store data' });
      return;
    }
    
    console.log('DEBUG: Store data for store number', store, ':', row);
    
    if (!row) {
      // If no data found, provide default values
      res.json({
        storeNo: '0000',
        storeName: store,
        state: 'Unknown',
        sold: '0',
        displayed: '0',
        unpacked: '0',
        'MAX AA 16PK': '0',
        'MAX AAA 16PK': '0',
        'Units % growth vs last year': '0',
        'Units per Store per weekAA': '0',
        'Units per Store per weekAAA': '0',
        'Weeks in stock AAA': '0',
        'Weeks in stock AA': '0',
        '23597SOH': '0',
        '425291SOH': '0'
      });
      return;
    }
    
    // Return store data with mapping from database columns to frontend-expected names
    res.json({
      storeNo: row.Number || '0000',
      storeName: row.Store || store,
      state: row.State || 'Unknown',
      sold: row.Sold || '0',
      displayed: row.Displayed || '0',
      unpacked: row.Unpacked || '0',
      'MAX AA 16PK': row.AA16PK || '0',  // Map AA16PK to MAX AA 16PK
      'MAX AAA 16PK': row.AAA16PK || '0',  // Map AAA16PK to MAX AAA 16PK
      'Units % growth vs last year': row.growth || '0',  // Map growth alias to Units % growth vs last year
      'Units per Store per weekAA': row.unitsPerWeekAA || '0',  // Map unitsPerWeekAA alias
      'Units per Store per weekAAA': row.unitsPerWeekAAA || '0',  // Map unitsPerWeekAAA alias
      'Weeks in stock AAA': row.weeksInStockAAA || '0',  // Map weeksInStockAAA alias
      'Weeks in stock AA': row.weeksInStockAA || '0',  // Map weeksInStockAA alias
      '23597SOH': row.soh23597 || '0',  // Stock on hand for AA (SKU 23597) - use alias
      '425291SOH': row.soh425291 || '0'  // Stock on hand for AAA (SKU 425291) - use alias
    });
  });
});

// Save form data to XML file
app.post('/api/save-form-data', (req, res) => {
  const { name, state, store, analysisQuestion, analysisAnswer } = req.body;
  
  if (!name || !state || !store) {
    return res.status(400).json({ error: 'Missing required fields' });
    }

  // Get store data from database
  const query = `
    SELECT * FROM sales 
    WHERE State = ? AND Store = ?
    ORDER BY id DESC
  `;
  
  db.all(query, [state, store], (err, rows) => {
    if (err) {
      console.error('Error fetching store data for XML:', err);
      return res.status(500).json({ error: 'Failed to fetch store data' });
    }

    // Create XML content for this submission
    const timestamp = new Date().toISOString();
    const submissionXml = `  <submission>
    <form_data>
      <name>${escapeXml(name)}</name>
      <state>${escapeXml(state)}</state>
      <store>${escapeXml(store)}</store>
      <timestamp>${timestamp}</timestamp>
    </form_data>
    <analysis_data>
      <question>${escapeXml(analysisQuestion || '')}</question>
      <answer>${escapeXml(analysisAnswer || '')}</answer>
    </analysis_data>
    <store_data>
      <total_records>${rows.length}</total_records>
      <records>
${rows.map(row => `        <record>
          <interior>${escapeXml(row.INTERIOR || '')}</interior>
          <wash_prep>${escapeXml(row['WASH & PREP'] || '')}</wash_prep>
          <wax_shine>${escapeXml(row['WAX & SHINE'] || '')}</wax_shine>
          <wheel_tyre>${escapeXml(row['WHEEL & TYRE'] || '')}</wheel_tyre>
          <positive>${escapeXml(row.Positive || '')}</positive>
          <negative>${escapeXml(row.Negative || '')}</negative>
        </record>`).join('\n')}
      </records>
    </store_data>
  </submission>`;

    const filename = 'sales_dashboard_data.xml';
    const filepath = path.resolve(__dirname, filename);

    // Check if file exists
    fs.access(filepath, fs.constants.F_OK, (accessErr) => {
      if (accessErr) {
        // File doesn't exist, create new file with header
        const newFileContent = `<?xml version="1.0" encoding="UTF-8"?>
<sales_dashboard_data>
${submissionXml}
</sales_dashboard_data>`;

        fs.writeFile(filepath, newFileContent, 'utf8', (writeErr) => {
          if (writeErr) {
            console.error('Error writing new XML file:', writeErr);
            return res.status(500).json({ error: 'Failed to save XML file' });
          }

          console.log(`New XML file created: ${filepath}`);
          res.json({ 
            success: true, 
            message: 'Data saved to XML file',
            filename: filename,
            filepath: filepath
          });
        });
      } else {
        // File exists, append to it
        fs.readFile(filepath, 'utf8', (readErr, data) => {
          if (readErr) {
            console.error('Error reading existing XML file:', readErr);
            return res.status(500).json({ error: 'Failed to read existing XML file' });
          }

          // Insert the new submission before the closing tag
          const insertPosition = data.lastIndexOf('</sales_dashboard_data>');
          if (insertPosition === -1) {
            console.error('Invalid XML file structure');
            return res.status(500).json({ error: 'Invalid XML file structure' });
          }

          const updatedContent = data.slice(0, insertPosition) + submissionXml + '\n' + data.slice(insertPosition);

          fs.writeFile(filepath, updatedContent, 'utf8', (writeErr) => {
            if (writeErr) {
              console.error('Error updating XML file:', writeErr);
              return res.status(500).json({ error: 'Failed to update XML file' });
            }

            console.log(`Data appended to XML file: ${filepath}`);
            res.json({ 
              success: true, 
              message: 'Data appended to XML file',
              filename: filename,
              filepath: filepath
            });
          });
        });
      }
    });
  });
});

// Helper function to escape XML special characters
function escapeXml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// CSV upload endpoint
app.post('/api/upload', upload.single('csv'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('headers', (headers) => {
      console.log('Upload detected headers:', headers);
      // Only require State and Store
      if (!headers.includes('State') || !headers.includes('Store')) {
        console.log('Missing required columns. Found:', headers);
        return res.status(400).json({ error: 'CSV must include State and Store columns' });
      }
    })
    .on('data', (data) => {
      if (!data.State || !data.Store) return;
      // Insert all columns as strings
      const row = {};
      Object.keys(data).forEach(col => {
        row[col] = (data[col] || '').toString().trim();
      });
      results.push(row);
    })
    .on('end', async () => {
      // Get all columns
      if (results.length === 0) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'No valid data found in CSV' });
      }
      
      const columns = Object.keys(results[0]);
      // Add any missing columns to the table
      db.all("PRAGMA table_info(sales)", (err, rows) => {
        if (err) {
          fs.unlinkSync(req.file.path);
          return res.status(500).json({ error: 'Database error' });
        }
        
        const tableCols = rows.map(r => r.name);
        const newColumns = columns.filter(col => !tableCols.includes(col));
        
        // Add new columns
        newColumns.forEach(col => {
          if (col !== 'id') {
            db.run(`ALTER TABLE sales ADD COLUMN \"${col}\" TEXT`);
          }
        });
        
        // Clear and insert
        db.run('DELETE FROM sales', (err) => {
          if (err) {
            fs.unlinkSync(req.file.path);
            return res.status(500).json({ error: 'Database error' });
          }
          
          const placeholders = columns.map(() => '?').join(',');
          const quotedColumns = columns.map(col => `"${col}"`).join(',');
          const insertSQL = `INSERT INTO sales (${quotedColumns}) VALUES (${placeholders})`;
          const stmt = db.prepare(insertSQL);
          
          results.forEach(row => {
            stmt.run(columns.map(col => row[col]));
          });
          
          stmt.finalize();
          fs.unlinkSync(req.file.path);
          console.log(`Uploaded ${results.length} records from CSV`);
          res.json({ message: `Successfully uploaded ${results.length} records` });
        });
      });
    })
    .on('error', (err) => {
      console.error('Error processing uploaded CSV:', err);
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: 'Error processing CSV file' });
    });
});

// Load energizerww25.csv into the database on startup
function loadSalesCSV() {
  const filePath = path.resolve(__dirname, 'energizerww25.csv');
  if (!fs.existsSync(filePath)) {
    console.warn('energizerww25.csv not found, skipping CSV load.');
    return Promise.resolve();
  }
  
  return new Promise((resolve, reject) => {
    const results = [];
    const headers = [];
    
    fs.createReadStream(filePath)
      .pipe(iconv.decodeStream('utf8')) // Decode stream to handle BOM
      .pipe(csv())
      .on('headers', (rawHeaders) => {
        console.log('Detected headers:', rawHeaders);
        // Clean headers by trimming whitespace and removing BOM
        const cleanHeaders = rawHeaders.map((h, index) => {
          if (index === 0 && h.charCodeAt(0) === 0xFEFF) {
            return h.substring(1).trim();
          }
          return h.trim();
        });
        
        // Handle duplicate column names by adding suffixes
        const processedHeaders = [];
        const headerCounts = {};
        
        cleanHeaders.forEach(header => {
          if (headerCounts[header]) {
            headerCounts[header]++;
            processedHeaders.push(`${header}_${headerCounts[header]}`);
          } else {
            headerCounts[header] = 1;
            processedHeaders.push(header);
          }
        });
        
        headers.push(...processedHeaders);
        console.log('Clean headers:', processedHeaders);
        
        // Check for required columns (case insensitive)
        const hasState = processedHeaders.some(h => h.toLowerCase() === 'state');
        const hasStoreName = processedHeaders.some(h => h.toLowerCase() === 'store');
        const hasStoreNo = processedHeaders.some(h => h.toLowerCase() === 'number');
        
        if (!hasState || !hasStoreName || !hasStoreNo) {
          console.log('Missing required columns. Found:', cleanHeaders);
          console.log('State found:', hasState, 'Store name found:', hasStoreName, 'Store no. found:', hasStoreNo);
          return reject(new Error('CSV must include State, Store name, and Store no. columns'));
        }
      })
    .on('data', (data) => {
      // Clean column names by trimming whitespace and removing BOM
      const cleanData = {};
      Object.keys(data).forEach(col => {
        const cleanCol = col.trim().replace(/^\uFEFF/, '');
        cleanData[cleanCol] = (data[col] || '').toString().trim();
      });
      
      // Check for required fields (case insensitive)
      const stateValue = cleanData.State || cleanData.STATE || cleanData.state;
      const storeNameValue = cleanData.Store || cleanData.STORE || cleanData.store;
      const storeNoValue = cleanData.Number || cleanData.NUMBER || cleanData.number;
      
      if (!stateValue || !storeNameValue || !storeNoValue) return;
      
      // Normalize the data to use consistent column names
      const normalizedData = { ...cleanData };
      if (cleanData.STATE) normalizedData.State = cleanData.STATE;
      if (cleanData.STORE) normalizedData.Store = cleanData.STORE;
      if (cleanData.NUMBER) normalizedData.Number = cleanData.NUMBER;
      
      results.push(normalizedData);
    })
    .on('end', async () => {
      if (results.length === 0) {
        console.log('No valid data found in CSV');
        resolve();
        return;
      }
      
      const columns = Object.keys(results[0]).filter(col => col && col.trim() !== '');
      console.log('Columns to insert:', columns);
      
      // Add any missing columns to the table
      db.all("PRAGMA table_info(sales)", (err, rows) => {
        if (err) {
          console.error('Error getting table info:', err);
          return;
        }
        
        const tableCols = rows.map(r => r.name);
        const newColumns = columns.filter(col => !tableCols.includes(col) && col !== 'id' && col !== '');
        
        console.log('Existing columns:', tableCols);
        console.log('New columns to add:', newColumns);
        
        // Add new columns one by one
        let columnsAdded = 0;
        newColumns.forEach(col => {
          try {
            db.run(`ALTER TABLE sales ADD COLUMN \"${col}\" TEXT`, (err) => {
              if (err) {
                console.log(`Column ${col} already exists or cannot be added:`, err.message);
              } else {
                console.log(`Added column: ${col}`);
                columnsAdded++;
              }
            });
          } catch (e) {
            console.log(`Error adding column ${col}:`, e.message);
          }
        });
        
        // Clear and insert data
        db.run('DELETE FROM sales', (err) => {
          if (err) {
            console.error('Error clearing table:', err);
            return;
          }
          
          const placeholders = columns.map(() => '?').join(',');
          const quotedColumns = columns.map(col => `\"${col}\"`).join(',');
          const insertSQL = `INSERT INTO sales (${quotedColumns}) VALUES (${placeholders})`;
          
          console.log('Insert SQL:', insertSQL);
          
          const stmt = db.prepare(insertSQL);
          results.forEach(row => {
            stmt.run(columns.map(col => row[col]));
          });
          stmt.finalize();
          
          console.log(`Loaded ${results.length} records from energizerww25.csv`);
          
          // Resolve the promise after data is loaded
          resolve();
        });
      });
    })
    .on('error', (err) => {
      console.error('Error loading energizerww25.csv:', err);
      reject(err);
    });
  });
}

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});
