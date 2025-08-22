// Test edge cases for sales calculator
const fs = require('fs');
const path = require('path');

// Simple test function to simulate the calculation logic
function calculateFinalPrice(originalPrice, discountPercentage, taxPercentage) {
  // Calculate discount amount
  const discountAmount = (originalPrice * discountPercentage) / 100;
  
  // Calculate price after discount
  const priceAfterDiscount = originalPrice - discountAmount;
  
  // Calculate tax amount on discounted price
  const taxAmount = (priceAfterDiscount * taxPercentage) / 100;
  
  // Calculate final price
  const finalPrice = priceAfterDiscount + taxAmount;
  
  // Calculate total savings
  const totalSavings = discountAmount;
  
  return {
    originalPrice,
    discountPercentage,
    discountAmount: Math.round(discountAmount * 100) / 100,
    priceAfterDiscount: Math.round(priceAfterDiscount * 100) / 100,
    taxPercentage,
    taxAmount: Math.round(taxAmount * 100) / 100,
    finalPrice: Math.round(finalPrice * 100) / 100,
    totalSavings: Math.round(totalSavings * 100) / 100
  };
}

console.log('Testing edge cases:');
console.log('\n1. 0% discount, 0% tax:');
const result1 = calculateFinalPrice(100, 0, 0);
console.log(JSON.stringify(result1, null, 2));
console.log('Expected: $100 original = $100 final (no changes)');

console.log('\n2. 100% discount, 0% tax:');
const result2 = calculateFinalPrice(100, 100, 0);
console.log(JSON.stringify(result2, null, 2));
console.log('Expected: $100 - 100% = $0 final');

console.log('\n3. 50% discount, 50% tax:');
const result3 = calculateFinalPrice(100, 50, 50);
console.log(JSON.stringify(result3, null, 2));
console.log('Expected: $100 - 50% = $50, then $50 + 50% tax = $75');

console.log('\n4. 25% discount, 100% tax:');
const result4 = calculateFinalPrice(100, 25, 100);
console.log(JSON.stringify(result4, null, 2));
console.log('Expected: $100 - 25% = $75, then $75 + 100% tax = $150');

console.log('\nAll edge case tests completed!');