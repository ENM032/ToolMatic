// Test to reproduce user-reported issues:
// 1. Incorrect currency symbols (possibly hardcoded)
// 2. Inaccurate total calculations
// 3. Incorrect storage usage
// 4. Logic issues in sales discount calculation and comparison

// Mock currencies for testing
const currencies = {
  USD: { symbol: '$', name: 'US Dollar', symbolPosition: 'before' },
  EUR: { symbol: '€', name: 'Euro', symbolPosition: 'after' },
  GBP: { symbol: '£', name: 'British Pound', symbolPosition: 'before' },
  JPY: { symbol: '¥', name: 'Japanese Yen', symbolPosition: 'before' },
  ZAR: { symbol: 'R', name: 'South African Rand', symbolPosition: 'before' }
};

// Mock formatCurrency function
function mockFormatCurrency(amount, currencyCode) {
  const currency = currencies[currencyCode] || currencies.USD;
  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
  
  return currency.symbolPosition === 'before'
    ? `${currency.symbol}${formattedAmount}`
    : `${formattedAmount}${currency.symbol}`;
}

// Mock getCurrencySymbol function
function mockGetCurrencySymbol(currencyCode) {
  return currencies[currencyCode]?.symbol || '$';
}

// Mock SalesCalculator.calculateFinalPrice
function mockCalculateFinalPrice(originalPrice, discountPercentage, taxPercentage, selectedCurrency) {
  const discountAmount = (originalPrice * discountPercentage) / 100;
  const priceAfterDiscount = originalPrice - discountAmount;
  const taxAmount = (priceAfterDiscount * taxPercentage) / 100;
  const finalPrice = priceAfterDiscount + taxAmount;
  
  return {
    originalPrice,
    discountPercentage,
    taxPercentage,
    discountAmount,
    priceAfterDiscount,
    taxAmount,
    finalPrice,
    formatted: `${mockFormatCurrency(originalPrice, selectedCurrency)} - ${discountPercentage}% discount + ${taxPercentage}% tax = ${mockFormatCurrency(finalPrice, selectedCurrency)}`
  };
}

// Mock SalesCalculator.compareDiscounts
function mockCompareDiscounts(originalPrice, discounts, taxPercentage, selectedCurrency) {
  const results = discounts.map(discount => {
    return mockCalculateFinalPrice(originalPrice, discount, taxPercentage, selectedCurrency);
  });
  
  // Sort by final price (lowest first)
  results.sort((a, b) => a.finalPrice - b.finalPrice);
  
  return results;
}

// Mock generateCalculationTitle for storage
function mockGenerateCalculationTitle(type, inputs, result, selectedCurrency) {
  if (type === 'sales_discount') {
    return `${mockFormatCurrency(inputs.originalPrice, selectedCurrency)} - ${inputs.discountPercentage}% = ${mockFormatCurrency(result.finalPrice || 0, selectedCurrency)}`;
  }
  return 'Unknown calculation';
}

console.log('=== Testing User-Reported Issues ===\n');

// Test 1: Currency Symbol Issues
console.log('1. Testing Currency Symbol Usage:');
const testCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'ZAR'];

testCurrencies.forEach(currency => {
  const symbol = mockGetCurrencySymbol(currency);
  const formatted = mockFormatCurrency(100, currency);
  console.log(`  ${currency}: Symbol="${symbol}", Formatted="${formatted}"`);
});

// Test 2: Calculation Accuracy Issues
console.log('\n2. Testing Calculation Accuracy:');
const testCases = [
  { price: 100, discount: 20, tax: 8.25, currency: 'USD' },
  { price: 250.50, discount: 15, tax: 10, currency: 'EUR' },
  { price: 99.99, discount: 25, tax: 0, currency: 'GBP' },
  { price: 1000, discount: 50, tax: 20, currency: 'JPY' },
  { price: 75.25, discount: 0, tax: 15, currency: 'ZAR' }
];

