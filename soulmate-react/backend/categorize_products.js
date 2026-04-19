const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'soulmate_korean_food_mart'
};

// Category mappings based on the user's list
const categoryMappings = {
  // Category 1 – Instant Noodles & Cups (CAT001)
  1: [
    'Nongshim Shin Ramyun',
    'Nongshim Shin Ramyun Gourmet Spicy 120g',
    'Nongshim Soon Veggie Ramyun 112g',
    'Nongshim Tempura Udon Cup Noodle Soup 62g',
    'Nissin Seafood Cup Noodle 75g',
    'Samyang Buldak',
    'Ottogi Jin Ramen',
    'Ottogi Cheese Ramen',
    'Ottogi Spicy Cheese Ramen',
    'Ottogi Jin Jjambbong'
  ],
  
  // Category 3 – Beverages (CAT003)
  3: [
    'Lotte Milkis',
    'Lotte Chilsung Lemon Lime Soda',
    'Dong-A Otsuka Demisoda Lemon',
    'Paldo Pororo',
    'Ice Talk',
    'Chingu Café Vanilla Latte',
    'Yonsei Milk Drinks'
  ],
  
  // Category 4 – Alcoholic Beverages (CAT004)
  4: [
    'Jinro Soju'
  ],
  
  // Category 5 – Sauces & Condiments (CAT005)
  5: [
    'Suzuka Teriyaki Sauce',
    'Otafuku Takoyaki Sauce',
    'Lee Kum Kee Black Bean Garlic Sauce',
    'Suree Tamarind Paste',
    'Thai Sriracha',
    'Crying Thaiger Sriracha',
    'Kikkoman Soy Sauce',
    'Kewpie',
    'Mizkan Vinegar',
    'JFDA Cooking Sake',
    'Ifuku Hon Mirin',
    'Beksul Sauces',
    'Lotte Luncheon Meat'
  ],
  
  // Category 6 – Rice, Grains & Noodles (CAT006)
  6: [
    'Japanese Rice',
    'Nongbu Glass Noodles',
    'White Sesame Seed',
    'Black Sesame Seeds',
    'Shiitake Mushrooms'
  ],
  
  // Category 7 – Kimchi & Pickled Products (CAT007)
  7: [
    'Homemade Kimchi',
    'Hanul Danmuji',
    'Yun Shan Ban Danmuji Strips'
  ],
  
  // Category 8 – Seaweed & Sushi Essentials (CAT008)
  8: [
    'Ifuki Yaki Sushi Nori',
    'Bonito Flakes Katsuobushi',
    'Sundori Wasabi Powder',
    'Spring Roll Rice Paper'
  ],
  
  // Category 9 – Frozen Foods (CAT009)
  9: [
    'Yopokki Sweet & Spicy Topokki',
    'Yopokki Cheese Topokki'
  ],
  
  // Category 10 – Kitchen & Store Supplies (CAT010)
  10: [
    'NK Max Safe Butane Gas',
    'Bamboo Sushi Rolling Mat'
  ]
};

async function categorizeProducts() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('=== Product Categorization Script ===\n');
    
    // Get all products
    const [products] = await connection.execute('SELECT product_id, product_name FROM products ORDER BY product_id');
    console.log(`Found ${products.length} products to categorize\n`);
    
    let updatedCount = 0;
    let skippedCount = 0;
    
    for (const product of products) {
      const categoryId = determineCategory(product.product_name);
      
      if (categoryId) {
        // Update the product's category
        await connection.execute(
          'UPDATE products SET category_id = ? WHERE product_id = ?',
          [categoryId, product.product_id]
        );
        
        console.log(`✓ Updated: ${product.product_name} → Category ${categoryId}`);
        updatedCount++;
      } else {
        console.log(`- Skipped: ${product.product_name} (no matching category)`);
        skippedCount++;
      }
    }
    
    console.log(`\n=== Summary ===`);
    console.log(`Products updated: ${updatedCount}`);
    console.log(`Products skipped: ${skippedCount}`);
    console.log(`Total products: ${products.length}`);
    
    // Show category distribution
    console.log('\n=== Category Distribution ===');
    const [categoryCounts] = await connection.execute(`
      SELECT category_id, COUNT(*) as product_count 
      FROM products 
      WHERE category_id IS NOT NULL 
      GROUP BY category_id 
      ORDER BY category_id
    `);
    
    for (const row of categoryCounts) {
      console.log(`Category ${row.category_id}: ${row.product_count} products`);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await connection.end();
  }
}

function determineCategory(productName) {
  // Check each category for matches
  for (const [categoryId, keywords] of Object.entries(categoryMappings)) {
    for (const keyword of keywords) {
      if (productName.toLowerCase().includes(keyword.toLowerCase())) {
        return parseInt(categoryId);
      }
    }
  }
  
  return null; // No matching category found
}

// Run the categorization
categorizeProducts().catch(console.error);