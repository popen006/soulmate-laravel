const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Get all products with stock from inventory table (latest current_stock)
router.get('/', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT p.product_id,
             p.product_name,
             p.category_id,
             p.price,
             p.cost_price,
             COALESCE(i.current_stock, p.stock) as stock,  -- Use latest inventory stock, fallback to products.stock
             p.status,
             p.date_added,
             p.added_by,
             p.expiry_date,
             p.barcode,
             p.unit,
             p.reorder_level,
             p.is_taxable,
             p.remarks,
             CASE 
               WHEN p.product_name LIKE '%Nongshim%' THEN '/images/products/nongbu-noodles.jpg'
               WHEN p.product_name LIKE '%Lotte Luncheon Meat 340g%' THEN '/images/products/luncheon-meat.jpg'
               WHEN p.product_name LIKE '%Lotte%' THEN '/images/products/milkis-original.jpg'
               WHEN p.product_name LIKE '%Suzuka%' THEN '/images/products/suzuka-teriyaki.jpg'
               WHEN p.product_name LIKE '%Ottogi%' THEN '/images/products/ottogi-spicy.jpg'
               WHEN p.product_name LIKE '%Samyang%' THEN '/images/products/samyang-original.jpg'
               WHEN p.product_name LIKE '%Kikkoman Naturally Brewed Soy Sauce 250mL%' THEN '/images/products/kikkoman-250.jpg'
               WHEN p.product_name LIKE '%Kikkoman%' THEN '/images/products/kikkoman-soy.jpg'
               WHEN p.product_name LIKE '%Kewpie%' THEN '/images/products/kewpie-mayo-130g.jpg'
               WHEN p.product_name LIKE '%Beksul%' THEN '/images/products/beksul-bbq-galbi.jpg'
               WHEN p.product_name LIKE '%Yopokki%' THEN '/images/products/yopokki-cheese.jpg'
               WHEN p.product_name LIKE '%Bamboo%' THEN '/images/products/bamboo-mat.jpg'
               WHEN p.product_name LIKE '%Sesame%' THEN '/images/products/black-sesame.jpg'
               WHEN p.product_name LIKE '%Bonito%' THEN '/images/products/bonito-flakes.jpg'
               WHEN p.product_name LIKE '%Butane%' THEN '/images/products/butane-gas.jpg'
               WHEN p.product_name LIKE '%Chilsung%' THEN '/images/products/chilsung-lemon.jpg'
               WHEN p.product_name LIKE '%Chingu%' THEN '/images/products/chingu-latte.jpg'
               WHEN p.product_name LIKE '%Crying%' THEN '/images/products/crying-thaiger.jpg'
               WHEN p.product_name LIKE '%Demisoda%' THEN '/images/products/demisoda-lemon.jpg'
               WHEN p.product_name LIKE '%Hanul%' THEN '/images/products/hanul-danmuji.jpg'
               WHEN p.product_name LIKE '%Homemade%' THEN '/images/products/homemade-kimchi.jpg'
               WHEN p.product_name LIKE '%Ice Talk%' THEN '/images/products/ice-talk-grape.jpg'
               WHEN p.product_name LIKE '%Ifuki%' THEN '/images/products/ifuki-nori.jpg'
               WHEN p.product_name LIKE '%Japanese Rice%' THEN '/images/products/japanese-rice.jpg'
               WHEN p.product_name LIKE '%Grape%' THEN '/images/products/jinro-grape.jpg'
               WHEN p.product_name LIKE '%Green Grape%' THEN '/images/products/jinro-green-grape.jpg'
               WHEN p.product_name LIKE '%Peach%' THEN '/images/products/jinro-peach.jpg'
               WHEN p.product_name LIKE '%Plum%' THEN '/images/products/jinro-plum.jpg'
               WHEN p.product_name LIKE '%Strawberry%' THEN '/images/products/jinro-strawberry.jpg'
               WHEN p.product_name LIKE '%Mayo%' THEN '/images/products/kewpie-mayo-1kg.jpg'
               WHEN p.product_name LIKE '%Sesame%' THEN '/images/products/kewpie-sesame-1l.jpg'
               WHEN p.product_name LIKE '%Sushi%' THEN '/images/products/kewpie-sushi.jpg'
               WHEN p.product_name LIKE '%Lee Kum Kee%' THEN '/images/products/lee-kum-kee-bbg.jpg'
               WHEN p.product_name LIKE '%Milkis%' THEN '/images/products/milkis-original.jpg'
               WHEN p.product_name LIKE '%Mizkan%' THEN '/images/products/mizkan-vinegar.jpg'
               WHEN p.product_name LIKE '%Nissin%' THEN '/images/products/nissin-seafood.jpg'
               WHEN p.product_name LIKE '%Otafuku%' THEN '/images/products/otafuku-takoyaki.jpg'
               WHEN p.product_name LIKE '%Cheese%' THEN '/images/products/ottogi-cheese.jpg'
               WHEN p.product_name LIKE '%Mild%' THEN '/images/products/ottogi-mild.jpg'
               WHEN p.product_name LIKE '%Spicy Cheese%' THEN '/images/products/ottogi-spicy-cheese.jpg'
               WHEN p.product_name LIKE '%Pororo%' THEN '/images/products/pororo-apple.jpg'
               WHEN p.product_name LIKE '%Carbonara%' THEN '/images/products/samyang-carbonara.jpg'
               WHEN p.product_name LIKE '%Shiitake%' THEN '/images/products/shiitake-mushroom.jpg'
               WHEN p.product_name LIKE '%Shin%' THEN '/images/products/shin-ramyun.jpg'
               WHEN p.product_name LIKE '%Soon%' THEN '/images/products/soon-veggie.jpg'
               WHEN p.product_name LIKE '%Spring Roll%' THEN '/images/products/spring-roll-fat.jpg'
               WHEN p.product_name LIKE '%Sundori%' THEN '/images/products/sundori-wasabi.jpg'
               WHEN p.product_name LIKE '%Suree%' THEN '/images/products/suree-tamarind.jpg'
               WHEN p.product_name LIKE '%Tempura%' THEN '/images/products/tempura-udon.jpg'
               WHEN p.product_name LIKE '%Thai%' THEN '/images/products/thai-sriracha.jpg'
               WHEN p.product_name LIKE '%Yonsei%' THEN '/images/products/yonsei-banana.jpg'
               WHEN p.product_name LIKE '%Sweet Spicy%' THEN '/images/products/yopokki-sweet-spicy.jpg'
               WHEN p.product_name LIKE '%Yun Shan%' THEN '/images/products/yun-shan-danmuji.jpg'
               ELSE '/images/products/nongbu-noodles.jpg'
             END as image_path
      FROM products p
      LEFT JOIN (
        -- Get the latest inventory record for each product
        SELECT i1.product_id, i1.current_stock
        FROM inventory i1
        INNER JOIN (
          SELECT product_id, MAX(transaction_date) as max_date
          FROM inventory
          GROUP BY product_id
        ) i2 ON i1.product_id = i2.product_id AND i1.transaction_date = i2.max_date
      ) i ON p.product_id = i.product_id
      ORDER BY p.product_name
    `);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Add a new product
router.post('/', async (req, res) => {
  try {
    const { product_name, remarks, price, category_id, stock } = req.body;
    
    // Basic validation
    if (!product_name || !price || !category_id) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: product_name, price, category_id'
      });
    }

    const result = await executeQuery(
      'INSERT INTO products (product_name, remarks, price, category_id, stock) VALUES (?, ?, ?, ?, ?)',
      [product_name, remarks, price, category_id, stock || 0]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Product added successfully',
        data: { id: result.insertId, product_name, remarks, price, category_id, stock }
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to add product',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update a product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { product_name, remarks, price, category_id, stock } = req.body;
    
    const result = await executeQuery(
      'UPDATE products SET product_name = ?, remarks = ?, price = ?, category_id = ?, stock = ? WHERE product_id = ?',
      [product_name, remarks, price, category_id, stock, id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Product updated successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to update product',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete a product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await executeQuery(
      'DELETE FROM products WHERE product_id = ?',
      [id]
    );

    if (result.success) {
      res.json({
        success: true,
        message: 'Product deleted successfully'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to delete product',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get most popular products based on transaction data
router.get('/popular', async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT p.*, 
             SUM(td.quantity) as total_sold,
             COUNT(DISTINCT td.transaction_id) as transaction_count,
             CASE 
               WHEN p.product_name LIKE '%Nongshim%' THEN '/images/products/nongbu-noodles.jpg'
               WHEN p.product_name LIKE '%Lotte%' THEN '/images/products/milkis-original.jpg'
               WHEN p.product_name LIKE '%Jinro%' THEN '/images/products/jinro-peach.jpg'
               WHEN p.product_name LIKE '%Suzuka%' THEN '/images/products/suzuka-teriyaki.jpg'
               WHEN p.product_name LIKE '%Ottogi%' THEN '/images/products/ottogi-spicy.jpg'
               WHEN p.product_name LIKE '%Samyang%' THEN '/images/products/samyang-original.jpg'
               WHEN p.product_name LIKE '%Kikkoman%' THEN '/images/products/kikkoman-soy.jpg'
               WHEN p.product_name LIKE '%Kewpie%' THEN '/images/products/kewpie-mayo-130g.jpg'
               WHEN p.product_name LIKE '%Beksul%' THEN '/images/products/beksul-bbq-galbi.jpg'
               WHEN p.product_name LIKE '%Yopokki%' THEN '/images/products/yopokki-cheese.jpg'
               WHEN p.product_name LIKE '%Bamboo%' THEN '/images/products/bamboo-mat.jpg'
               WHEN p.product_name LIKE '%Sesame%' THEN '/images/products/black-sesame.jpg'
               WHEN p.product_name LIKE '%Bonito%' THEN '/images/products/bonito-flakes.jpg'
               WHEN p.product_name LIKE '%Butane%' THEN '/images/products/butane-gas.jpg'
               WHEN p.product_name LIKE '%Chilsung%' THEN '/images/products/chilsung-lemon.jpg'
               WHEN p.product_name LIKE '%Chingu%' THEN '/images/products/chingu-latte.jpg'
               WHEN p.product_name LIKE '%Crying%' THEN '/images/products/crying-thaiger.jpg'
               WHEN p.product_name LIKE '%Demisoda%' THEN '/images/products/demisoda-lemon.jpg'
               WHEN p.product_name LIKE '%Hanul%' THEN '/images/products/hanul-danmuji.jpg'
               WHEN p.product_name LIKE '%Homemade%' THEN '/images/products/homemade-kimchi.jpg'
               WHEN p.product_name LIKE '%Ice Talk%' THEN '/images/products/ice-talk-grape.jpg'
               WHEN p.product_name LIKE '%Ifuki%' THEN '/images/products/ifuki-nori.jpg'
               WHEN p.product_name LIKE '%Japanese Rice%' THEN '/images/products/japanese-rice.jpg'
               WHEN p.product_name LIKE '%Grape%' THEN '/images/products/jinro-grape.jpg'
               WHEN p.product_name LIKE '%Green Grape%' THEN '/images/products/jinro-green-grape.jpg'
               WHEN p.product_name LIKE '%Peach%' THEN '/images/products/jinro-peach.jpg'
               WHEN p.product_name LIKE '%Plum%' THEN '/images/products/jinro-plum.jpg'
               WHEN p.product_name LIKE '%Strawberry%' THEN '/images/products/jinro-strawberry.jpg'
               WHEN p.product_name LIKE '%Mayo%' THEN '/images/products/kewpie-mayo-1kg.jpg'
               WHEN p.product_name LIKE '%Sesame%' THEN '/images/products/kewpie-sesame-1l.jpg'
               WHEN p.product_name LIKE '%Sushi%' THEN '/images/products/kewpie-sushi.jpg'
               WHEN p.product_name LIKE '%Lee Kum Kee%' THEN '/images/products/lee-kum-kee-bbg.jpg'
               WHEN p.product_name LIKE '%Milkis%' THEN '/images/products/milkis-original.jpg'
               WHEN p.product_name LIKE '%Mizkan%' THEN '/images/products/mizkan-vinegar.jpg'
               WHEN p.product_name LIKE '%Nissin%' THEN '/images/products/nissin-seafood.jpg'
               WHEN p.product_name LIKE '%Otafuku%' THEN '/images/products/otafuku-takoyaki.jpg'
               WHEN p.product_name LIKE '%Cheese%' THEN '/images/products/ottogi-cheese.jpg'
               WHEN p.product_name LIKE '%Mild%' THEN '/images/products/ottogi-mild.jpg'
               WHEN p.product_name LIKE '%Spicy Cheese%' THEN '/images/products/ottogi-spicy-cheese.jpg'
               WHEN p.product_name LIKE '%Pororo%' THEN '/images/products/pororo-apple.jpg'
               WHEN p.product_name LIKE '%Carbonara%' THEN '/images/products/samyang-carbonara.jpg'
               WHEN p.product_name LIKE '%Shiitake%' THEN '/images/products/shiitake-mushroom.jpg'
               WHEN p.product_name LIKE '%Shin%' THEN '/images/products/shin-ramyun.jpg'
               WHEN p.product_name LIKE '%Soon%' THEN '/images/products/soon-veggie.jpg'
               WHEN p.product_name LIKE '%Spring Roll%' THEN '/images/products/spring-roll-fat.jpg'
               WHEN p.product_name LIKE '%Sundori%' THEN '/images/products/sundori-wasabi.jpg'
               WHEN p.product_name LIKE '%Suree%' THEN '/images/products/suree-tamarind.jpg'
               WHEN p.product_name LIKE '%Tempura%' THEN '/images/products/tempura-udon.jpg'
               WHEN p.product_name LIKE '%Thai%' THEN '/images/products/thai-sriracha.jpg'
               WHEN p.product_name LIKE '%Yonsei%' THEN '/images/products/yonsei-banana.jpg'
               WHEN p.product_name LIKE '%Sweet Spicy%' THEN '/images/products/yopokki-sweet-spicy.jpg'
               WHEN p.product_name LIKE '%Yun Shan%' THEN '/images/products/yun-shan-danmuji.jpg'
               ELSE '/images/products/nongbu-noodles.jpg'
             END as image_path
      FROM products p
      INNER JOIN transaction_details td ON p.product_id = td.product_id
      INNER JOIN transactions t ON td.transaction_id = t.transaction_id
      WHERE t.transaction_date >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY p.product_id
      ORDER BY total_sold DESC, transaction_count DESC
      LIMIT 10
    `);
    
    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        count: result.data.length
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch popular products',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
