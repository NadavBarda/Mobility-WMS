# LikutScanService Documentation

The `LikutScanService` is responsible for managing barcode scanning within the "Likut" (picking/collecting) module. It handles the entire lifecycle of a scan, from matching a raw barcode string to a product definition, parsing its data, validating it, and storing it in history.

## 1. Initialization & Data Loading

- **Definitions & Mappings**: On initialization (`init()`), it loads barcode definitions (`barcodeDefinitions$`) and barcode-to-product mappings (`barcodeToProducts$`) from `localStorage` or fetches them from the server via `StoreService`.
- **Definitions**: These define the structure of a barcode (length, where the product ID is, where the quantity/weight is, date format, etc.).
- **Mappings**: These map a specific barcode pattern (via `BarcodeDefId`) to a `ProductId`.

## 2. Scanning Logic

The core logic happens in `handleScanBarcodeCheckAndAddToHistory`:

1.  **Matching**: It calls `matchBarcodeToCorrectDefinition` to find which definition matches the scanned string (based on length and product ID extraction).
2.  **Parsing**: Once matched, `translateBarcodeToScanInfo` parses the barcode string using the definition to extract:
    - **Product ID**: From the mapped `IdFromBarcode`.
    - **Quantity/Weight**: Extracted based on `QtyLoc`, `QtyLen`, and `QtyDot`.
    - **Pack Quantity**: Extracted if applicable.
    - **Expiration Date (Tokef)**: Parsed from day/month/year segments.
    - **Pack ID**: Unique identifier for a package, if present.
3.  **Context Resolution**: It determines which task line (`TeudaNum`, `TeudaLineNum`) the scan belongs to by checking active tasks (New Routes, Mekabel, or Warehouse Move).
4.  **Validation**:
    - Checks for duplicates using `validatePackageIDDuplication`.
    - Checks if the product was already "checked" (completed) to prevent over-scanning if not allowed.
5.  **Storage**: Valid scans are added to `likutBarcodeScans$`, a `BehaviorSubject` that holds the history of all scans in the current session.

## 3. State Management

- **`likutBarcodeScans$`**: The source of truth for all active scans.
- **`likutBarcodeScansDictionary$`**: A derived observable that groups scans by task identifier (TeudaNum + LineNum) for easy lookup.
- **`productScanMap$`**: Groups scans by Product ID.

## 4. Integration with Server Data

When finishing a task, the service helps merge the local scan data with the data being sent to the server:

- **`extendLikutFinishBodyWithScanTable`**: Iterates through the `likutBody` (the task data) and appends a `scans` table containing all the detailed scan records. It also updates the main line quantities (`LikutQty`, `LikutPackQty`) by summing up the scans.

## 5. Helper Features

- **Manual Entry**: Supports manually adding scans via `addCustomBarcodeScan` (e.g., from a scale or manual input).
- **Dummy Barcodes**: `generateDummyBarcodeFromDefinition` creates valid barcode strings for testing purposes based on a definition.
- **Filtering**: Can filter scans by specific tasks using `filterScansBy$`.
