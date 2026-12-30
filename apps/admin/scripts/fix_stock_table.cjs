const fs = require('fs');
const path = require('path');

const filePath = 'c:/Users/HP/OneDrive/Desktop/farouktechworld-v2/farouktechworld/frontend/src/views/admin/StockPurchaseView.vue';
let content = fs.readFileSync(filePath, 'utf-8');

// Find the start of the batch loop
const targetToReplace = `<div v-for="(batch, bi) in stockBatchesList" :key="batch.id">`;
const replacement = `<div style="overflow-x:auto;">
          <div style="min-width:800px;">
            <div v-for="(batch, bi) in stockBatchesList" :key="batch.id">`;

// Find the end of the batch loop to close the wrapper
const endOfLoop = `<!-- Add Modal -->`;
const endReplacement = `          </div>
        </div>

        <!-- Add Modal -->`;

if (content.includes(targetToReplace)) {
  content = content.replace(targetToReplace, replacement);
  content = content.replace(`<!-- Add Modal -->`, endReplacement);
  
  fs.writeFileSync(filePath, content);
  console.log('Successfully wrapped the stock batches table for mobile responsiveness');
} else {
  console.log('Target not found in StockPurchaseView.vue');
}
