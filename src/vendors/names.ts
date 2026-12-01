// The registry's names without its parsers, so the FAQ and privacy pages don't ship papaparse. names.test.ts keeps them in step.
export const vendorNames = ['Netflix', 'Uber', 'DoorDash']
// Every source a wrap can come from: the file vendors, then GitHub, which is looked up by handle.
export const sourceNames = [...vendorNames, 'GitHub']
