// Test real currency scenarios to reproduce bugs

// Simulate currency formatting
const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  ZAR: { symbol: 'R', name: 'South African Rand' }
};

function formatCurrency(amount, currency = 'USD') {
  const currencyInfo = CURRENCIES[currency] || CURRENCIES.USD;
  return `${currencyInfo.symbol}${amount.toFixed(2)}`;
}

function getCurrencySymbol(currency = 'USD') {
  const currencyInfo = CURRENCIES[currency] || CURRENCIES.USD;
  return currencyInfo.symbol;
}

// Simulate the SalesCalculator.calculateFinalPrice with currency
function calculateFinalPrice(originalPrice, discountPercentage, taxPercentage = 0, currency = 'USD') {
  const price = parseFloat(originalPrice);
  const discount = parseFloat(discountPercentage);
  const tax = parseFloat(taxPercentage);
  
  // Calculate discount amount
  const discountAmount = Math.round((discount / 100) * price * 100) / 100;
  
  // Calculate price after discount
  const priceAfterDiscount = Math.round((price - discountAmount) * 100) / 100;
  
  // Calculate tax amount on discounted price
  const taxAmount = Math.round((tax / 100) * priceAfterDiscount * 100) / 100;
  
  // Calculate final price
  const finalPrice = Math.round((priceAfterDiscount + taxAmount) * 100) / 100;
  
  const savingsAmount = Math.round((price - finalPrice) * 100) / 100;
  const savingsPercentage = Math.round((savingsAmount / price) * 100 * 100) / 100;
  
  return {
    result: finalPrice,
    originalPrice: price,
    discountAmount,
    priceAfterDiscount,
    taxAmount,
    finalPrice,
    totalSavings: savingsAmount,
    effectiveDiscountPercentage: savingsPercentage,
    formatted: `${formatCurrency(price, currency)} - ${discount}% discount + ${tax}% tax = ${formatCurrency(finalPrice, currency)}`,
    currency: currency,
    currencySymbol: getCurrencySymbol(currency)
  };
}

// Test storage title generation
function generateCalculationTitle(result, currency) {
  const { originalPrice, finalPrice, effectiveDiscountPercentage } = result;
  return `Sales Discount: ${formatCurrency(originalPrice, currency)} → ${formatCurrency(finalPrice, currency)} (${effectiveDiscountPercentage}% savings)`;
}

console.log('=== Testing Currency Bug Scenarios ===\n');

// Test 1: USD calculation
console.log('Test 1: USD - $100, 20% discount, 8% tax');
const usdResult = calculateFinalPrice(100, 20, 8, 'USD');
console.log('  Result:', usdResult.formatted);
console.log('  Currency Symbol:', usdResult.currencySymbol);
console.log('  Storage Title:', generateCalculationTitle(usdResult, 'USD'));
console.log('  Final Price:', usdResult.finalPrice);
console.log();

// Test 2: EUR calculation
console.log('Test 2: EUR - €100, 20% discount, 8% tax');
const eurResult = calculateFinalPrice(100, 20, 8, 'EUR');
console.log('  Result:', eurResult.formatted);
console.log('  Currency Symbol:', eurResult.currencySymbol);
console.log('  Storage Title:', generateCalculationTitle(eurResult, 'EUR'));
console.log('  Final Price:', eurResult.finalPrice);
console.log();

// Test 3: GBP calculation
console.log('Test 3: GBP - £100, 20% discount, 8% tax');
const gbpResult = calculateFinalPrice(100, 20, 8, 'GBP');
console.log('  Result:', gbpResult.formatted);
console.log('  Currency Symbol:', gbpResult.currencySymbol);
console.log('  Storage Title:', generateCalculationTitle(gbpResult, 'GBP'));
console.log('  Final Price:', gbpResult.finalPrice);
console.log();

// Test 4: ZAR calculation
console.log('Test 4: ZAR - R100, 20% discount, 8% tax');
const zarResult = calculateFinalPrice(100, 20, 8, 'ZAR');
console.log('  Result:', zarResult.formatted);
console.log('  Currency Symbol:', zarResult.currencySymbol);
console.log('  Storage Title:', generateCalculationTitle(zarResult, 'ZAR'));
console.log('  Final Price:', zarResult.finalPrice);
console.log();

// Test 5: Comparison with different currencies
console.log('Test 5: Comparison Mode - Multiple discounts with EUR');
const discounts = [10, 20, 15];
const comparisonResults = discounts.map(discount => {
  return calculateFinalPrice(100, discount, 8, 'EUR');
}).sort((a, b) => a.finalPrice - b.finalPrice);

comparisonResults.forEach((result, index) => {
  console.log(`  Rank ${index + 1}: ${result.formatted}`);
  console.log(`    Currency: ${result.currency}, Symbol: ${result.currencySymbol}`);
});
console.log();

// Test 6: Edge case - Check if currency is being passed correctly
console.log('Test 6: Edge Case - No currency specified (should default to USD)');
const defaultResult = calculateFinalPrice(100, 20, 8); // No currency specified
console.log('  Result:', defaultResult.formatted);
console.log('  Currency Symbol:', defaultResult.currencySymbol);
console.log('  Expected: USD ($), Actual:', defaultResult.currency);
console.log();

console.log('=== Currency Bug Test Complete ===');
console.log('\nIf bugs exist, they might be in:');
console.log('1. UI not passing currency correctly to calculation functions');
console.log('2. Storage service not using the currency parameter');
console.log('3. Display components showing hardcoded $ symbols');
console.log('4. Currency context not being used properly');