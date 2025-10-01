// =======================================================================
// SCRIPT CONFIGURATION
// =======================================================================

const SPREADSHEET_ID = '1d2CN_gAywn44Ip8ginNzMkRmjSl_kLxrSG670SG1mkk';
const SHEET_NAME = 'Shrish_DutySlip_Data';
const SIGNATURE_FOLDER_ID = '1-XMhjH5o59hqTFNgVYI5lHmLuuCwxGf5';

// =======================================================================
// WEB APP FUNCTIONS - DO NOT EDIT
// =======================================================================

/**
 * @description Handles HTTP OPTIONS requests for CORS preflight.
 * @returns {ContentService.TextOutput} - An empty response with CORS headers.
 */
function doOptions(e) {
  return ContentService.createTextOutput()
    .addHeader("Access-Control-Allow-Origin", "*")
    .addHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    .addHeader("Access-Control-Allow-Headers", "Content-Type");
}

/**
 * @description Handles HTTP GET requests. Fetches the next IDs.
 */
function doGet(e) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const dsNoColumn = sheet.getRange("B:B").getValues().filter(String);
    const lastDsNo = dsNoColumn.length > 1 ? parseInt(dsNoColumn[dsNoColumn.length - 1][0], 10) : 0;
    const bookingIdColumn = sheet.getRange("C:C").getValues().filter(String);
    const lastBookingId = bookingIdColumn.length > 1 ? parseInt(bookingIdColumn[bookingIdColumn.length - 1][0], 10) : 0;
    const nextDsNo = isNaN(lastDsNo) ? 1 : lastDsNo + 1;
    const nextBookingId = isNaN(lastBookingId) ? 1 : lastBookingId + 1;
    const result = { status: 'success', nextDsNo: nextDsNo, nextBookingId: nextBookingId };
    
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON)
      .addHeader("Access-Control-Allow-Origin", "*"); // <-- ADDED FOR CORS

  } catch (error) {
    const errorResult = { status: 'error', message: error.message };
    return ContentService.createTextOutput(JSON.stringify(errorResult))
      .setMimeType(ContentService.MimeType.JSON)
      .addHeader("Access-Control-Allow-Origin", "*"); // <-- ADDED FOR CORS
  }
}

/**
 * @description Handles HTTP POST requests. Saves form data.
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const signatureFolder = DriveApp.getFolderById(SIGNATURE_FOLDER_ID);
    
    const authSigLink = saveSignature(data.auth_signature_base64, `DS_${data.ds_no}_Auth_Signature`, signatureFolder);
    const guestSigLink = saveSignature(data.guest_signature_base64, `DS_${data.ds_no}_Guest_Signature`, signatureFolder);

    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const newRow = headers.map(header => {
      switch(header) {
        case 'Timestamp': return new Date();
        case 'Auth_Signature_Link': return authSigLink;
        case 'Guest_Signature_Link': return guestSigLink;
        default:
          const key = header.charAt(0).toLowerCase() + header.slice(1).replace(/_([a-z])/g, g => g[1].toUpperCase()).replace(/_/g, '');
          const altKey = header.replace(/_/g, '-');
          return data[key] || data[altKey] || data[header] || '';
      }
    });

    sheet.appendRow(newRow);

    const result = { status: 'success', message: `Duty slip DS-${data.ds_no} saved!`, ds_no: data.ds_no };
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON)
      .addHeader("Access-Control-Allow-Origin", "*"); // <-- ADDED FOR CORS

  } catch (error) {
    const errorResult = { status: 'error', message: `Script Error: ${error.message}`, line: error.lineNumber };
    return ContentService.createTextOutput(JSON.stringify(errorResult))
      .setMimeType(ContentService.MimeType.JSON)
      .addHeader("Access-Control-Allow-Origin", "*"); // <-- ADDED FOR CORS
  }
}

/**
 * @description Helper function to save Base64 as an image in Drive.
 */
function saveSignature(base64Data, fileName, folder) {
  if (!base64Data || !base64Data.startsWith('data:image')) {
    return 'No Signature Provided';
  }
  try {
    const parts = base64Data.split(',');
    const mimeType = parts[0].match(/:(.*?);/)[1];
    const blob = Utilities.newBlob(Utilities.base64Decode(parts[1]), mimeType, `${fileName}.png`);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (error) {
    return `Error Saving Signature: ${error.message}`;
  }
}