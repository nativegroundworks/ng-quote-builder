// Native Groundworks — QUOTE SHEET Apps Script
// Updated to match ng-quote-builder v2 payload format
//
// COLUMN MAP:
// A=1  Lead ID          (from IMPORTRANGE — do not write)
// B=2  Date Created     (from IMPORTRANGE — do not write)
// C=3  First Name       (from IMPORTRANGE — do not write)
// D=4  Last Name        (from IMPORTRANGE — do not write)
// E=5  Email            (from IMPORTRANGE — do not write)
// F=6  Phone            (from IMPORTRANGE — do not write)
// G=7  Company          (from IMPORTRANGE — do not write)
// H=8  Street           (from IMPORTRANGE — do not write)
// I=9  City             (from IMPORTRANGE — do not write)
// J=10 State            (from IMPORTRANGE — do not write)
// K=11 ZIP              (from IMPORTRANGE — do not write)
// L=12 Quote Date
// M=13 Quote Total
// N=14 Quote Notes / Mode
// O=15 LI1 Title  |
// P=16 LI1 Desc   |  Line Items 1–15, 3 cols each
// Q=17 LI1 Price  |
// ... through BG=59 (LI15 Price)
// BH=60 Quote ID

var CLIENT_COLS     = 11;
var QUOTE_DATE_COL  = 12;  // L
var QUOTE_TOTAL_COL = 13;  // M
var QUOTE_NOTES_COL = 14;  // N
var LINE_ITEM_START = 15;  // O
var MAX_LINE_ITEMS  = 15;
var QUOTE_ID_COL    = 60;  // BH
var TOTAL_COLS      = 60;

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data  = JSON.parse(e.postData.contents);

    // ── SEARCH LEADS ────────────────────────────────────────────────────────
    if (data.action === "searchLeads") {
      var query = (data.q || data.query || "").toString().toLowerCase().trim();
      if (!query || query.length < 2) {
        return jsonOut({ success: true, results: [] });
      }
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return jsonOut({ success: true, results: [] });

      var rows = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();
      var matches = [];

      for (var i = 0; i < rows.length; i++) {
        var row       = rows[i];
        var firstName = (row[2] || "").toString().trim();
        var lastName  = (row[3] || "").toString().trim();
        if (!firstName && !lastName) continue;

        var fullName = (firstName + " " + lastName).toLowerCase();
        if (fullName.indexOf(query) !== -1 ||
            firstName.toLowerCase().indexOf(query) !== -1 ||
            lastName.toLowerCase().indexOf(query)  !== -1) {
          matches.push({
            row:       i + 2,
            sheetRow:  i + 2,
            id:        (row[0]  || "").toString(),
            firstName: firstName,
            lastName:  lastName,
            email:     (row[4]  || "").toString(),
            phone:     (row[5]  || "").toString(),
            company:   (row[6]  || "").toString(),
            street:    (row[7]  || "").toString(),
            city:      (row[8]  || "").toString(),
            state:     (row[9]  || "").toString(),
            zip:       (row[10] || "").toString(),
          });
          if (matches.length >= 10) break;
        }
      }
      return jsonOut({ success: true, results: matches });
    }

    // ── SAVE QUOTE ──────────────────────────────────────────────────────────
    // Payload from app: { action, id, client, lineItems, total, discount, quoteMode, savedAt }
    // client: { firstName, lastName, email, phone, street, city, state, zip, sheetRow }
    if (data.action === "saveQuote") {
      var client    = data.client || {};
      var lineItems = data.lineItems || [];
      var total     = parseFloat(data.total) || 0;
      var discount  = parseFloat(data.discount) || 0;
      var quoteId   = data.id || "";
      var quoteMode = data.quoteMode || "onsite";
      var lastRow   = sheet.getLastRow();

      if (lastRow < 2) return jsonOut({ success: false, error: "Sheet is empty" });

      // Find matching row by email, phone, or sheetRow
      var matchRow = -1;

      // 1. Try sheetRow directly (fastest — already have it from search)
      if (client.sheetRow && parseInt(client.sheetRow) >= 2) {
        matchRow = parseInt(client.sheetRow);
      }

      // 2. Fallback: search by email or phone
      if (matchRow === -1) {
        var searchEmail = (client.email || "").toString().toLowerCase().trim();
        var searchPhone = (client.phone || "").toString().replace(/\D/g, "");
        var rows = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();

        for (var i = 0; i < rows.length; i++) {
          var rowEmail = (rows[i][4] || "").toString().toLowerCase().trim();
          var rowPhone = (rows[i][5] || "").toString().replace(/\D/g, "");
          if ((searchEmail && rowEmail === searchEmail) ||
              (searchPhone && searchPhone.length > 6 && rowPhone === searchPhone)) {
            matchRow = i + 2;
            break;
          }
        }
      }

      // 3. New customer — append a new row
      if (matchRow === -1) {
        matchRow = lastRow + 1;
        // Write client info into columns C-K (won't be in IMPORTRANGE for new contacts)
        sheet.getRange(matchRow, 3).setValue(client.firstName || "");
        sheet.getRange(matchRow, 4).setValue(client.lastName  || "");
        sheet.getRange(matchRow, 5).setValue(client.email     || "");
        sheet.getRange(matchRow, 6).setValue(client.phone     || "");
        sheet.getRange(matchRow, 8).setValue(client.street    || "");
        sheet.getRange(matchRow, 9).setValue(client.city      || "");
        sheet.getRange(matchRow, 10).setValue(client.state    || "");
        sheet.getRange(matchRow, 11).setValue(client.zip      || "");
      }

      // Write quote header
      sheet.getRange(matchRow, QUOTE_DATE_COL).setValue(
        new Date().toLocaleDateString("en-US")
      );
      sheet.getRange(matchRow, QUOTE_TOTAL_COL).setValue(total);
      sheet.getRange(matchRow, QUOTE_NOTES_COL).setValue(
        quoteMode === "takeoff" ? "Design Takeoff" : "On-Site Quote"
      );

      // Clear existing line item columns O through BG
      sheet.getRange(matchRow, LINE_ITEM_START, 1, MAX_LINE_ITEMS * 3).clearContent();

      // Write line items — cap at MAX_LINE_ITEMS
      var cap = Math.min(lineItems.length, MAX_LINE_ITEMS);
      for (var j = 0; j < cap; j++) {
        var baseCol = LINE_ITEM_START + (j * 3);
        var item    = lineItems[j];
        sheet.getRange(matchRow, baseCol    ).setValue(item.name        || "");
        sheet.getRange(matchRow, baseCol + 1).setValue(item.description || "");
        sheet.getRange(matchRow, baseCol + 2).setValue(parseFloat(item.price) || 0);
      }

      // Write Quote ID
      sheet.getRange(matchRow, QUOTE_ID_COL).setValue(quoteId);

      return jsonOut({
        success:       true,
        row:           matchRow,
        lineItemCount: cap,
        total:         total,
        quoteId:       quoteId,
      });
    }

    return jsonOut({ success: false, error: "Unknown action: " + data.action });

  } catch(err) {
    return jsonOut({ success: false, error: err.toString() });
  }
}

