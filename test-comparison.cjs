// Test comparison mode calculations

// Simulate the SalesCalculator.calculateFinalPrice logic
function calculateFinalPrice(originalPrice, discountPercentage, taxPercentage = 0) {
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
    originalPrice: price,
    discountAmount,
    priceAfterDiscount,
    taxAmount,
    finalPrice,
    totalSavings: savingsAmount,
    effectiveDiscountPercentage: savingsPercentage
  };
}

// Simulate the SalesCalculator.compareDiscounts logic
function compareDiscounts(originalPrice, discounts, taxPercentage = 0) {
  const results = discounts.map(discount => {
    return calculateFinalPrice(originalPrice, discount, taxPercentage);
  });
  
  // Sort by best deal (lowest final price)
  return results.sort((a, b) => a.finalPrice - b.finalPrice);
}

console.log('=== Testing Comparison Mode Calculations ===\n');

// Test case 1: Multiple discounts with no tax
console.log('Test 1: $100 original, discounts [10%, 20%, 15%], no tax');
const test1 = compareDiscounts(100, [10, 20, 15], 0);
test1.forEach((result, index) => {
  console.log(`  Rank ${index + 1}: ${result.effectiveDiscountPercentage}% discount = $${result.finalPrice}`);
});
console.log();

// Test case 2: Multiple discounts with tax
console.log('Test 2: $100 original, discounts [10%, 20%, 15%], 8% tax');
const test2 = compareDiscounts(100, [10, 20, 15], 8);
test2.forEach((result, index) => {
  console.log(`  Rank ${index + 1}: ${result.effectiveDiscountPercentage}% discount + 8% tax = $${result.finalPrice}`);
});
console.log();

// Test case 3: Edge case with 0% and 100% discounts
console.log('Test 3: $50 original, discounts [0%, 50%, 100%], 5% tax');
const test3 = compareDiscounts(50, [0, 50, 100], 5);
test3.forEach((result, index) => {
  console.log(`  Rank ${index + 1}: ${result.effectiveDiscountPercentage}% discount + 5% tax = $${result.finalPrice}`);
});
console.log();

// Test case 4: Close discount values
console.log('Test 4: $200 original, discounts [25.5%, 25%, 26%], 10% tax');
const test4 = compareDiscounts(200, [25.5, 25, 26], 10);
test4.forEach((result, index) => {
  console.log(`  Rank ${index + 1}: ${result.effectiveDiscountPercentage}% discount + 10% tax = $${result.finalPrice}`);
});
console.log();

console.log('=== Comparison Mode Test Complete ===');