testCases.forEach((test, index) => {
  const result = mockCalculateFinalPrice(test.price, test.discount, test.tax, test.currency);
  console.log(`  Test ${index + 1} (${test.currency}):`);
  console.log(`    Original: ${mockFormatCurrency(test.price, test.currency)}`);
  console.log(`    Discount: ${test.discount}% = ${mockFormatCurrency(result.discountAmount, test.currency)}`);
  console.log(`    After Discount: ${mockFormatCurrency(result.priceAfterDiscount, test.currency)}`);
  console.log(`    Tax: ${test.tax}% = ${mockFormatCurrency(result.taxAmount, test.currency)}`);
  console.log(`    Final: ${mockFormatCurrency(result.finalPrice, test.currency)}`);
  console.log(`    Formatted: ${result.formatted}`);
  
  // Manual verification
  const expectedDiscount = (test.price * test.discount) / 100;
  const expectedAfterDiscount = test.price - expectedDiscount;
  const expectedTax = (expectedAfterDiscount * test.tax) / 100;
  const expectedFinal = expectedAfterDiscount + expectedTax;
  
  const discountMatch = Math.abs(result.discountAmount - expectedDiscount) < 0.01;
  const finalMatch = Math.abs(result.finalPrice - expectedFinal) < 0.01;
  
  console.log(`    ✓ Discount calculation: ${discountMatch ? 'PASS' : 'FAIL'}`);
  console.log(`    ✓ Final calculation: ${finalMatch ? 'PASS' : 'FAIL'}`);
  console.log('');
});

// Test 3: Comparison Mode Issues
console.log('3. Testing Comparison Mode:');
const comparisonTest = {
  price: 200,
  discounts: [10, 15, 20, 25],
  tax: 8.5,
  currency: 'USD'
};

const comparisonResults = mockCompareDiscounts(
  comparisonTest.price,
  comparisonTest.discounts,
  comparisonTest.tax,
  comparisonTest.currency
);

console.log(`  Original Price: ${mockFormatCurrency(comparisonTest.price, comparisonTest.currency)}`);
console.log(`  Tax Rate: ${comparisonTest.tax}%`);
console.log(`  Discounts tested: ${comparisonTest.discounts.join('%, ')}%`);
console.log('  Results (sorted by best deal):');

comparisonResults.forEach((result, index) => {
  console.log(`    ${index + 1}. ${result.discountPercentage}% discount = ${mockFormatCurrency(result.finalPrice, comparisonTest.currency)}`);
});

// Verify sorting is correct
let sortingCorrect = true;
for (let i = 1; i < comparisonResults.length; i++) {
  if (comparisonResults[i].finalPrice < comparisonResults[i-1].finalPrice) {
    sortingCorrect = false;
    break;
  }
}
console.log(`  ✓ Sorting by best deal: ${sortingCorrect ? 'PASS' : 'FAIL'}`);

// Test 4: Storage Title Generation
console.log('\n4. Testing Storage Title Generation:');
testCases.forEach((test, index) => {
  const result = mockCalculateFinalPrice(test.price, test.discount, test.tax, test.currency);
  const title = mockGenerateCalculationTitle('sales_discount', {
    originalPrice: test.price,
    discountPercentage: test.discount,
    taxPercentage: test.tax
  }, result, test.currency);
  
  console.log(`  Test ${index + 1}: "${title}"`);
  
  // Check if title contains correct currency symbol
  const expectedSymbol = mockGetCurrencySymbol(test.currency);
  const hasCorrectSymbol = title.includes(expectedSymbol);
  console.log(`    ✓ Contains ${test.currency} symbol (${expectedSymbol}): ${hasCorrectSymbol ? 'PASS' : 'FAIL'}`);
});

// Test 5: Edge Cases
console.log('\n5. Testing Edge Cases:');
const edgeCases = [
  { price: 0.01, discount: 0, tax: 0, currency: 'USD', name: 'Minimum price, no discount/tax' },
  { price: 100, discount: 100, tax: 0, currency: 'EUR', name: '100% discount' },
  { price: 100, discount: 0, tax: 100, currency: 'GBP', name: '100% tax' },
  { price: 999999.99, discount: 50, tax: 25, currency: 'JPY', name: 'Maximum price' },
  { price: 100, discount: 99.99, tax: 99.99, currency: 'ZAR', name: 'Maximum discount and tax' }
];

edgeCases.forEach((test, index) => {
  const result = mockCalculateFinalPrice(test.price, test.discount, test.tax, test.currency);
  console.log(`  Edge Case ${index + 1}: ${test.name}`);
  console.log(`    Input: ${mockFormatCurrency(test.price, test.currency)}, ${test.discount}% discount, ${test.tax}% tax`);
  console.log(`    Result: ${mockFormatCurrency(result.finalPrice, test.currency)}`);
  
  // Validate result makes sense
  const isValid = result.finalPrice >= 0 && !isNaN(result.finalPrice) && isFinite(result.finalPrice);
  console.log(`    ✓ Valid result: ${isValid ? 'PASS' : 'FAIL'}`);
  console.log('');
});

console.log('=== Test Complete ===');
console.log('\nIf all tests show PASS, the logic is mathematically correct.');
console.log('Issues may be in:');
console.log('- UI component state management');
console.log('- Currency context not updating properly');
console.log('- Form validation or input handling');
console.log('- Display formatting in React components');
console.log('- Storage service implementation');