function doGet(e) {
  try {
    var action = e.parameter.action;
    var sheet  = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // ── SEARCH LEADS (GET) ─────────────────────────────────────────────────
    if (action === "searchLeads") {
      var query   = (e.parameter.q || "").toString().toLowerCase().trim();
      var lastRow = sheet.getLastRow();
      if (!query || query.length < 2 || lastRow < 2) {
        return jsonOut({ success: true, results: [] });
      }

      var rows    = sheet.getRange(2, 1, lastRow - 1, CLIENT_COLS).getValues();
      var matches = [];

      for (var i = 0; i < rows.length; i++) {
        var row       = rows[i];
        var firstName = (row[2] || "").toString().trim();
        var lastName  = (row[3] || "").toString().trim();
        if (!firstName && !lastName) continue;

        var fullName = (firstName + " " + lastName).toLowerCase();
        if (fullName.indexOf(query) !== -1 ||
            firstName.toLowerCase().indexOf(query) !== -1 ||
            lastName.toLowerCase().indexOf(query)  !== -1) {
          matches.push({
            row:       i + 2,
            sheetRow:  i + 2,
            id:        (row[0]  || "").toString(),
            firstName: firstName,
            lastName:  lastName,
            email:     (row[4]  || "").toString(),
            phone:     (row[5]  || "").toString(),
            street:    (row[7]  || "").toString(),
            city:      (row[8]  || "").toString(),
            state:     (row[9]  || "").toString(),
            zip:       (row[10] || "").toString(),
          });
          if (matches.length >= 10) break;
        }
      }
      return jsonOut({ success: true, results: matches });
    }

    // ── GET SAVED QUOTES ───────────────────────────────────────────────────
    if (action === "getQuotes") {
      var lastRow = sheet.getLastRow();
      if (lastRow < 2) return jsonOut({ success: true, quotes: [] });

      var rows   = sheet.getRange(2, 1, lastRow - 1, TOTAL_COLS).getValues();
      var quotes = [];

      rows.forEach(function(row, idx) {
        var quoteTotal = parseFloat(row[QUOTE_TOTAL_COL - 1]) || 0;
        if (!quoteTotal) return;

        var lineItems = [];
        for (var j = 0; j < MAX_LINE_ITEMS; j++) {
          var base  = LINE_ITEM_START - 1 + (j * 3);
          var title = (row[base] || "").toString().trim();
          if (title) {
            lineItems.push({
              name:        title,
              description: (row[base + 1] || "").toString(),
              price:       parseFloat(row[base + 2]) || 0,
            });
          }
        }

        quotes.push({
          sheetRow:       idx + 2,
          id:             (row[0]  || "").toString(),
          firstName:      (row[2]  || "").toString(),
          lastName:       (row[3]  || "").toString(),
          email:          (row[4]  || "").toString(),
          phone:          (row[5]  || "").toString(),
          street:         (row[7]  || "").toString(),
          city:           (row[8]  || "").toString(),
          state:          (row[9]  || "").toString(),
          zip:            (row[10] || "").toString(),
          quoteDate:      (row[11] || "").toString(),
          quoteTotal:     quoteTotal,
          quoteNotes:     (row[13] || "").toString(),
          lineItems:      lineItems,
          quoteId:        (row[QUOTE_ID_COL - 1] || "").toString(),
        });
      });

      return jsonOut({ success: true, quotes: quotes });
    }

    return jsonOut({ success: false, error: "Unknown action" });

  } catch(err) {
    return jsonOut({ success: false, error: err.toString() });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
